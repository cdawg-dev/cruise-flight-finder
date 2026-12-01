import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, Query, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger

from backend.app.core.config import settings
from backend.app.core.database import get_db, SessionLocal, Base, engine
from backend.app.models.cruise import CruiseDeal
from backend.app.models.flight import PortAirportMapping
from backend.app.services.deal_matcher import deal_matcher
from backend.app.services.port_mapper import port_mapper
from backend.app.services.cruise_scraper import cruise_scraper

logger = logging.getLogger(__name__)

# Initialize DB tables
Base.metadata.create_all(bind=engine)

# Background scheduler instance
scheduler = AsyncIOScheduler()

def scheduled_scraper_job():
    """Runs periodic scraper task every 24 hours."""
    logger.info("[Scheduler] Starting scheduled 24-hour cruise scraper run...")
    db = SessionLocal()
    try:
        results = cruise_scraper.scrape_all_sources(db)
        logger.info(f"[Scheduler] Completed scrape: {results}")
    except Exception as e:
        logger.error(f"[Scheduler] Error running scheduled scraper: {e}")
    finally:
        db.close()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Start APScheduler
    scheduler.add_job(
        scheduled_scraper_job,
        IntervalTrigger(hours=24),
        id="daily_cruise_scraper",
        replace_existing=True
    )
    scheduler.start()
    logger.info("[App] APScheduler started — Scraper will run automatically every 24 hours.")
    yield
    # Shutdown: Stop APScheduler cleanly
    scheduler.shutdown()
    logger.info("[App] APScheduler shut down.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for pairing discounted cruise deals with affordable flights",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for Next.js frontend and WordPress embed
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "app": settings.PROJECT_NAME,
        "scheduler_running": scheduler.running
    }

@app.post("/api/admin/scrape")
def trigger_scrape(background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Manually triggers the background cruise scraper."""
    background_tasks.add_task(scheduled_scraper_job)
    return {
        "status": "queued",
        "message": "Scraper task has been launched in the background."
    }

@app.get("/api/ports")
def list_ports(db: Session = Depends(get_db)):
    """Returns list of supported cruise ports with their mapped commercial airports."""
    ports = db.query(PortAirportMapping).all()
    if not ports:
        return port_mapper.ports
    return [
        {
            "port_name": p.port_name,
            "city": p.city,
            "country": p.country,
            "primary_airport": p.primary_airport,
            "airports": p.airports
        }
        for p in ports
    ]

@app.get("/api/cruises")
def list_cruises(
    max_price_per_day: Optional[float] = Query(None, description="Max cruise lead price per day in USD"),
    min_nights: Optional[int] = Query(None, description="Minimum duration in nights"),
    max_nights: Optional[int] = Query(None, description="Maximum duration in nights"),
    is_repositioning: Optional[bool] = Query(None, description="Filter for repositioning / one-way cruises"),
    embark_port: Optional[str] = Query(None, description="Filter by embarkation port"),
    disembark_port: Optional[str] = Query(None, description="Filter by disembarkation port"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """Lists cruise deals matching search criteria."""
    query = db.query(CruiseDeal)

    if max_price_per_day is not None:
        query = query.filter(CruiseDeal.price_per_day_usd <= max_price_per_day)
    if min_nights is not None:
        query = query.filter(CruiseDeal.duration_nights >= min_nights)
    if max_nights is not None:
        query = query.filter(CruiseDeal.duration_nights <= max_nights)
    if is_repositioning is not None:
        query = query.filter(CruiseDeal.is_repositioning == is_repositioning)
    if embark_port:
        query = query.filter(CruiseDeal.embark_port.ilike(f"%{embark_port}%"))
    if disembark_port:
        query = query.filter(CruiseDeal.disembark_port.ilike(f"%{disembark_port}%"))

    total = query.count()
    cruises = query.order_by(CruiseDeal.price_per_day_usd.asc()).offset(offset).limit(limit).all()

    return {
        "total": total,
        "count": len(cruises),
        "data": [c.to_dict() for c in cruises]
    }

@app.get("/api/cruises/{cruise_id}")
def get_cruise_detail(cruise_id: int, db: Session = Depends(get_db)):
    """Returns single cruise deal with full itinerary timeline."""
    cruise = db.query(CruiseDeal).filter(CruiseDeal.id == cruise_id).first()
    if not cruise:
        raise HTTPException(status_code=404, detail="Cruise deal not found")
    return cruise.to_dict()

@app.get("/api/packages")
def search_combined_packages(
    home_airport: str = Query(..., description="User's home departure airport IATA code (e.g. SYD, JFK, LHR, LAX)"),
    max_combined_per_day: Optional[float] = Query(None, description="Max combined trip price per day (cruise + flights)"),
    max_price_per_day: Optional[float] = Query(None, description="Max cruise-only price per day"),
    min_nights: Optional[int] = Query(None, description="Min cruise nights"),
    max_nights: Optional[int] = Query(None, description="Max cruise nights"),
    limit: int = Query(30, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """
    Pairs cruise deals with outbound & return flights from the user's home airport,
    returning true total trip cost and combined price per day.
    """
    query = db.query(CruiseDeal)
    if max_price_per_day:
        query = query.filter(CruiseDeal.price_per_day_usd <= max_price_per_day)
    if min_nights:
        query = query.filter(CruiseDeal.duration_nights >= min_nights)
    if max_nights:
        query = query.filter(CruiseDeal.duration_nights <= max_nights)

    candidates = query.order_by(CruiseDeal.price_per_day_usd.asc()).limit(100).all()

    packages = []
    for c in candidates:
        pkg = deal_matcher.pair_cruise_with_flights(c, home_airport.upper())
        if not pkg:
            continue
        if max_combined_per_day and pkg["combined_price_per_day"] > max_combined_per_day:
            continue
        packages.append(pkg)

    packages.sort(key=lambda x: x["combined_price_per_day"])

    return {
        "home_airport": home_airport.upper(),
        "total_packages": len(packages),
        "data": packages[:limit]
    }
