from typing import Dict, Any, Optional, List
from backend.app.models.cruise import CruiseDeal
from backend.app.services.flight_service import flight_service

class DealMatcher:
    def pair_cruise_with_flights(
        self,
        cruise: CruiseDeal,
        home_airport: str
    ) -> Optional[Dict[str, Any]]:
        """
        Pairs a cruise deal with required outbound and inbound flights from the user's home airport.
        Calculates true total trip cost and combined price per day.
        """
        embark_airport = cruise.embark_airport_code
        disembark_airport = cruise.disembark_airport_code

        if not embark_airport or not disembark_airport:
            return None

        # Determine flight target dates
        flight_dates = flight_service.calculate_flight_dates(
            cruise.departure_date,
            cruise.arrival_date or cruise.departure_date
        )
        outbound_flight_date = flight_dates["outbound_flight_date"]
        return_flight_date = flight_dates["return_flight_date"]

        # Case A: Round-trip cruise (or same airport, e.g. PortMiami and Port Everglades)
        is_same_port_flight = (embark_airport == disembark_airport)

        if is_same_port_flight:
            # Check if user already lives in the port city
            if home_airport.upper() == embark_airport.upper():
                outbound_quote = {"price_usd": 0.0, "airline": "None (Local)", "deep_link": ""}
                return_quote = {"price_usd": 0.0, "airline": "None (Local)", "deep_link": ""}
                flight_total = 0.0
            else:
                outbound_quote = flight_service.get_flight_quote(
                    origin=home_airport,
                    destination=embark_airport,
                    target_date=outbound_flight_date
                )
                return_quote = flight_service.get_flight_quote(
                    origin=embark_airport,
                    destination=home_airport,
                    target_date=return_flight_date,
                    is_return=True
                )
                flight_total = outbound_quote["price_usd"] + return_quote["price_usd"]

        # Case B: Repositioning / One-way cruise (e.g. Sydney -> Honolulu, Miami -> San Diego)
        else:
            # Outbound leg: Home -> Embarkation port
            if home_airport.upper() == embark_airport.upper():
                outbound_quote = {"price_usd": 0.0, "airline": "None (Local Embarkation)", "deep_link": ""}
            else:
                outbound_quote = flight_service.get_flight_quote(
                    origin=home_airport,
                    destination=embark_airport,
                    target_date=outbound_flight_date
                )

            # Inbound leg: Disembarkation port -> Home
            if home_airport.upper() == disembark_airport.upper():
                return_quote = {"price_usd": 0.0, "airline": "None (Local Disembarkation)", "deep_link": ""}
            else:
                return_quote = flight_service.get_flight_quote(
                    origin=disembark_airport,
                    destination=home_airport,
                    target_date=return_flight_date,
                    is_return=True
                )

            flight_total = outbound_quote["price_usd"] + return_quote["price_usd"]

        # Calculate combined metrics
        cruise_lead_price = float(cruise.lead_price_usd)
        total_trip_cost = round(cruise_lead_price + flight_total, 2)
        duration_nights = cruise.duration_nights or 1
        combined_price_per_day = round(total_trip_cost / duration_nights, 2)

        return {
            "cruise_id": cruise.id,
            "external_id": cruise.external_id,
            "cruise_line": cruise.cruise_line,
            "ship_name": cruise.ship_name,
            "title": cruise.title,
            "duration_nights": duration_nights,
            "cruise_price_total": cruise_lead_price,
            "cruise_price_per_day": cruise.price_per_day_usd,
            "embark_port": cruise.embark_port,
            "embark_airport": embark_airport,
            "disembark_port": cruise.disembark_port,
            "disembark_airport": disembark_airport,
            "departure_date": cruise.departure_date,
            "arrival_date": cruise.arrival_date,
            "is_repositioning": cruise.is_repositioning,
            "home_airport": home_airport,
            "flights": {
                "outbound": outbound_quote,
                "return": return_quote,
                "total_flight_cost": flight_total
            },
            "total_trip_cost": total_trip_cost,
            "combined_price_per_day": combined_price_per_day,
            "booking_url": cruise.booking_url,
            "affiliate_url": cruise.affiliate_url
        }

deal_matcher = DealMatcher()
