from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import timedelta
from typing import List, Dict, Any
import os
import shutil
import uuid
from pathlib import Path

from . import models, schemas, auth, database, blockchain, services

# Initialize database
models.Base.metadata.create_all(bind=database.engine)
database.ensure_sqlite_schema()

app = FastAPI(title="Root to Remedy API")

# Setup CORS - permissive for local development with Bearer tokens
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Removed diagnostic logger middleware

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    file_extension = file.filename.split(".")[-1]
    file_name = f"{uuid.uuid4()}.{file_extension}"
    file_path = UPLOAD_DIR / file_name
    
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    return {"url": f"/uploads/{file_name}"}

from fastapi.staticfiles import StaticFiles
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Authentication Endpoints
@app.post("/signup", response_model=schemas.User)
def signup(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(
        email=user.email,
        full_name=user.full_name,
        hashed_password=hashed_password,
        role=user.role,
        license_number=user.license_number,
        is_verified=True # Auto-verified for ease of testing/demo
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/token", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = auth.create_access_token(data={"sub": str(user.id), "role": user.role.value})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/me", response_model=schemas.User)
def get_me(user: models.User = Depends(auth.get_current_user)):
    return user

# Batch Management Endpoints
@app.post("/batches", response_model=schemas.Batch)
def create_batch(
    batch: schemas.BatchCreate, 
    current_user: models.User = Depends(auth.check_role(models.UserRole.FARMER)),
    db: Session = Depends(database.get_db)
):
    # Check if batch_number is unique
    existing = db.query(models.Batch).filter(models.Batch.batch_number == batch.batch_number).first()
    if existing:
        raise HTTPException(status_code=400, detail="Batch number already exists")
    
    new_batch = models.Batch(
        **batch.dict(),
        farmer_id=current_user.id
    )
    db.add(new_batch)
    db.commit()
    db.refresh(new_batch)
    
    # Add initial blockchain record
    blockchain.Blockchain.add_record(
        db, 
        new_batch.id, 
        models.BatchStage.CULTIVATION, 
        {
            "herb": batch.herb_name, 
            "location": batch.herb_location, 
            "farmer": current_user.full_name,
            "soil_ph": batch.soil_ph,
            "water_source": batch.water_source,
            "weather_conditions": batch.weather_conditions,
            "gps_coordinates": batch.gps_coordinates
        }
    )
    
    return new_batch

@app.get("/batches", response_model=List[schemas.Batch])
def get_batches(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    if current_user.role == models.UserRole.FARMER:
        return db.query(models.Batch).filter(models.Batch.farmer_id == current_user.id).all()
    elif current_user.role == models.UserRole.ADMIN:
        return db.query(models.Batch).all()
    else:
        # Others see batches that need their action or are in their pipeline
        # For simplicity, returning all for now in this mock
        return db.query(models.Batch).all()

@app.get("/batches/{batch_id}", response_model=schemas.Batch)
def get_batch(batch_id: int, db: Session = Depends(database.get_db)):
    batch = db.query(models.Batch).filter(models.Batch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    return batch

# Supply Chain Stages Endpoints
@app.post("/batches/{batch_id}/testing")
def update_testing(
    batch_id: int,
    test_data: Dict[str, Any],
    current_user: models.User = Depends(auth.check_role(models.UserRole.LABORATORY)),
    db: Session = Depends(database.get_db)
):
    if not current_user.is_verified:
        raise HTTPException(status_code=403, detail="Institutional Trust Violation: Laboratory account not yet verified by Admin.")
    batch = db.query(models.Batch).filter(models.Batch.id == batch_id).first()
    if not batch: raise HTTPException(status_code=404, detail="Batch not found")

    is_rejected = test_data.get("is_rejected", False)

    # Add blockchain record
    blockchain.Blockchain.add_record(db, batch_id, models.BatchStage.TESTING, {
        "lab": current_user.full_name,
        "results": test_data,
        "verified": not is_rejected
    })
    
    batch.current_stage = models.BatchStage.TESTING
    if is_rejected:
        batch.is_rejected = True
        batch.status = "Rejected by Lab"
    else:
        batch.status = "Quality Checked"
    db.commit()
    return {"message": "Quality check record added to blockchain"}

@app.post("/batches/{batch_id}/processing")
def update_processing(
    batch_id: int,
    processing_data: Dict[str, Any],
    current_user: models.User = Depends(auth.check_role(models.UserRole.MANUFACTURER)),
    db: Session = Depends(database.get_db)
):
    if not current_user.is_verified:
        raise HTTPException(status_code=403, detail="Institutional Trust Violation: Manufacturer account not yet verified by Admin.")
    batch = db.query(models.Batch).filter(models.Batch.id == batch_id).first()
    if not batch: raise HTTPException(status_code=404, detail="Batch not found")
    if batch.is_rejected: raise HTTPException(status_code=400, detail="Smart Contract Violation: Cannot process a rejected batch.")

    blockchain.Blockchain.add_record(db, batch_id, models.BatchStage.PROCESSING, {
        "manufacturer": current_user.full_name,
        "data": processing_data
    })
    
    batch.current_stage = models.BatchStage.PROCESSING
    batch.status = "Processed & Packaged"
    db.commit()
    return {"message": "Processing record added to blockchain"}

@app.post("/batches/{batch_id}/shipping")
def update_shipping(
    batch_id: int,
    shipping_data: Dict[str, Any],
    current_user: models.User = Depends(auth.check_role(models.UserRole.DISTRIBUTOR)),
    db: Session = Depends(database.get_db)
):
    batch = db.query(models.Batch).filter(models.Batch.id == batch_id).first()
    if not batch: raise HTTPException(status_code=404, detail="Batch not found")
    if batch.is_rejected: raise HTTPException(status_code=400, detail="Smart Contract Violation: Cannot ship a rejected batch.")

    blockchain.Blockchain.add_record(db, batch_id, models.BatchStage.DISTRIBUTION, {
        "distributor": current_user.full_name,
        "data": shipping_data
    })
    
    batch.current_stage = models.BatchStage.DISTRIBUTION
    batch.status = "In Transit"
    db.commit()
    return {"message": "Distribution record added to blockchain"}

# Traceability & Verification
@app.get("/track/{batch_number}")
def track_batch(batch_number: str, db: Session = Depends(database.get_db)):
    batch = db.query(models.Batch).filter(models.Batch.batch_number == batch_number).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Product not found")
    
    records = db.query(models.ChainRecord).filter(models.ChainRecord.batch_id == batch.id).order_by(models.ChainRecord.id.asc()).all()
    
    # Verify the blockchain integrity
    is_valid = blockchain.Blockchain.verify_batch_chain(db, batch.id)
    
    qr_code = services.TraceabilityService.generate_qr_base64(batch.batch_number)
    
    return {
        "batch": batch,
        "timeline": records,
        "verified": is_valid,
        "qr_code": qr_code
    }

@app.post("/batches/{batch_id}/flag")
def flag_batch(
    batch_id: int, 
    flag_data: Dict[str, str], 
    db: Session = Depends(database.get_db)
):
    batch = db.query(models.Batch).filter(models.Batch.id == batch_id).first()
    if not batch: raise HTTPException(status_code=404, detail="Batch not found")
    
    new_log = models.AuditLog(
        batch_id=batch_id,
        message=flag_data.get("message", "Consumer reported a quality deviation."),
        type="FLAG"
    )
    db.add(new_log)
    
    # Also log to blockchain as an immutable complaint
    blockchain.Blockchain.add_record(db, batch_id, batch.current_stage, {
        "event": "CONSUMER_FLAG",
        "complaint": flag_data.get("message")
    })
    
    db.commit()
    return {"message": "Quality deviation flagged and recorded on blockchain."}

# Global Analytics & Ledger Endpoints
@app.get("/blockchain/records")
def get_blockchain_records(limit: int = 10, db: Session = Depends(database.get_db)):
    records = db.query(models.ChainRecord).order_by(models.ChainRecord.id.desc()).limit(limit).all()
    return records

@app.get("/analytics/data")
def get_analytics_data(db: Session = Depends(database.get_db)):
    # Calculate some impact metrics
    total_batches = db.query(models.Batch).count()
    rejected_batches = db.query(models.Batch).filter(models.Batch.is_rejected == True).count()
    stages = db.query(models.Batch.current_stage, func.count(models.Batch.id)).group_by(models.Batch.current_stage).all()
    
    return {
        "integrity_rate": 100 if total_batches == 0 else round(((total_batches - rejected_batches) / total_batches) * 100, 1),
        "total_secured_blocks": db.query(models.ChainRecord).count(),
        "rejected_batches": rejected_batches,
        "total_flags": db.query(models.AuditLog).filter(models.AuditLog.type == "FLAG").count(),
        "stages_distribution": {stage.value: count for stage, count in stages}
    }

@app.get("/admin/anomalies", response_model=List[schemas.AuditLog])
def get_anomalies(current_user: models.User = Depends(auth.check_role(models.UserRole.ADMIN)), db: Session = Depends(database.get_db)):
    # Simple anomaly detection: Find all flags or system alerts
    return db.query(models.AuditLog).order_by(models.AuditLog.timestamp.desc()).all()

# Admin Panel Stats
@app.get("/admin/stats")
def get_stats(current_user: models.User = Depends(auth.check_role(models.UserRole.ADMIN)), db: Session = Depends(database.get_db)):
    user_count = db.query(models.User).count()
    batch_count = db.query(models.Batch).count()
    record_count = db.query(models.ChainRecord).count()
    pending_verifications = db.query(models.User).filter(models.User.is_verified == False).count()
    return {
        "users": user_count,
        "batches": batch_count,
        "transactions": record_count,
        "pending_verifications": pending_verifications
    }

@app.get("/admin/users/pending", response_model=List[schemas.User])
def get_pending_users(current_user: models.User = Depends(auth.check_role(models.UserRole.ADMIN)), db: Session = Depends(database.get_db)):
    return db.query(models.User).filter(models.User.is_verified == False).all()

@app.post("/admin/users/{user_id}/verify")
def verify_user(user_id: int, current_user: models.User = Depends(auth.check_role(models.UserRole.ADMIN)), db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user: raise HTTPException(status_code=404, detail="User not found")
    user.is_verified = True
    db.commit()
    return {"message": f"User {user.full_name} verified successfully"}
