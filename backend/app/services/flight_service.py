import json
import urllib.parse
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional, Dict, Any, List
import requests

from backend.app.core.config import settings

BENCHMARK_FILE = Path(__file__).parent.parent.parent / "data" / "benchmark_flights.json"

class FlightService:
    def __init__(self):
        self.benchmarks: List[Dict[str, Any]] = []
        self._bench_map: Dict[str, Dict[str, Any]] = {}
        self._load_benchmarks()

    def _load_benchmarks(self):
        if not BENCHMARK_FILE.exists():
            return
        with open(BENCHMARK_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            self.benchmarks = data.get("benchmarks", [])
        
        for b in self.benchmarks:
            key = f"{b['from']}_{b['to']}"
            self._bench_map[key] = b

    def generate_kiwi_deeplink(
        self,
        origin: str,
        destination: str,
        departure_date: str,
        return_date: Optional[str] = None
    ) -> str:
        """
        Builds a high-converting Kiwi.com affiliate deep link with user's affiliate ID.
        Dates in YYYY-MM-DD.
        """
        base_url = "https://www.kiwi.com/deep"
        params = {
            "affilid": settings.KIWI_AFFILIATE_ID,
            "currency": "USD",
            "lang": "en",
            "origin": origin,
            "destination": destination,
            "departure": departure_date,
        }
        if return_date:
            params["return"] = return_date
            
        return f"{base_url}?{urllib.parse.urlencode(params)}"

    def get_flight_quote(
        self,
        origin: str,
        destination: str,
        target_date: str, # YYYY-MM-DD
        is_return: bool = False
    ) -> Dict[str, Any]:
        """
        Gets estimated or live flight fare for a single leg.
        Attempts Kiwi/Tequila API if configured, otherwise returns realistic benchmark fare.
        """
        # If live Tequila API Key is present, query it
        if settings.KIWI_API_KEY:
            try:
                live_res = self._query_tequila_api(origin, destination, target_date)
                if live_res:
                    return live_res
            except Exception as e:
                print(f"[FlightService] Tequila API call failed: {e}. Falling back to benchmark.")

        # Fallback to benchmark map or synthetic distance model
        return self._get_benchmark_fare(origin, destination, target_date)

    def _get_benchmark_fare(self, origin: str, destination: str, target_date: str) -> Dict[str, Any]:
        key = f"{origin.upper()}_{destination.upper()}"
        rev_key = f"{destination.upper()}_{origin.upper()}"
        
        if key in self._bench_map:
            b = self._bench_map[key]
            price = b["one_way_usd"]
            airline = b.get("typical_airline", "Standard Carrier")
        elif rev_key in self._bench_map:
            b = self._bench_map[rev_key]
            price = b["one_way_usd"]
            airline = b.get("typical_airline", "Standard Carrier")
        else:
            # Region-aware heuristic estimation for trans-Tasman, domestic, and long-haul
            oceania_ports = {"SYD", "MEL", "BNE", "PER", "AKL", "WLG", "CHC", "ZQN"}
            us_ports = {"MIA", "FLL", "JFK", "EWR", "LAX", "SAN", "SFO", "SEA", "MCO", "TPA", "MSY", "IAH", "HNL"}
            eu_ports = {"LHR", "LGW", "BCN", "FCO", "MRS", "LIS", "ATH", "AMS", "CPH", "HAM", "VCE"}

            o_up = origin.upper()
            d_up = destination.upper()

            if o_up in oceania_ports and d_up in oceania_ports:
                # Trans-Tasman or domestic AU/NZ
                price = 190.0
                airline = "Air New Zealand / Qantas / Jetstar"
            elif (o_up in oceania_ports and d_up in us_ports) or (o_up in us_ports and d_up in oceania_ports):
                # Trans-Pacific
                price = 590.0
                airline = "Air New Zealand / United / Qantas"
            elif (o_up in oceania_ports and d_up in eu_ports) or (o_up in eu_ports and d_up in oceania_ports):
                # Kangaroo route
                price = 780.0
                airline = "Emirates / Qatar Airways / Singapore Airlines"
            elif (o_up in us_ports and d_up in us_ports):
                # US Domestic
                price = 135.0
                airline = "American / Delta / Southwest"
            elif (o_up in eu_ports and d_up in eu_ports):
                # Intra-Europe
                price = 85.0
                airline = "EasyJet / Ryanair / British Airways"
            elif (o_up in us_ports and d_up in eu_ports) or (o_up in eu_ports and d_up in us_ports):
                # Transatlantic
                price = 320.0
                airline = "British Airways / Norse Atlantic / Delta"
            else:
                price = 350.0
                airline = "Major Airline Partner"

        deeplink = self.generate_kiwi_deeplink(origin, destination, target_date)

        return {
            "origin": origin,
            "destination": destination,
            "date": target_date,
            "price_usd": price,
            "airline": airline,
            "deep_link": deeplink,
            "source": "benchmark_estimate"
        }

    def _query_tequila_api(self, origin: str, destination: str, target_date_str: str) -> Optional[Dict[str, Any]]:
        # Tequila date format: DD/MM/YYYY
        dt = datetime.strptime(target_date_str, "%Y-%m-%d")
        formatted_date = dt.strftime("%d/%m/%Y")
        
        url = "https://tequila-api.kiwi.com/v2/search"
        params = {
            "fly_from": origin,
            "fly_to": destination,
            "date_from": formatted_date,
            "date_to": formatted_date,
            "curr": "USD",
            "limit": 1,
            "sort": "price"
        }
        headers = {
            "apikey": settings.KIWI_API_KEY,
            "Accept": "application/json"
        }
        res = requests.get(url, params=params, headers=headers, timeout=6)
        if res.status_code == 200:
            data = res.json()
            results = data.get("data", [])
            if results:
                best = results[0]
                price = best.get("price", 0.0)
                airline = best.get("airlines", ["Partner Airline"])[0]
                deep_link = best.get("deep_link") or self.generate_kiwi_deeplink(origin, destination, target_date_str)
                return {
                    "origin": origin,
                    "destination": destination,
                    "date": target_date_str,
                    "price_usd": float(price),
                    "airline": airline,
                    "deep_link": deep_link,
                    "source": "tequila_api"
                }
        return None

    def calculate_flight_dates(self, cruise_depart_date: str, cruise_arrival_date: str) -> Dict[str, str]:
        """
        Determines recommended flight dates:
        - Outbound flight arrives 1 day before cruise departs (can be adjusted to 2 days).
        - Return flight departs the day after or afternoon of dock date.
        """
        try:
            dep_dt = datetime.strptime(cruise_depart_date, "%Y-%m-%d")
        except ValueError:
            # Try other formats if needed
            dep_dt = datetime.utcnow() + timedelta(days=30)
            
        try:
            arr_dt = datetime.strptime(cruise_arrival_date, "%Y-%m-%d")
        except (ValueError, TypeError):
            arr_dt = dep_dt + timedelta(days=7)

        outbound_flight_date = (dep_dt - timedelta(days=1)).strftime("%Y-%m-%d")
        return_flight_date = (arr_dt + timedelta(days=1)).strftime("%Y-%m-%d")

        return {
            "outbound_flight_date": outbound_flight_date,
            "return_flight_date": return_flight_date
        }

flight_service = FlightService()
