from app.database import SessionLocal, engine
from app import models, auth, blockchain
from sqlalchemy.orm import Session

def create_demo_data():
    db = SessionLocal()
    models.Base.metadata.create_all(bind=engine)

    # 1. Create Demo Users
    users = [
        {"email": "farmer@demo.com", "full_name": "Rajesh (Farmer)", "role": models.UserRole.FARMER},
        {"email": "lab@demo.com", "full_name": "Modern Ayurvedic Lab", "role": models.UserRole.LABORATORY},
        {"email": "factory@demo.com", "full_name": "Premium Processing Unit", "role": models.UserRole.MANUFACTURER},
        {"email": "logistics@demo.com", "full_name": "AyurLogistics Co.", "role": models.UserRole.DISTRIBUTOR},
        {"email": "admin@demo.com", "full_name": "System Administrator", "role": models.UserRole.ADMIN},
    ]

    for user_data in users:
        existing = db.query(models.User).filter(models.User.email == user_data["email"]).first()
        if not existing:
            new_user = models.User(
                email=user_data["email"],
                full_name=user_data["full_name"],
                hashed_password=auth.get_password_hash("password123"),
                role=user_data["role"]
            )
            db.add(new_user)
            print(f"Created user: {user_data['email']}")
    
    db.commit()

    # 2. Create a Sample Batch (ASH-2024-DEMO)
    farmer = db.query(models.User).filter(models.User.email == "farmer@demo.com").first()
    existing_batch = db.query(models.Batch).filter(models.Batch.batch_number == "ASH-2024-DEMO").first()
    
    if not existing_batch:
        batch = models.Batch(
            batch_number="ASH-2024-DEMO",
            herb_name="Ashwagandha (Premium)",
            herb_location="Munnar, Kerala",
            farmer_id=farmer.id,
            current_stage=models.BatchStage.CULTIVATION,
            status="In Progress"
        )
        db.add(batch)
        db.commit()
        db.refresh(batch)

        # Add initial blockchain record
        blockchain.Blockchain.add_record(
            db, 
            batch.id, 
            models.BatchStage.CULTIVATION, 
            {"herb": batch.herb_name, "location": batch.herb_location, "farmer": farmer.full_name, "soil_type": "Loamy", "harvest_method": "Hand-picked"}
        )
        print("Created demo batch: ASH-2024-DEMO")

    db.close()

if __name__ == "__main__":
    create_demo_data()
