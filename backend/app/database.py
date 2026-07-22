from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# ----------------------------------------------------
# Database URL (SQLite for simplicity)
# ----------------------------------------------------
DATABASE_URL = "sqlite:///./data/commute.db"

# ----------------------------------------------------
# Create engine
# ----------------------------------------------------
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}  # needed for SQLite
)

# ----------------------------------------------------
# Create SessionLocal
# ----------------------------------------------------
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# ----------------------------------------------------
# Base class
# ----------------------------------------------------
Base = declarative_base()

# ----------------------------------------------------
# Dependency for DB session (THIS WAS MISSING ❗)
# ----------------------------------------------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
