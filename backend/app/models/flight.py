from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, ForeignKey
from backend.app.core.database import Base

class PortAirportMapping(Base):
    __tablename__ = "port_airport_mappings"

    id = Column(Integer, primary_key=True, index=True)
    port_name = Column(String(128), unique=True, index=True, nullable=False)
    city = Column(String(128), nullable=False)
    country = Column(String(128), nullable=False)
    primary_airport = Column(String(8), nullable=False)
    airports = Column(JSON, nullable=False)  # [{code, name, distance_km, transfer_time_min, transfer_type}]

class FlightCache(Base):
    __tablename__ = "flight_cache"

    id = Column(Integer, primary_key=True, index=True)
    origin_airport = Column(String(8), index=True, nullable=False)
    destination_airport = Column(String(8), index=True, nullable=False)
    departure_date = Column(String(32), index=True, nullable=False)  # YYYY-MM-DD
    return_date = Column(String(32), nullable=True)                 # For round-trip
    
    price_usd = Column(Float, nullable=False)
    airline = Column(String(128), nullable=True)
    deep_link = Column(String(512), nullable=False)
    flight_details = Column(JSON, nullable=True)
    source = Column(String(64), default="kiwi_tequila")             # or "benchmark"
    
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class MatchedDeal(Base):
    """Precomputed or cached Cruise + Flight combination package."""
    __tablename__ = "matched_deals"

    id = Column(Integer, primary_key=True, index=True)
    cruise_id = Column(Integer, ForeignKey("cruise_deals.id"), index=True, nullable=False)
    home_airport = Column(String(8), index=True, nullable=False)
    
    # Cost calculations
    cruise_lead_price = Column(Float, nullable=False)
    outbound_flight_price = Column(Float, nullable=False)
    return_flight_price = Column(Float, nullable=False)
    total_trip_cost = Column(Float, index=True, nullable=False)
    total_price_per_day = Column(Float, index=True, nullable=False)
    
    # Flight itineraries
    outbound_flight = Column(JSON, nullable=False)
    return_flight = Column(JSON, nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
