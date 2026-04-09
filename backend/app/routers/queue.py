from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from sqlalchemy import and_
from datetime import datetime, timezone
from ..database import get_db
from .. import models, schemas
from ..security import get_current_user, require_staff_or_owner
from ..websocket_manager import manager

router = APIRouter(prefix="/api/queue", tags=["queue"])


def _next_ticket(db: Session, business_id: int) -> int:
    last = (
        db.query(models.QueueEntry)
        .filter(models.QueueEntry.business_id == business_id)
        .order_by(models.QueueEntry.ticket_number.desc())
        .first()
    )
    return (last.ticket_number + 1) if last else 1


def _recalculate_positions(db: Session, business_id: int):
    waiting = (
        db.query(models.QueueEntry)
        .filter(
            models.QueueEntry.business_id == business_id,
            models.QueueEntry.status == models.QueueStatus.WAITING,
        )
        .order_by(models.QueueEntry.joined_at)
        .all()
    )
    for pos, entry in enumerate(waiting, start=1):
        entry.position = pos
    db.commit()


def _estimate_wait(db: Session, business_id: int, position: int) -> int:
    avg_service = 20  # default minutes
    services = db.query(models.Service).filter(
        models.Service.business_id == business_id,
        models.Service.is_active == True,
    ).all()
    if services:
        avg_service = sum(s.duration_minutes for s in services) // len(services)
    return (position - 1) * avg_service


@router.post("/{slug}/join", response_model=schemas.QueueEntryOut, status_code=201)
async def join_queue(
    slug: str,
    data: schemas.JoinQueue,
    db: Session = Depends(get_db),
):
    business = db.query(models.Business).filter(models.Business.slug == slug).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")
    if not business.is_open:
        raise HTTPException(status_code=400, detail="El negocio está cerrado")

    ticket = _next_ticket(db, business.id)
    position = (
        db.query(models.QueueEntry)
        .filter(
            models.QueueEntry.business_id == business.id,
            models.QueueEntry.status == models.QueueStatus.WAITING,
        )
        .count()
    ) + 1

    entry = models.QueueEntry(
        business_id=business.id,
        service_id=data.service_id,
        customer_name=data.customer_name,
        customer_phone=data.customer_phone,
        ticket_number=ticket,
        position=position,
        status=models.QueueStatus.WAITING,
        is_walkin=data.is_walkin,
        notes=data.notes,
        estimated_wait_minutes=_estimate_wait(db, business.id, position),
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)

    await manager.broadcast(slug, {"event": "queue_updated", "action": "joined", "ticket": ticket})
    return entry


@router.get("/{slug}", response_model=list[schemas.QueueEntryOut])
def get_queue(slug: str, db: Session = Depends(get_db)):
    business = db.query(models.Business).filter(models.Business.slug == slug).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")
    return (
        db.query(models.QueueEntry)
        .filter(
            models.QueueEntry.business_id == business.id,
            models.QueueEntry.status.in_([
                models.QueueStatus.WAITING,
                models.QueueStatus.CALLED,
                models.QueueStatus.IN_SERVICE,
            ]),
        )
        .order_by(models.QueueEntry.position)
        .all()
    )


@router.patch("/{slug}/entries/{entry_id}", response_model=schemas.QueueEntryOut)
async def update_entry_status(
    slug: str,
    entry_id: int,
    data: schemas.QueueStatusUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_staff_or_owner),
):
    business = db.query(models.Business).filter(models.Business.slug == slug).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")

    entry = db.query(models.QueueEntry).filter(
        models.QueueEntry.id == entry_id,
        models.QueueEntry.business_id == business.id,
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entrada no encontrada")

    now = datetime.now(timezone.utc)
    entry.status = data.status
    if data.status == models.QueueStatus.CALLED:
        entry.called_at = now
    elif data.status in (models.QueueStatus.COMPLETED, models.QueueStatus.NO_SHOW):
        entry.completed_at = now

    db.commit()
    _recalculate_positions(db, business.id)
    db.refresh(entry)

    await manager.broadcast(slug, {
        "event": "queue_updated",
        "action": "status_changed",
        "entry_id": entry_id,
        "new_status": data.status.value,
    })
    return entry


@router.delete("/{slug}/entries/{entry_id}", status_code=204)
async def remove_from_queue(
    slug: str,
    entry_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_staff_or_owner),
):
    business = db.query(models.Business).filter(models.Business.slug == slug).first()
    entry = db.query(models.QueueEntry).filter(
        models.QueueEntry.id == entry_id,
        models.QueueEntry.business_id == business.id,
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entrada no encontrada")
    db.delete(entry)
    db.commit()
    _recalculate_positions(db, business.id)
    await manager.broadcast(slug, {"event": "queue_updated", "action": "removed", "entry_id": entry_id})


# ── WebSocket ────────────────────────────────────────────────────────────────

@router.websocket("/ws/{slug}")
async def websocket_queue(websocket: WebSocket, slug: str):
    await manager.connect(websocket, slug)
    try:
        while True:
            # Keep connection alive; client sends pings
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket, slug)
