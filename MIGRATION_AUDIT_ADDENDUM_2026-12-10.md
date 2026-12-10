# Verified migration audit addendum — 10 December 2026

This addendum records a read-only source/configuration inspection in the all-project migration audit. It takes precedence over conflicting, unverified claims in an existing handover. No builds, dependency installs, server starts, network scraper calls, production checks, Git initialization, commits or pushes were performed by this sub-audit. Existing handovers appeared concurrently and were not authored or overwritten by this sub-audit. Runtime state and Git refs may have changed during that concurrent work; use the workspace master audit for baseline/current comparisons.

Old host baseline reported by the root audit: macOS 15.6 arm64, Git 2.39.5, Node 24.14.1, npm 11.11.0, Python 3.12.6. Preserve source and package-lock.json; use `npm ci` on the new machine. Recreate virtual environments rather than copying their executable paths. Secret values are intentionally omitted. No approval to publish secrets or deploy is implied by this document.

## Purpose, implementation and decisions

Pakiki Cruise Flight Planner combines cruises with outward/homeward flights, calculating total and daily cost from a chosen home airport. FastAPI/SQLAlchemy backend stores cruise/flight models; scraper parses CruiseMapper, port mapper links airports, flight service tries Kiwi then benchmark/synthetic estimates, matcher handles repositioning and same-port trips. Next UI has filters, cards, Leaflet itinerary map, embed modal and affiliate links. Important datasets are backend/data/ports_airports.json and benchmark_flights.json.

Next build intentionally uses `next build --webpack`, standalone output, and broadly allows framing for WordPress embedding. Skipping flights when home matches a cruise port and one-way repositioning matching are deliberate. Source contains sample packages and estimates; populated results do not prove bookable/live inventory.

## Verified versions and installation

Frontend lock: Next 16.4.6, React 19.3.0, TypeScript 5.9.3; Tailwind 4, Leaflet/react-leaflet, d3-geo/react-simple-maps, Lucide. Next requires Node >=20.9.0. Existing venv uses Python 3.12.6. Backend requirements use >= lower bounds, not a reproducible lock.

Observed installed backend versions (metadata only): FastAPI 0.163.1, Uvicorn 0.54.0, SQLAlchemy 2.1.9, Pydantic 2.14.3, APScheduler 3.11.3, BeautifulSoup 4.15.0, Requests 2.34.2, HTTPX 0.28.1, python-dotenv 1.2.4. These differ from minimum requirements and do not establish a new-install result.

From repository root: `python3.12 -m venv venv`, activate `source venv/bin/activate`, `python -m pip install -r backend/requirements.txt`, then `uvicorn backend.app.main:app --host 127.0.0.1 --port 8000`. In frontend: `npm ci`, `npm run dev`. Securely preserve existing frontend/.env.local; use NEXT_PUBLIC_API_URL=http://localhost:8000 for a deliberately local configuration without overwriting a retained file. Frontend checks are npm run lint/build; npm start serves a successful build. Read frontend/AGENTS.md before code changes. No server/build was run by this sub-audit.

## Environment, data and manual intervention

Backend variable names: DATABASE_URL, KIWI_API_KEY, KIWI_AFFILIATE_ID, CRUISEDIRECT_AFFILIATE_ID; frontend NEXT_PUBLIC_API_URL. Render manifest additionally declares SCRAPE_INTERVAL_HOURS and uses provider PORT. backend/.env.example is tracked. frontend/.env.local exists and is ignored. No secret values were printed.

**Root cruise_flights.db exists (192,512 bytes) and is tracked by Git.** Current runtime bytes must still be compared with the approved commit/remote. Default database URL is sqlite:///./cruise_flights.db: start from the repository root to avoid silently using a new DB elsewhere. Back up consistently with writers stopped, or use SQLite online backup on the existing DB; include journal/WAL/SHM sidecars if present. Do not open with a create-if-missing backup command at a guessed path. Production DATABASE_URL may reference separate cloud data; its durability/backup was not inspected.

Ignored: venv, frontend/node_modules, .next, out, local frontend env, Python caches, DB journals and IDE files. Root .gitignore does not comprehensively exclude arbitrary root/backend .env, so review any new env file before staging. Preserve provider credentials and account access securely; rebuild dependencies.

## Deployment configuration and limitations

render.yaml: Oregon free web service pakiki-cruise-api; build pip install -r backend/requirements.txt; start uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT. frontend/vercel.json sets API https://pakiki-cruise-api.onrender.com and frame headers. These are intended settings, not verified production health/ownership. Retain Render, Vercel, DNS and Kiwi/CruiseDirect affiliate access. ArcGIS tiles and CruiseMapper HTML are external dependencies.

Code hard-codes a 24-hour scheduler and does not read declared SCRAPE_INTERVAL_HOURS. It starts the timer without an immediate scrape. POST /api/admin/scrape has no visible auth; CORS/framing are broad. Frontend falls back to sample data on **empty successful responses as well as failures**, then does not apply all requested filters. Estimates/sample dates can be stale. SQLite on ephemeral hosting is not persistent without a real storage plan; external DB drivers may also be required. No backend test suite was found.

Priority: (1) consistent DB/config backup and retained accounts, (2) explicit live/estimate/demo modes and empty-search behavior, (3) verify persistent hosting DB and protect scrape administration, (4) deterministic scraper/matcher fixtures and Python lock. **Exact next task:** preserve successful empty search results, show API failure/demo mode explicitly, and label estimate/sample provenance in the results UI, testing failed/empty/filtered fixture responses. No production calls or deploys occurred. Detailed prior cruise chat was not supplied to this sub-audit.
