from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, JSON, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from .database import Base

class UserRole(str, enum.Enum):
    FARMER = "farmer"
    LABORATORY = "laboratory"
    MANUFACTURER = "manufacturer"
    DISTRIBUTOR = "distributor"
    CONSUMER = "consumer"
    ADMIN = "admin"

class BatchStage(str, enum.Enum):
    CULTIVATION = "cultivation"
    TESTING = "testing"
    PROCESSING = "processing"
    DISTRIBUTION = "distribution"
    DELIVERED = "delivered"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    role = Column(SQLEnum(UserRole), default=UserRole.CONSUMER)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)  # Admin must verify Labs/Manufacturers
    license_number = Column(String, nullable=True)  # Physical certification ID

class Batch(Base):
    __tablename__ = "batches"

    id = Column(Integer, primary_key=True, index=True)
    batch_number = Column(String, unique=True, index=True)
    herb_name = Column(String)
    herb_location = Column(String)
    herb_image_url = Column(String, nullable=True)
    soil_ph = Column(String, nullable=True)
    water_source = Column(String, nullable=True)
    weather_conditions = Column(String, nullable=True)
    gps_coordinates = Column(String, nullable=True)
    current_stage = Column(SQLEnum(BatchStage), default=BatchStage.CULTIVATION)
    status = Column(String, default="In Progress")
    is_rejected = Column(Boolean, default=False)
    potency_index = Column(Integer, default=100) # 0-100% calculation based on harvest date
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    farmer_id = Column(Integer, ForeignKey("users.id"))

    records = relationship("ChainRecord", back_populates="batch")

class ChainRecord(Base):
    __tablename__ = "chain_records"

    id = Column(Integer, primary_key=True, index=True)
    batch_id = Column(Integer, ForeignKey("batches.id"))
    stage = Column(SQLEnum(BatchStage))
    data = Column(JSON)  # Stores stage-specific details
    previous_hash = Column(String)
    current_hash = Column(String)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

    batch = relationship("Batch", back_populates="records")

class LabReport(Base):
    __tablename__ = "lab_reports"

    id = Column(Integer, primary_key=True, index=True)
    batch_id = Column(Integer, ForeignKey("batches.id"))
    report_url = Column(String, nullable=True)
    test_results = Column(JSON)
    verification_status = Column(String, default="Pending")
    is_valid = Column(Boolean, default=False)
    lab_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    batch_id = Column(Integer, ForeignKey("batches.id"))
    message = Column(String)
    type = Column(String) # "ANOMALY", "FLAG", "SYSTEM"
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
