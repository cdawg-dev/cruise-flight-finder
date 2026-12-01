import re
import time
import json
import ssl
import urllib.request
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from bs4 import BeautifulSoup
from sqlalchemy.orm import Session

from backend.app.core.config import settings
from backend.app.models.cruise import CruiseDeal
from backend.app.services.port_mapper import port_mapper

MONTH_MAP = {
    "jan": "01", "feb": "02", "mar": "03", "apr": "04", "may": "05", "jun": "06",
    "jul": "07", "aug": "08", "sep": "09", "oct": "10", "nov": "11", "dec": "12"
}

class CruiseScraper:
    def __init__(self):
        self.headers = {
            "User-Agent": settings.SCRAPER_USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9"
        }
        self.ssl_ctx = ssl._create_unverified_context()

    def _fetch_html(self, url: str, referer: Optional[str] = None, is_ajax: bool = False) -> str:
        headers = dict(self.headers)
        if referer:
            headers["Referer"] = referer
        if is_ajax:
            headers["X-Requested-With"] = "XMLHttpRequest"
            headers["Accept"] = "application/json, text/javascript, */*; q=0.01"

        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, context=self.ssl_ctx, timeout=15) as res:
            return res.read().decode("utf-8", errors="ignore")

    def parse_date_str(self, date_text: str) -> str:
        """Converts strings like '2026 Dec 04' or '04-Dec-2026' into '2026-12-04'."""
        text = date_text.strip()
        m = re.match(r'(\d{4})\s+([A-Za-z]{3})\s+(\d{1,2})', text)
        if m:
            year, mon, day = m.group(1), m.group(2).lower(), m.group(3).zfill(2)
            mon_num = MONTH_MAP.get(mon, "01")
            return f"{year}-{mon_num}-{day}"
        
        m2 = re.match(r'(\d{1,2})-([A-Za-z]{3})-(\d{4})', text)
        if m2:
            day, mon, year = m2.group(1).zfill(2), m2.group(2).lower(), m2.group(3)
            mon_num = MONTH_MAP.get(mon, "01")
            return f"{year}-{mon_num}-{day}"

        return text

    def fetch_cruise_details(self, row_id: str, search_url: str) -> Dict[str, Any]:
        """Fetches detailed port-by-port timeline and exact arrival date via AJAX endpoint."""
        endpoint = f"https://www.cruisemapper.com/ships/cruise.json?id={row_id}"
        try:
            raw_json = self._fetch_html(endpoint, referer=search_url, is_ajax=True)
            data = json.loads(raw_json)
            html = data.get("result", "")
            if not html:
                return {}

            soup = BeautifulSoup(html, "html.parser")
            itinerary = []
            arrival_date_str = None
            theme = None

            theme_elem = soup.find("strong", text=re.compile(r"Cruise Theme:", re.I))
            if theme_elem and theme_elem.parent:
                theme = theme_elem.parent.get_text(strip=True).replace("Cruise Theme:", "").strip()

            table = soup.find("table", class_="cruiseExpand")
            if table:
                rows = table.find("tbody").find_all("tr")
                for r in rows:
                    date_td = r.find("td", class_="date")
                    text_td = r.find("td", class_="text")
                    if date_td and text_td:
                        date_val = date_td.get_text(strip=True)
                        port_link = text_td.find("a")
                        port_name = port_link.get_text(strip=True) if port_link else text_td.get_text(strip=True)
                        is_departing = "Departing" in text_td.get_text()
                        is_arriving = "Arriving" in text_td.get_text()
                        
                        itinerary.append({
                            "date_time": date_val,
                            "port": port_name,
                            "is_departing": is_departing,
                            "is_arriving": is_arriving
                        })
                        if is_arriving:
                            arrival_date_str = date_val

            return {
                "theme": theme,
                "itinerary": itinerary,
                "arrival_date_raw": arrival_date_str
            }
        except Exception as e:
            print(f"[CruiseScraper] Error fetching cruise details for {row_id}: {e}")
            return {}

    def _parse_cruise_table(self, html: str, referer_url: str, max_price_per_day: Optional[float] = None) -> List[Dict[str, Any]]:
        """Common parser for CruiseMapper cruise tables."""
        results = []
        soup = BeautifulSoup(html, "html.parser")
        table = soup.find("table", class_="shipTableCruise")
        if not table:
            return results

        tbody = table.find("tbody")
        if not tbody:
            return results

        rows = tbody.find_all("tr", attrs={"data-row": True})
        for r in rows:
            row_id = r.get("data-row")
            date_td = r.find("td", class_="cruiseDatetime")
            title_td = r.find("td", class_="cruiseTitle")
            price_td = r.find("td", class_="cruisePrice")
            ship_link = r.find("a", href=re.compile(r"/ships/"))
            line_img = r.find("img", class_="lineIconSmall")

            if not (date_td and title_td and price_td):
                continue

            raw_price = price_td.get_text(strip=True)
            if not raw_price or not raw_price.startswith("$"):
                continue

            lead_price = float(raw_price.replace("$", "").replace(",", ""))
            title_text = " ".join(title_td.get_text().split())
            
            nights_m = re.search(r'(\d+)\s*nights?', title_text, re.I)
            duration_nights = int(nights_m.group(1)) if nights_m else 0
            if duration_nights == 0:
                continue

            price_per_day = round(lead_price / duration_nights, 2)
            if max_price_per_day and price_per_day > max_price_per_day:
                continue

            departure_date = self.parse_date_str(date_td.get_text())
            ship_name = ship_link.get_text(strip=True) if ship_link else "Unknown Ship"
            ship_url = ship_link["href"] if ship_link else None
            
            cruise_line = "Unknown Line"
            if line_img and line_img.get("title"):
                cruise_line = line_img["title"].replace(" Cruises cruise line", "").replace(" Cruises", "").strip()

            ports_m = re.search(r'from\s+([A-Za-z\s\-\.\']+?)\s+to\s+([A-Za-z\s\-\.\']+)', title_text, re.I)
            if ports_m:
                embark_port = ports_m.group(1).strip()
                disembark_port = ports_m.group(2).strip()
            else:
                # Handle round-trip format: "round-trip from Sydney, Australia"
                rt_m = re.search(r'(?:round[- ]?trip|roundtrip)\s+from\s+(.+)', title_text, re.I)
                if rt_m:
                    port_raw = rt_m.group(1).strip()
                    # Strip country suffix after comma (e.g. "Sydney, Australia" -> "Sydney")
                    embark_port = port_raw.split(",")[0].strip()
                    disembark_port = embark_port
                else:
                    embark_port = "Unknown Port"
                    disembark_port = "Unknown Port"

            is_repositioning = "one-way" in title_text.lower() or embark_port != disembark_port

            try:
                dep_dt = datetime.strptime(departure_date, "%Y-%m-%d")
                arr_dt = dep_dt + timedelta(days=duration_nights)
                arrival_date = arr_dt.strftime("%Y-%m-%d")
            except Exception:
                arrival_date = None

            embark_airport = port_mapper.get_primary_airport(embark_port)
            disembark_airport = port_mapper.get_primary_airport(disembark_port)

            time.sleep(settings.REQUEST_DELAY_SECONDS)
            details = self.fetch_cruise_details(row_id, referer_url)

            # Use CruiseMapper direct cruise link (accurate — this is our data source)
            booking_url = f"https://www.cruisemapper.com/?cruiseId={row_id}"

            deal_data = {
                "external_id": str(row_id),
                "cruise_line": cruise_line,
                "ship_name": ship_name,
                "ship_url": ship_url,
                "title": title_text,
                "embark_port": embark_port,
                "embark_airport_code": embark_airport,
                "disembark_port": disembark_port,
                "disembark_airport_code": disembark_airport,
                "departure_date": departure_date,
                "arrival_date": arrival_date,
                "duration_nights": duration_nights,
                "currency": "USD",
                "lead_price_usd": lead_price,
                "price_per_day_usd": price_per_day,
                "is_repositioning": is_repositioning,
                "cruise_theme": details.get("theme"),
                "itinerary_ports": details.get("itinerary", []),
                "booking_url": booking_url,
                "affiliate_url": booking_url,
                "source": "cruisemapper"
            }
            results.append(deal_data)

        return results

    def scrape_repositioning_deals(
        self,
        departure_from: str = "01-Dec-2026",
        max_pages: int = 2,
        max_price_per_day: Optional[float] = 120.0
    ) -> List[Dict[str, Any]]:
        """Scrapes repositioning cruises matching parameters."""
        results = []
        base_search_url = "https://www.cruisemapper.com/repositioning/search"

        for page in range(1, max_pages + 1):
            url = f"{base_search_url}?departureFrom={departure_from}&type=-1"
            if page > 1:
                url += f"&page={page}"

            print(f"[CruiseScraper] Fetching {url}...")
            try:
                html = self._fetch_html(url)
                page_results = self._parse_cruise_table(html, url, max_price_per_day)
                results.extend(page_results)
            except Exception as e:
                print(f"[CruiseScraper] Failed to fetch repositioning page {page}: {e}")
                break

            time.sleep(settings.REQUEST_DELAY_SECONDS)

        return results

    def scrape_short_deals(
        self,
        departure_from: Optional[str] = None,
        max_pages: int = 1,
        max_price_per_day: Optional[float] = 130.0
    ) -> List[Dict[str, Any]]:
        """Scrapes short getaway cruises (1-7 nights) via /cruise-search."""
        results = []
        base_url = "https://www.cruisemapper.com/cruise-search"

        for page in range(1, max_pages + 1):
            # duration_to param doesn't work; use the form's duration param
            url = f"{base_url}?duration=7&price=5000&finder=cruise"
            if departure_from:
                url += f"&departureFrom={departure_from}"
            if page > 1:
                url += f"&page={page}"

            print(f"[CruiseScraper] Fetching short cruises from {url}...")
            try:
                html = self._fetch_html(url)
                page_results = self._parse_cruise_table(html, url, max_price_per_day)
                results.extend(page_results)
            except Exception as e:
                print(f"[CruiseScraper] Failed to fetch short cruises page {page}: {e}")
                break

            time.sleep(settings.REQUEST_DELAY_SECONDS)

        return results

    def scrape_port_departures(
        self,
        port_name: str,
        max_pages: int = 2,
        max_price_per_day: Optional[float] = 180.0
    ) -> List[Dict[str, Any]]:
        """Scrapes cruises departing from a specific port (e.g. 'Sydney', 'Brisbane')."""
        results = []
        base_url = "https://www.cruisemapper.com/cruise-search"

        for page in range(1, max_pages + 1):
            url = f"{base_url}?portDeparture={port_name}&price=10000&finder=cruise"
            if page > 1:
                url += f"&page={page}"

            print(f"[CruiseScraper] Fetching {port_name} departures from {url}...")
            try:
                html = self._fetch_html(url)
                page_results = self._parse_cruise_table(html, url, max_price_per_day)
                results.extend(page_results)
            except Exception as e:
                print(f"[CruiseScraper] Failed to fetch {port_name} departures page {page}: {e}")
                break

            time.sleep(settings.REQUEST_DELAY_SECONDS)

        return results

    def scrape_all_sources(self, db: Session) -> Dict[str, int]:
        """Runs scrapers across all categories and upserts into DB."""
        repo_deals = self.scrape_repositioning_deals(max_price_per_day=180.0)
        short_deals = self.scrape_short_deals(max_price_per_day=180.0)

        # Scrape popular departure ports (especially Australasia for NZ users)
        port_deals = []
        priority_ports = ["Sydney", "Brisbane", "Auckland", "Melbourne", "Singapore"]
        seen_ids = set(d["external_id"] for d in repo_deals + short_deals)
        for port in priority_ports:
            try:
                port_results = self.scrape_port_departures(port, max_pages=1, max_price_per_day=200.0)
                # Deduplicate against already-scraped deals
                for d in port_results:
                    if d["external_id"] not in seen_ids:
                        seen_ids.add(d["external_id"])
                        port_deals.append(d)
            except Exception as e:
                print(f"[CruiseScraper] Error scraping {port}: {e}")

        total_scraped = len(repo_deals) + len(short_deals) + len(port_deals)
        all_deals = repo_deals + short_deals + port_deals

        saved = self.save_deals_to_db(all_deals, db)
        return {
            "total_scraped": total_scraped,
            "repositioning_deals": len(repo_deals),
            "short_deals": len(short_deals),
            "port_deals": len(port_deals),
            "saved_or_updated": saved
        }

    def save_deals_to_db(self, deals: List[Dict[str, Any]], db: Session) -> int:
        """Upserts scraped deals into the database."""
        saved_count = 0
        for d in deals:
            existing = db.query(CruiseDeal).filter_by(external_id=d["external_id"]).first()
            if existing:
                for k, v in d.items():
                    setattr(existing, k, v)
                existing.updated_at = datetime.utcnow()
            else:
                new_deal = CruiseDeal(**d)
                db.add(new_deal)
            saved_count += 1
        db.commit()
        return saved_count

cruise_scraper = CruiseScraper()
