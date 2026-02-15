from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


# Enums
class UserRole(str, Enum):
    DECLARANT = "declarant"
    ANALYST = "analyst"
    GOVERNANCE = "governance"


class IncidentType(str, Enum):
    HEALTH = "health"
    BEHAVIOR = "behavior"
    VIOLENCE = "violence"
    NEGLECT = "neglect"
    EMOTIONAL = "emotional"
    EDUCATIONAL = "educational"


class IncidentUrgency(str, Enum):
    CRITICAL = "critical"
    MEDIUM = "medium"
    LOW = "low"


class IncidentStatus(str, Enum):
    PENDING = "pending"
    IN_REVIEW = "in_review"
    CLOSED = "closed"


class Classification(str, Enum):
    PENDING_REVIEW = "pending_review"
    VALID = "valid"
    FALSE = "false"
    NEEDS_CARE = "needs_care"


# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: UserRole
    village: Optional[str] = None


class UserCreate(UserBase):
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(UserBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


# Incident Schemas
class IncidentBase(BaseModel):
    type: IncidentType
    urgency: IncidentUrgency
    child_name: str
    alleged_person: Optional[str] = None
    village: str
    description: str
    is_anonymous: bool = False


class IncidentCreate(IncidentBase):
    pass


class IncidentUpdate(BaseModel):
    status: Optional[IncidentStatus] = None
    classification: Optional[Classification] = None
    analyst_notes: Optional[str] = None
    governance_decision: Optional[str] = None


class TimelineEventBase(BaseModel):
    title: str
    description: str


class TimelineEventCreate(TimelineEventBase):
    pass


class TimelineEventResponse(TimelineEventBase):
    id: int
    incident_id: int
    author: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class IncidentResponse(IncidentBase):
    id: int
    status: IncidentStatus
    classification: Classification
    declarant_name: str
    analyst_notes: Optional[str] = None
    governance_decision: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    timeline: List[TimelineEventResponse] = []
    
    class Config:
        from_attributes = True


# Token Schema
class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# Stats Schema
class StatsResponse(BaseModel):
    total: int
    pending: int
    in_review: int
    closed: int
    critical: int
    medium: int
    low: int
