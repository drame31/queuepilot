from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import datetime, date, timedelta, timezone
from ..database import get_db
from .. import models, schemas
from ..security import require_owner

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/summary", response_model=schemas.AnalyticsSummary)
def analytics_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_owner),
):
    business = db.query(models.Business).filter(
        models.Business.owner_id == current_user.id
    ).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")

    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)

    total_served_today = db.query(models.QueueEntry).filter(
        models.QueueEntry.business_id == business.id,
        models.QueueEntry.status == models.QueueStatus.COMPLETED,
        models.QueueEntry.completed_at >= today_start,
    ).count()

    total_waiting_now = db.query(models.QueueEntry).filter(
        models.QueueEntry.business_id == business.id,
        models.QueueEntry.status.in_([
            models.QueueStatus.WAITING,
            models.QueueStatus.CALLED,
        ]),
    ).count()

    # Average wait time (completed entries with both timestamps)
    completed = db.query(models.QueueEntry).filter(
        models.QueueEntry.business_id == business.id,
        models.QueueEntry.status == models.QueueStatus.COMPLETED,
        models.QueueEntry.called_at.isnot(None),
    ).all()

    if completed:
        waits = []
        for e in completed:
            if e.called_at and e.joined_at:
                # Both may be timezone-aware or naive; handle both
                j = e.joined_at.replace(tzinfo=timezone.utc) if e.joined_at.tzinfo is None else e.joined_at
                c = e.called_at.replace(tzinfo=timezone.utc) if e.called_at.tzinfo is None else e.called_at
                waits.append((c - j).total_seconds() / 60)
        avg_wait = round(sum(waits) / len(waits), 1) if waits else 0.0
    else:
        avg_wait = 0.0

    # No-show rate (last 30 days)
    total_30 = db.query(models.QueueEntry).filter(
        models.QueueEntry.business_id == business.id,
        models.QueueEntry.joined_at >= today_start - timedelta(days=30),
    ).count()
    no_shows_30 = db.query(models.QueueEntry).filter(
        models.QueueEntry.business_id == business.id,
        models.QueueEntry.status == models.QueueStatus.NO_SHOW,
        models.QueueEntry.joined_at >= today_start - timedelta(days=30),
    ).count()
    no_show_rate = round((no_shows_30 / total_30 * 100) if total_30 else 0, 1)

    # Busiest hour
    hour_counts = (
        db.query(
            func.strftime("%H", models.QueueEntry.joined_at).label("hour"),
            func.count().label("cnt"),
        )
        .filter(models.QueueEntry.business_id == business.id)
        .group_by("hour")
        .order_by(func.count().desc())
        .first()
    )
    busiest_hour = int(hour_counts.hour) if hour_counts else None

    # Top service
    top_service_row = (
        db.query(models.Service.name, func.count(models.QueueEntry.id).label("cnt"))
        .join(models.QueueEntry, models.QueueEntry.service_id == models.Service.id)
        .filter(models.QueueEntry.business_id == business.id)
        .group_by(models.Service.name)
        .order_by(func.count(models.QueueEntry.id).desc())
        .first()
    )
    top_service = top_service_row.name if top_service_row else None

    # Weekly trend (last 7 days)
    weekly_trend = []
    for i in range(6, -1, -1):
        day = (today_start - timedelta(days=i)).date()
        day_start = datetime.combine(day, datetime.min.time()).replace(tzinfo=timezone.utc)
        day_end = day_start + timedelta(days=1)

        total = db.query(models.QueueEntry).filter(
            models.QueueEntry.business_id == business.id,
            models.QueueEntry.joined_at >= day_start,
            models.QueueEntry.joined_at < day_end,
        ).count()
        done = db.query(models.QueueEntry).filter(
            models.QueueEntry.business_id == business.id,
            models.QueueEntry.status == models.QueueStatus.COMPLETED,
            models.QueueEntry.joined_at >= day_start,
            models.QueueEntry.joined_at < day_end,
        ).count()
        ns = db.query(models.QueueEntry).filter(
            models.QueueEntry.business_id == business.id,
            models.QueueEntry.status == models.QueueStatus.NO_SHOW,
            models.QueueEntry.joined_at >= day_start,
            models.QueueEntry.joined_at < day_end,
        ).count()

        weekly_trend.append(schemas.DailyStats(
            date=day.strftime("%a"),
            total=total,
            completed=done,
            no_shows=ns,
            avg_wait_minutes=None,
        ))

    return schemas.AnalyticsSummary(
        total_served_today=total_served_today,
        total_waiting_now=total_waiting_now,
        avg_wait_minutes=avg_wait,
        no_show_rate=no_show_rate,
        busiest_hour=busiest_hour,
        top_service=top_service,
        weekly_trend=weekly_trend,
    )


@router.get("/heatmap", response_model=list[schemas.HourlyHeatmap])
def heatmap(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_owner),
):
    business = db.query(models.Business).filter(
        models.Business.owner_id == current_user.id
    ).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")

    rows = (
        db.query(
            func.strftime("%H", models.QueueEntry.joined_at).label("hour"),
            func.strftime("%w", models.QueueEntry.joined_at).label("dow"),
            func.count().label("cnt"),
        )
        .filter(models.QueueEntry.business_id == business.id)
        .group_by("hour", "dow")
        .all()
    )
    return [
        schemas.HourlyHeatmap(hour=int(r.hour), day_of_week=int(r.dow), count=r.cnt)
        for r in rows
    ]
