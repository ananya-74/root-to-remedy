from app import auth, models


def test_signup_login_and_get_me(client):
    signup_response = client.post(
        "/signup",
        json={
            "email": "consumer@test.com",
            "password": "password123",
            "full_name": "Consumer User",
            "role": "consumer",
        },
    )

    assert signup_response.status_code == 200
    assert signup_response.json()["email"] == "consumer@test.com"
    assert signup_response.json()["role"] == "consumer"

    login_response = client.post(
        "/token",
        data={"username": "consumer@test.com", "password": "password123"},
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )

    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {token}"})

    assert me_response.status_code == 200
    assert me_response.json()["email"] == "consumer@test.com"
    assert me_response.json()["role"] == "consumer"


def test_me_accepts_legacy_role_tokens(client):
    signup_response = client.post(
        "/signup",
        json={
            "email": "legacy@test.com",
            "password": "password123",
            "full_name": "Legacy User",
            "role": "consumer",
        },
    )
    user_id = signup_response.json()["id"]

    legacy_token = auth.create_access_token(
        {"sub": str(user_id), "role": "UserRole.CONSUMER"}
    )

    me_response = client.get("/me", headers={"Authorization": f"Bearer {legacy_token}"})

    assert me_response.status_code == 200
    assert me_response.json()["email"] == "legacy@test.com"


def test_analytics_returns_counts_and_stage_distribution(client, db_session):
    farmer_response = client.post(
        "/signup",
        json={
            "email": "farmer@test.com",
            "password": "password123",
            "full_name": "Farmer User",
            "role": "farmer",
        },
    )
    farmer_id = farmer_response.json()["id"]

    db_session.add_all(
        [
            models.Batch(
                batch_number="BATCH-001",
                herb_name="Ashwagandha",
                herb_location="Kerala",
                farmer_id=farmer_id,
                current_stage=models.BatchStage.CULTIVATION,
                status="In Progress",
                is_rejected=False,
            ),
            models.Batch(
                batch_number="BATCH-002",
                herb_name="Tulsi",
                herb_location="Tamil Nadu",
                farmer_id=farmer_id,
                current_stage=models.BatchStage.TESTING,
                status="Rejected by Lab",
                is_rejected=True,
            ),
        ]
    )
    db_session.commit()

    analytics_response = client.get("/analytics/data")

    assert analytics_response.status_code == 200
    payload = analytics_response.json()
    assert payload["rejected_batches"] == 1
    assert payload["integrity_rate"] == 50.0
    assert payload["stages_distribution"] == {"cultivation": 1, "testing": 1}


def test_farmer_can_create_batch_with_cultivation_fields(client):
    signup_response = client.post(
        "/signup",
        json={
            "email": "grower@test.com",
            "password": "password123",
            "full_name": "Grower User",
            "role": "farmer",
        },
    )

    assert signup_response.status_code == 200

    login_response = client.post(
        "/token",
        data={"username": "grower@test.com", "password": "password123"},
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )

    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    create_response = client.post(
        "/batches",
        json={
            "batch_number": "FARM-2026-001",
            "herb_name": "Brahmi",
            "herb_location": "Kerala",
            "herb_image_url": None,
            "soil_ph": "6.4",
            "water_source": "Rain-fed irrigation",
            "weather_conditions": "Warm and humid",
            "gps_coordinates": "10.8505,76.2711",
        },
        headers={"Authorization": f"Bearer {token}"},
    )

    assert create_response.status_code == 200
    payload = create_response.json()
    assert payload["batch_number"] == "FARM-2026-001"
    assert payload["soil_ph"] == "6.4"
    assert payload["water_source"] == "Rain-fed irrigation"
    assert payload["weather_conditions"] == "Warm and humid"
    assert payload["gps_coordinates"] == "10.8505,76.2711"
