from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas
from ..security import get_current_user, require_owner
import qrcode
import io
import base64

router = APIRouter(prefix="/api/businesses", tags=["businesses"])


@router.post("", response_model=schemas.BusinessOut, status_code=201)
def create_business(
    data: schemas.BusinessCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_owner),
):
    if db.query(models.Business).filter(models.Business.owner_id == current_user.id).first():
        raise HTTPException(status_code=400, detail="Ya tienes un negocio registrado")
    if db.query(models.Business).filter(models.Business.slug == data.slug).first():
        raise HTTPException(status_code=400, detail="El slug ya está en uso")
    business = models.Business(**data.model_dump(), owner_id=current_user.id)
    db.add(business)
    db.commit()
    db.refresh(business)
    return business


@router.get("/mine", response_model=schemas.BusinessOut)
def get_my_business(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_owner),
):
    business = db.query(models.Business).filter(
        models.Business.owner_id == current_user.id
    ).first()
    if not business:
        raise HTTPException(status_code=404, detail="No tienes un negocio registrado")
    return business


@router.get("/{slug}", response_model=schemas.BusinessOut)
def get_business_by_slug(slug: str, db: Session = Depends(get_db)):
    business = db.query(models.Business).filter(models.Business.slug == slug).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")
    return business


@router.patch("/mine", response_model=schemas.BusinessOut)
def update_business(
    data: schemas.BusinessUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_owner),
):
    business = db.query(models.Business).filter(
        models.Business.owner_id == current_user.id
    ).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(business, field, value)
    db.commit()
    db.refresh(business)
    return business


@router.get("/mine/qr")
def get_qr_code(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_owner),
):
    business = db.query(models.Business).filter(
        models.Business.owner_id == current_user.id
    ).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")

    url = f"http://localhost:5173/join/{business.slug}"
    qr = qrcode.QRCode(version=1, box_size=8, border=2)
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#60a5fa", back_color="#060c1a")

    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    b64 = base64.b64encode(buffer.getvalue()).decode()
    return {"qr_base64": f"data:image/png;base64,{b64}", "url": url}


# ── Services ──────────────────────────────────────────────────────────────────

@router.post("/mine/services", response_model=schemas.ServiceOut, status_code=201)
def add_service(
    data: schemas.ServiceCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_owner),
):
    business = db.query(models.Business).filter(
        models.Business.owner_id == current_user.id
    ).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")
    service = models.Service(**data.model_dump(), business_id=business.id)
    db.add(service)
    db.commit()
    db.refresh(service)
    return service


@router.get("/mine/services", response_model=list[schemas.ServiceOut])
def list_services(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_owner),
):
    business = db.query(models.Business).filter(
        models.Business.owner_id == current_user.id
    ).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")
    return business.services


@router.get("/{slug}/services", response_model=list[schemas.ServiceOut])
def public_services(slug: str, db: Session = Depends(get_db)):
    business = db.query(models.Business).filter(models.Business.slug == slug).first()
    if not business:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")
    return [s for s in business.services if s.is_active]


@router.patch("/mine/services/{service_id}", response_model=schemas.ServiceOut)
def update_service(
    service_id: int,
    data: schemas.ServiceUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_owner),
):
    business = db.query(models.Business).filter(
        models.Business.owner_id == current_user.id
    ).first()
    service = db.query(models.Service).filter(
        models.Service.id == service_id,
        models.Service.business_id == business.id,
    ).first()
    if not service:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(service, field, value)
    db.commit()
    db.refresh(service)
    return service


@router.delete("/mine/services/{service_id}", status_code=204)
def delete_service(
    service_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_owner),
):
    business = db.query(models.Business).filter(
        models.Business.owner_id == current_user.id
    ).first()
    service = db.query(models.Service).filter(
        models.Service.id == service_id,
        models.Service.business_id == business.id,
    ).first()
    if not service:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")
    db.delete(service)
    db.commit()
