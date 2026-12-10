# Project Handover: Cruise & Flight Deal Finder (`travel.pakiki.net`)

**Repository:** `https://github.com/cdawg-dev/cruise-flight-finder.git`  
**Branch:** `main`  
**Last Verified Commit:** `848b57f` (Add OpenGraph and Twitter SEO metadata)  

---

## 1. Project Purpose & Objectives
A travel planning web application hosted for **Pakiki Travel (`travel.pakiki.net`)** that finds discounted repositioning and short-break cruises, pairs them with outbound and return flights from the user's home airport, and calculates the **true all-in trip cost per person and per day**.

**Key Objectives:**
- Surface cheap cruise deals (especially Australasia/Asia-Pacific departures for NZ/AU travelers, including Queenstown `ZQN`).
- Pair each cruise with realistic outbound/return flight estimates (or live Kiwi Tequila API fares when configured).
- Provide an interactive route map and hierarchical airport/port filters.
- Embed cleanly inside a WordPress Custom HTML iframe on `travel.pakiki.net`.
- Monetize via **Kiwi.com** affiliate links (`affilid=pakiki_travel`), **CruiseDirect** affiliate support, and **AdSense** banner slots.

---

## 2. Current Architecture & Technology Stack

### Backend (`/backend`)
- **Framework:** Python 3.12 + FastAPI + Uvicorn
- **Database:** SQLite (`cruise_flights.db` at repo root, managed via SQLAlchemy)
- **Scheduler:** `APScheduler` (24-hour background cron job in `backend/app/main.py` using FastAPI `lifespan`)
- **Scraper:** `BeautifulSoup4` + `urllib.request` (`backend/app/services/cruise_scraper.py`)
- **Flight Pricing:** Kiwi Tequila API (`KIWI_API_KEY`) with region-aware benchmark fallback (`backend/data/benchmark_flights.json`)
- **Port-to-Airport Mapping:** 37-port lookup (`backend/data/ports_airports.json`)

### Frontend (`/frontend`)
- **Framework:** Next.js 16 (App Router, `output: "standalone"`) + React + TypeScript
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Mapping:** Leaflet + `react-leaflet` (`LeafletCruiseMap.tsx` via `next/dynamic` with `ssr: false`) using **Esri World Oceans** tiles (free, no API key)
- **Icons:** `lucide-react`
- **Iframe & SEO:** `frontend/vercel.json` (`X-Frame-Options: ALLOWALL`, `CSP frame-ancestors *`), OpenGraph & Twitter meta tags in `frontend/src/app/layout.tsx`

---

## 3. Features Completed
- **CruiseMapper Scraper (`cruise_scraper.py`):**
  - Scrapes repositioning deals, short deals (`/cruise-search`), and priority port departures (**Sydney, Brisbane, Auckland, Melbourne, Singapore**).
  - Parses both one-way and round-trip port formats, fetches port-by-port itineraries via CruiseMapper's AJAX endpoint (`cruise.json?id=<row_id>`), and links directly to `https://www.cruisemapper.com/?cruiseId=<row_id>`.
  - Seeded `cruise_flights.db` with **37 real scraped deals** (no fabricated mock data).
- **Flight Pairing & `ZQN` Support:**
  - `benchmark_flights.json` and `frontend/src/lib/api.ts` include Queenstown (`ZQN`) routes (e.g., `ZQN↔SYD`, `ZQN↔BNE`, `ZQN↔AKL`, `ZQN↔MIA`).
  - All Kiwi.com deep-links include `affilid=pakiki_travel`.
- **Interactive UI & Filters:**
  - Hierarchical continent → country → city airport selector + search + "Nearest Cruise Port" filter.
  - Expandable port-by-port itinerary drawer with interactive Leaflet cruise route map (`CruiseMap.tsx` / `LeafletCruiseMap.tsx`).
  - `DealCard.tsx` with `View Cruise Details` CTA, `View Flights on Kiwi` CTA, and indicative-fare disclaimer.
- **Deployment & SEO:**
  - `render.yaml` configured for Render backend.
  - `frontend/vercel.json` and `frontend/next.config.ts` configured for Vercel + WordPress iframe embedding.
  - OpenGraph and Twitter metadata added to `frontend/src/app/layout.tsx`.

---

## 4. Features Under Development / Pending Activation
- **Live Flight Pricing:** Currently using benchmark fallback fares because `KIWI_API_KEY` is pending Kiwi.com partner/Tequila approval.
- **WordPress Page Finalization:** Embedding the live Vercel URL into `travel.pakiki.net/cruise-flight-finder/` and configuring Yoast/Rank Math SEO settings.

---

