import sys
import os
from pathlib import Path

# Add backend directory to path
sys.path.append(str(Path(__file__).parent.parent.parent))

from backend.app.core.database import engine, SessionLocal, Base
from backend.app.models.cruise import CruiseDeal
from backend.app.models.flight import PortAirportMapping
from backend.app.services.port_mapper import port_mapper
from backend.app.services.cruise_scraper import cruise_scraper
from backend.app.services.deal_matcher import deal_matcher

def init_db():
    print("--- 1. Initializing Database Schema ---")
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully.")

    db = SessionLocal()
    # Seed port airport mappings if not present
    existing_ports = db.query(PortAirportMapping).count()
    if existing_ports == 0:
        print("Seeding port-to-airport mappings...")
        for p in port_mapper.ports:
            pam = PortAirportMapping(
                port_name=p["port_name"],
                city=p["city"],
                country=p["country"],
                primary_airport=p["primary_airport"],
                airports=p.get("airports", [])
            )
            db.add(pam)
        db.commit()
        print(f"Seeded {len(port_mapper.ports)} port-to-airport mappings.")
    else:
        print(f"Port mappings already populated ({existing_ports} ports).")
    db.close()

def run_scraper():
    print("\n--- 2. Running Cruise Deal Scraper (PoC) ---")
    db = SessionLocal()
    
    # Scrape repositioning cruises
    deals = cruise_scraper.scrape_repositioning_deals(
        departure_from="01-Dec-2026",
        max_pages=2,
        max_price_per_day=120.0
    )
    print(f"\nScraped {len(deals)} qualifying low-fare cruise deals.")

    saved = cruise_scraper.save_deals_to_db(deals, db)
    print(f"Upserted {saved} cruise deals into the database.")
    
    total_in_db = db.query(CruiseDeal).count()
    print(f"Total cruise deals in database: {total_in_db}")
    db.close()
    return deals

def test_flight_matching():
    print("\n--- 3. Testing Flight & Port Matching Engine ---")
    db = SessionLocal()
    deals = db.query(CruiseDeal).order_by(CruiseDeal.price_per_day_usd.asc()).limit(5).all()

    test_home_airports = ["JFK", "LHR", "SYD"]

    for home in test_home_airports:
        print(f"\n==================================================")
        print(f" COMBINED PACKAGES FOR TRAVELER FLYING FROM: {home}")
        print(f"==================================================")
        
        for c in deals:
            package = deal_matcher.pair_cruise_with_flights(c, home)
            if not package:
                continue

            print(f"\n🚢 {package['cruise_line']} - {package['ship_name']}")
            print(f"   Route: {package['embark_port']} ({package['embark_airport']}) -> {package['disembark_port']} ({package['disembark_airport']})")
            print(f"   Dates: {package['departure_date']} to {package['arrival_date']} ({package['duration_nights']} nights)")
            print(f"   Cruise Fare: ${package['cruise_price_total']} (${package['cruise_price_per_day']}/day)")
            
            flights = package["flights"]
            print(f"   ✈️ Outbound: {home} -> {package['embark_airport']} (${flights['outbound']['price_usd']}) [{flights['outbound']['airline']}]")
            print(f"   ✈️ Return:   {package['disembark_airport']} -> {home} (${flights['return']['price_usd']}) [{flights['return']['airline']}]")
            print(f"   ✈️ Total Flights: ${flights['total_flight_cost']}")
            print(f"   💰 TOTAL COMBINED TRIP: ${package['total_trip_cost']} per person (${package['combined_price_per_day']}/day total!)")
            print(f"   🔗 Kiwi Outbound Link: {flights['outbound']['deep_link'][:75]}...")
            print(f"   🔗 Booking Link: {package['booking_url'][:75]}...")

    db.close()

if __name__ == "__main__":
    init_db()
    run_scraper()
    test_flight_matching()
