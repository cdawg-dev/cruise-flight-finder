import os
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseModel):
    PROJECT_NAME: str = "Pakiki Cruise Flight Planner"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./cruise_flights.db")
    
    # Affiliate Settings
    KIWI_AFFILIATE_ID: str = os.getenv("KIWI_AFFILIATE_ID", "pakiki_travel")
    KIWI_API_KEY: str = os.getenv("KIWI_API_KEY", "")
    CRUISEDIRECT_AFFILIATE_ID: str = os.getenv("CRUISEDIRECT_AFFILIATE_ID", "")
    
    # Scraper settings
    SCRAPER_USER_AGENT: str = (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    )
    REQUEST_DELAY_SECONDS: float = 1.0

settings = Settings()
