from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas
from ..security import get_current_user, require_staff_or_owner

router = APIRouter(prefix="/api/appointments", tags=["appointments"])


@router.post("/{slug}", response_model=schemas.AppointmentOut, status_code=201)
def book_appointment(
    slug: str,
    data: schemas.AppointmentCreate,
    db: Session = Depends(get_db),
):
    business = db.query(models.Business).filter(models.Business.slug == slug).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")

    service = db.query(models.Service).filter(
        models.Service.id == data.service_id,
        models.Service.business_id == business.id,
        models.Service.is_active == True,
    ).first()
    if not service:
        raise HTTPException(status_code=404, detail="Servicio no disponible")

    appointment = models.Appointment(
        business_id=business.id,
        **data.model_dump(),
    )
    db.add(appointment)
    db.commit()
    db.refresh(appointment)
    return appointment


@router.get("/{slug}", response_model=list[schemas.AppointmentOut])
def list_appointments(
    slug: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_staff_or_owner),
):
    business = db.query(models.Business).filter(models.Business.slug == slug).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")
    return (
        db.query(models.Appointment)
        .filter(models.Appointment.business_id == business.id)
        .order_by(models.Appointment.scheduled_at)
        .all()
    )


@router.patch("/{slug}/{appointment_id}", response_model=schemas.AppointmentOut)
def update_appointment_status(
    slug: str,
    appointment_id: int,
    status: models.AppointmentStatus,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_staff_or_owner),
):
    business = db.query(models.Business).filter(models.Business.slug == slug).first()
    appt = db.query(models.Appointment).filter(
        models.Appointment.id == appointment_id,
        models.Appointment.business_id == business.id,
    ).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Cita no encontrada")
    appt.status = status
    db.commit()
    db.refresh(appt)
    return appt
