from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum


class UserRole(str, enum.Enum):
    DECLARANT = "declarant"
    PSYCHOLOGIST = "psychologist"  # ← Changé de ANALYST
    REGIONAL_MANAGER = "regional_manager"
    GOVERNANCE = "governance"


class IncidentType(str, enum.Enum):
    HEALTH = "health"
    BEHAVIOR = "behavior"
    VIOLENCE = "violence"
    NEGLECT = "neglect"
    EMOTIONAL = "emotional"
    EDUCATIONAL = "educational"


class IncidentUrgency(str, enum.Enum):
    CRITICAL = "critical"
    MEDIUM = "medium"
    LOW = "low"


class IncidentStatus(str, enum.Enum):
    PENDING = "pending"
    IN_REVIEW = "in-review"  # ← Avec tiret comme dans votre DB
    CLOSED = "closed"


class Classification(str, enum.Enum):
    PENDING_REVIEW = "pending_review"
    VALID = "valid"
    FALSE = "false"
    NEEDS_CARE = "needs_care"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    village = Column(String(255), nullable=True)
    phone = Column(String(50), nullable=True)  # ← Ajouté
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    last_login = Column(DateTime(timezone=True), nullable=True)  # ← Ajouté
    is_active = Column(Boolean, default=True)  # ← Ajouté
    
    # Relationships
    incidents = relationship("Incident", back_populates="declarant", foreign_keys="Incident.declarant_id")


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(String(50), unique=True, nullable=False)  # ← Ajouté pour INC-2026-XXX
    incident_type = Column(Enum(IncidentType), nullable=False)  # ← Changé de "type" à "incident_type"
    urgency_level = Column(Enum(IncidentUrgency), nullable=False)  # ← Changé de "urgency" à "urgency_level"
    status = Column(Enum(IncidentStatus), default=IncidentStatus.PENDING, nullable=False)
    child_name = Column(String(255), nullable=False)
    child_age = Column(Integer, nullable=True)  # ← Ajouté
    alleged_person = Column(String(255), nullable=True)
    village = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    
    # Declarant information
    declarant_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    declarant_name = Column(String(255), nullable=False)
    is_anonymous = Column(Boolean, default=False)
    
    # Classification and notes
    classification = Column(Enum(Classification), default=Classification.PENDING_REVIEW)
    analyst_notes = Column(Text, nullable=True)
    governance_decision = Column(Text, nullable=True)
    
    # Locking mechanism
    locked_by = Column(Integer, ForeignKey("users.id"), nullable=True)  # ← Ajouté
    locked_at = Column(DateTime(timezone=True), nullable=True)  # ← Ajouté
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    declarant = relationship("User", back_populates="incidents", foreign_keys=[declarant_id])
    timeline = relationship("TimelineEvent", back_populates="incident", cascade="all, delete-orphan")


class TimelineEvent(Base):
    __tablename__ = "timeline_events"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    author = Column(String(255), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # ← Ajouté
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    incident = relationship("Incident", back_populates="timeline")


class IncidentMedia(Base):
    __tablename__ = "incident_media"
    
    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_type = Column(String(100), nullable=False)
    file_url = Column(String(500), nullable=False)
    file_size = Column(Integer, nullable=False)
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())


class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=True)
    type = Column(String(50), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    read_at = Column(DateTime(timezone=True), nullable=True)


class ActivityLog(Base):
    __tablename__ = "activity_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=True)
    action = Column(String(100), nullable=False)
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(Integer, nullable=True)
    details = Column(Text, nullable=True)
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())