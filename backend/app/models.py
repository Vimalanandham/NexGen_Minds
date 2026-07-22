from sqlalchemy import Column, Integer, String, ForeignKey, Float
from sqlalchemy.orm import relationship
from app.database import Base


class Route(Base):
    __tablename__ = "routes"

    id = Column(Integer, primary_key=True, index=True)
    from_location = Column(String, nullable=False)
    to_location = Column(String, nullable=False)
    distance_km = Column(Integer, nullable=False)

    buses = relationship("Bus", back_populates="route", cascade="all, delete")


class Bus(Base):
    __tablename__ = "buses"

    id = Column(Integer, primary_key=True, index=True)
    bus_number = Column(String, unique=True)
    route_id = Column(Integer)
    current_stop = Column(Integer)

    speed = Column(Float)
    occupancy = Column(Integer)
    capacity = Column(Integer)

    travel_time_minutes = Column(Float)
    cost = Column(Float)