## 5. Important Design Decisions & Rationale
1. **Esri World Oceans Map Tiles over CartoDB:** CartoDB began requiring API keys on direct tile requests; Esri World Oceans (`World_Ocean_Base` + `World_Ocean_Reference`) is 100% free with no API key.
2. **Next.js Webpack Build (`next build --webpack`):** Turbopack panicked in the sandboxed build environment; `package.json` uses `--webpack` explicitly.
3. **CruiseMapper Direct Links (`?cruiseId=<id>`):** Generic CruiseDirect ship search URLs often returned wrong/empty results. Linking directly to CruiseMapper's cruise detail page ensures 100% alignment with the scraped duration and itinerary.
4. **No Scraping of Cloudflare/F5 Protected Sites:** CruiseSheet, CruiseDirect, and Vacations To Go are intentionally avoided due to anti-bot protection.
5. **Tracked SQLite DB (`cruise_flights.db`):** Committed to Git so Render/local clones start with 37 real deals immediately without waiting for a full scrape.

---

## 6. Known Bugs & Limitations
- **SQLite on Render Free Tier:** Render's ephemeral filesystem resets `cruise_flights.db` on redeploy/restart (though it starts with the 37 committed deals and APScheduler refreshes every 24 hours).
- **Benchmark Flight Fares:** Until `KIWI_API_KEY` is added to Render, flight prices are estimates from `benchmark_flights.json`.
- **Sequential Scraper Speed:** `scrape_all_sources` takes ~2–3 minutes because it waits politely between CruiseMapper AJAX detail requests.

---

## 7. Outstanding Tasks (Priority Order)
1. **Verify Live Production Deployment:** Confirm Render (`cruise-flight-api`) `/api/health` is green and Vercel frontend loads deals from Render.
2. **Embed & Configure WordPress (`travel.pakiki.net`):**
   - Paste the live Vercel URL into the Custom HTML iframe block.
   - Add intro text above the iframe and configure Yoast/Rank Math SEO (`cruise and flight deals`).
3. **Activate Live Flight Pricing:** Once Kiwi.com approves affiliate/Tequila access (or if switching to Amadeus/Travelpayouts), add `KIWI_API_KEY` to Render Environment Variables.
4. **Affiliate T&C Check:** Confirm `pakiki_travel` affiliate tracking is active and footer disclosure is visible.

---

## 8. Instructions for Installing & Running on a New Computer

### Prerequisites
- **Python:** 3.12+ (tested on `3.12.6`)
- **Node.js & npm:** Node 24+ / npm 11+ (tested on `v24.14.1` / `11.11.0`)
- **Git**

### Setup Steps
```bash
# 1. Clone the repository
git clone https://github.com/cdawg-dev/cruise-flight-finder.git
cd cruise-flight-finder

# 2. Backend setup
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt

# 3. Frontend setup
cd frontend
npm install

# 4. Create frontend/.env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
cd ..
```

### Running Locally
- **Terminal 1 (Backend):**
  ```bash
  source venv/bin/activate
  uvicorn backend.app.main:app --port 8000
  ```
- **Terminal 2 (Frontend):**
  ```bash
  cd frontend
  npm run dev
  ```
- Open `http://localhost:3000` in your browser.
- **Production Build Check:** `cd frontend && npm run build` (runs `next build --webpack`).

---

## 9. Deployment Instructions
- **Backend (Render):** Connected to `cdawg-dev/cruise-flight-finder` (`main`) via `render.yaml`. Set `KIWI_API_KEY` in Render Environment Variables when available.
- **Frontend (Vercel):** Connected to `cdawg-dev/cruise-flight-finder` (`main`) with **Root Directory** set to `frontend` and `NEXT_PUBLIC_API_URL` set to the Render backend URL. Pushing to `main` triggers automatic redeploys.

---

## 10. Exact Recommended Next Development Task
1. Open `https://travel.pakiki.net/cruise-flight-finder/` in WordPress, confirm the Vercel iframe loads live deals from Render without CORS or mixed-content issues, and verify the **View Cruise Details** and **View Flights on Kiwi** links.
2. Once Kiwi.com replies to the affiliate/Tequila API request, add `KIWI_API_KEY` to Render's Environment Variables (or integrate Amadeus/Travelpayouts if Kiwi declines).

---

## 11. Context for a New AI Coding Agent
- **User Profile:** Based in **Queenstown, New Zealand (`ZQN`)**; prioritizes affordable Australasia departures (Sydney `SYD`, Brisbane `BNE`, Auckland `AKL`).
- **Affiliate ID:** `pakiki_travel` must be preserved in all Kiwi.com deep-links.
- **Build Command:** Always use `npm run build` (`next build --webpack`) in `frontend/`, never Turbopack.
- **No Unapproved Production Changes:** Do not alter Render/Vercel production settings or force-push `main`.
