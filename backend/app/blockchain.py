import hashlib
import json
from sqlalchemy.orm import Session
from . import models
from datetime import datetime

class Blockchain:
    @staticmethod
    def calculate_hash(batch_id: int, stage: str, data: dict, previous_hash: str) -> str:
        # Create a deterministic byte representation of the data
        encoded_data = json.dumps(data, sort_keys=True)
        record_string = f"{batch_id}{stage}{encoded_data}{previous_hash}".encode()
        return hashlib.sha256(record_string).hexdigest()

    @staticmethod
    def add_record(db: Session, batch_id: int, stage: models.BatchStage, data: dict):
        # Get the previous record for this batch
        last_record = (
            db.query(models.ChainRecord)
            .filter(models.ChainRecord.batch_id == batch_id)
            .order_by(models.ChainRecord.id.desc())
            .first()
        )
        
        previous_hash = last_record.current_hash if last_record else "0"
        current_hash = Blockchain.calculate_hash(batch_id, stage.value, data, previous_hash)
        
        new_record = models.ChainRecord(
            batch_id=batch_id,
            stage=stage,
            data=data,
            previous_hash=previous_hash,
            current_hash=current_hash
        )
        db.add(new_record)
        db.commit()
        db.refresh(new_record)
        return new_record

    @staticmethod
    def verify_batch_chain(db: Session, batch_id: int) -> bool:
        records = (
            db.query(models.ChainRecord)
            .filter(models.ChainRecord.batch_id == batch_id)
            .order_by(models.ChainRecord.id.asc())
            .all()
        )
        
        previous_hash = "0"
        for record in records:
            calculated = Blockchain.calculate_hash(
                record.batch_id, 
                record.stage.value, 
                record.data, 
                previous_hash
            )
            if record.current_hash != calculated:
                return False
            previous_hash = record.current_hash
        return True
