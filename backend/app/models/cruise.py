from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, Text, DateTime, JSON
from backend.app.core.database import Base

class CruiseDeal(Base):
    __tablename__ = "cruise_deals"

    id = Column(Integer, primary_key=True, index=True)
    external_id = Column(String(64), unique=True, index=True, nullable=False)
    cruise_line = Column(String(128), index=True, nullable=False)
    ship_name = Column(String(128), index=True, nullable=False)
    ship_url = Column(String(255), nullable=True)
    title = Column(String(255), nullable=False)
    
    # Ports & Airport Mappings
    embark_port = Column(String(128), index=True, nullable=False)
    embark_airport_code = Column(String(8), index=True, nullable=True)
    disembark_port = Column(String(128), index=True, nullable=False)
    disembark_airport_code = Column(String(8), index=True, nullable=True)
    
    # Dates & Duration
    departure_date = Column(String(32), index=True, nullable=False)  # YYYY-MM-DD
    arrival_date = Column(String(32), index=True, nullable=True)     # YYYY-MM-DD
    duration_nights = Column(Integer, nullable=False)
    
    # Pricing
    currency = Column(String(8), default="USD")
    lead_price_usd = Column(Float, nullable=False)
    price_per_day_usd = Column(Float, index=True, nullable=False)
    interior_price_usd = Column(Float, nullable=True)
    oceanview_price_usd = Column(Float, nullable=True)
    balcony_price_usd = Column(Float, nullable=True)
    suite_price_usd = Column(Float, nullable=True)
    
    # Categorization
    is_repositioning = Column(Boolean, default=False, index=True)
    cruise_theme = Column(String(128), nullable=True)
    
    # Itinerary & Links
    itinerary_ports = Column(JSON, nullable=True)  # List of {date, port_name, country, flag}
    booking_url = Column(Text, nullable=True)
    affiliate_url = Column(Text, nullable=True)
    image_url = Column(Text, nullable=True)
    source = Column(String(64), default="cruisemapper")
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "external_id": self.external_id,
            "cruise_line": self.cruise_line,
            "ship_name": self.ship_name,
            "title": self.title,
            "embark_port": self.embark_port,
            "embark_airport_code": self.embark_airport_code,
            "disembark_port": self.disembark_port,
            "disembark_airport_code": self.disembark_airport_code,
            "departure_date": self.departure_date,
            "arrival_date": self.arrival_date,
            "duration_nights": self.duration_nights,
            "lead_price_usd": self.lead_price_usd,
            "price_per_day_usd": self.price_per_day_usd,
            "is_repositioning": self.is_repositioning,
            "cruise_theme": self.cruise_theme,
            "itinerary_ports": self.itinerary_ports,
            "booking_url": self.booking_url,
            "affiliate_url": self.affiliate_url,
            "source": self.source,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
