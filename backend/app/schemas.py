from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List
from datetime import datetime
from .models import UserRole, QueueStatus, AppointmentStatus


# ── Auth ─────────────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: UserRole = UserRole.CUSTOMER


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenRefresh(BaseModel):
    refresh_token: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: UserRole
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Business ─────────────────────────────────────────────────────────────────

class BusinessCreate(BaseModel):
    name: str
    description: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    slug: str

    @field_validator("slug")
    @classmethod
    def slug_alphanumeric(cls, v: str) -> str:
        import re
        if not re.match(r"^[a-z0-9-]+$", v):
            raise ValueError("Slug can only contain lowercase letters, numbers, and hyphens")
        return v


class BusinessUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    is_open: Optional[bool] = None


class BusinessOut(BaseModel):
    id: int
    owner_id: int
    name: str
    description: Optional[str]
    address: Optional[str]
    phone: Optional[str]
    slug: str
    is_open: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Service ──────────────────────────────────────────────────────────────────

class ServiceCreate(BaseModel):
    name: str
    description: Optional[str] = None
    duration_minutes: int = 30
    price: Optional[float] = None


class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    duration_minutes: Optional[int] = None
    price: Optional[float] = None
    is_active: Optional[bool] = None


class ServiceOut(BaseModel):
    id: int
    business_id: int
    name: str
    description: Optional[str]
    duration_minutes: int
    price: Optional[float]
    is_active: bool

    model_config = {"from_attributes": True}


# ── Queue ────────────────────────────────────────────────────────────────────

class JoinQueue(BaseModel):
    service_id: Optional[int] = None
    customer_name: str
    customer_phone: Optional[str] = None
    notes: Optional[str] = None
    is_walkin: bool = False


class QueueEntryOut(BaseModel):
    id: int
    business_id: int
    service_id: Optional[int]
    customer_name: str
    customer_phone: Optional[str]
    ticket_number: int
    position: int
    status: QueueStatus
    is_walkin: bool
    notes: Optional[str]
    joined_at: datetime
    called_at: Optional[datetime]
    completed_at: Optional[datetime]
    estimated_wait_minutes: Optional[int]

    model_config = {"from_attributes": True}


class QueueStatusUpdate(BaseModel):
    status: QueueStatus


# ── Appointment ──────────────────────────────────────────────────────────────

class AppointmentCreate(BaseModel):
    service_id: int
    customer_name: str
    customer_phone: Optional[str] = None
    customer_email: Optional[str] = None
    scheduled_at: datetime
    notes: Optional[str] = None


class AppointmentOut(BaseModel):
    id: int
    business_id: int
    service_id: int
    customer_name: str
    customer_phone: Optional[str]
    customer_email: Optional[str]
    scheduled_at: datetime
    status: AppointmentStatus
    notes: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Analytics ────────────────────────────────────────────────────────────────

class DailyStats(BaseModel):
    date: str
    total: int
    completed: int
    no_shows: int
    avg_wait_minutes: Optional[float]


class HourlyHeatmap(BaseModel):
    hour: int
    day_of_week: int
    count: int


class AnalyticsSummary(BaseModel):
    total_served_today: int
    total_waiting_now: int
    avg_wait_minutes: float
    no_show_rate: float
    busiest_hour: Optional[int]
    top_service: Optional[str]
    weekly_trend: List[DailyStats]
