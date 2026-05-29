from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from .models import UserRole, BatchStage

# Auth Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: UserRole
    license_number: Optional[str] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool
    is_verified: bool

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    id: Optional[str] = None
    role: Optional[UserRole] = None

# Batch Schemas
class BatchBase(BaseModel):
    batch_number: str
    herb_name: str
    herb_location: str
    herb_image_url: Optional[str] = None
    soil_ph: Optional[str] = None
    water_source: Optional[str] = None
    weather_conditions: Optional[str] = None
    gps_coordinates: Optional[str] = None

class BatchCreate(BatchBase):
    pass

class BatchUpdate(BaseModel):
    current_stage: Optional[BatchStage] = None
    status: Optional[str] = None

class Batch(BatchBase):
    id: int
    current_stage: BatchStage
    status: str
    is_rejected: bool
    potency_index: int
    created_at: datetime
    farmer_id: int

    class Config:
        from_attributes = True

# Chain Record Schemas
class ChainRecordBase(BaseModel):
    batch_id: int
    stage: BatchStage
    data: Dict[str, Any]

class ChainRecord(ChainRecordBase):
    id: int
    previous_hash: str
    current_hash: str
    timestamp: datetime

    class Config:
        from_attributes = True

# Lab Report Schemas
class LabReportBase(BaseModel):
    batch_id: int
    report_url: Optional[str] = None
    test_results: Dict[str, Any]

class LabReportCreate(LabReportBase):
    pass

class LabReport(LabReportBase):
    id: int
    verification_status: str
    is_valid: bool
    lab_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Audit Log Schemas
class AuditLogBase(BaseModel):
    batch_id: int
    message: str
    type: str

class AuditLog(AuditLogBase):
    id: int
    timestamp: datetime

    class Config:
        from_attributes = True
