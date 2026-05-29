# Root to Remedy Frontend

## Run the Project

Backend:

```powershell
cd d:\root_to_remidy\backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend:

```powershell
cd d:\root_to_remidy\frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

## Walkthrough

1. Start the backend and frontend.
2. Open `http://localhost:3000`.
3. Log in with one of the credentials below.
4. Open the dashboard for that role.
5. Use the dashboard forms to create or process batches.

## Current DB Login Credentials

These are the users currently present in `backend/roottoremedy.db` whose passwords were verified against the app's hashing scheme:

| Email | Role | Password |
| --- | --- | --- |
| `test_consumer@example.com` | `CONSUMER` | `password123` |
| `t1@gmail.com` | `FARMER` | `123456` |
| `testuser@example.com` | `CONSUMER` | `password123` |
| `test_script@example.com` | `CONSUMER` | `password123` |
| `diag2@example.com` | `CONSUMER` | `password123` |
| `debuguser@example.com` | `CONSUMER` | `password123` |
| `debuguser2@example.com` | `CONSUMER` | `password123` |
| `f1@gmail.com` | `FARMER` | `123456` |

## Demo Seed Users

If you run:

```powershell
cd d:\root_to_remidy\backend
python create_demo_data.py
```

it will create these additional users with password `password123`:

| Email | Role | Password |
| --- | --- | --- |
| `farmer@demo.com` | `FARMER` | `password123` |
| `lab@demo.com` | `LABORATORY` | `password123` |
| `factory@demo.com` | `MANUFACTURER` | `password123` |
| `logistics@demo.com` | `DISTRIBUTOR` | `password123` |
| `admin@demo.com` | `ADMIN` | `password123` |

## Notes

- Passwords are not stored in plain text in the database. The list above was confirmed by checking the stored hashes against known project/demo passwords.
- The frontend talks to the backend at `http://localhost:8000`.
