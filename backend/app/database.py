from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# Get absolute path to the database file in the project root
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
db_path = os.path.join(BASE_DIR, "roottoremedy.db")

# Use absolute path for SQLite
SQLALCHEMY_DATABASE_URL = f"sqlite:///{db_path.replace(os.sep, '/')}"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def ensure_sqlite_schema():
    """Apply lightweight SQLite-only schema fixes for existing local DBs."""
    if not SQLALCHEMY_DATABASE_URL.startswith("sqlite:///"):
        return

    expected_batch_columns = {
        "soil_ph": "VARCHAR",
        "water_source": "VARCHAR",
        "weather_conditions": "VARCHAR",
        "gps_coordinates": "VARCHAR",
    }

    with engine.begin() as connection:
        existing_tables = {
            row[0]
            for row in connection.exec_driver_sql(
                "SELECT name FROM sqlite_master WHERE type='table'"
            ).fetchall()
        }

        if "batches" not in existing_tables:
            return

        existing_columns = {
            row[1] for row in connection.exec_driver_sql("PRAGMA table_info(batches)").fetchall()
        }

        for column_name, column_type in expected_batch_columns.items():
            if column_name not in existing_columns:
                connection.exec_driver_sql(
                    f"ALTER TABLE batches ADD COLUMN {column_name} {column_type}"
                )

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
