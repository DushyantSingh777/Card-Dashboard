# Card Ingestion Dashboard

A full-stack dashboard to monitor and visualize SD card copy/paste operations. It tracks per-card speed, success/failure status, and provides visual analytics via pie charts and daily trend graphs.

## Architecture

```
card-dashboard/
├── backend/          Express API (port 4000)
│   ├── data/sessions/   JSON files — one per ingestion session
│   ├── routes/sessions.js   API route handlers
│   └── server.js            Entry point
├── frontend/         React + Vite (port 3000)
│   ├── src/
│   │   ├── api/sessions.js          API client
│   │   ├── components/
│   │   │   ├── CardPieChart.jsx      Pie chart (good/slow/empty)
│   │   │   └── DayGraph.jsx          Bar + line daily graph
│   │   ├── App.jsx                   Main dashboard layout
│   │   └── App.css                   Styles
│   └── vite.config.js               Dev server + API proxy
└── README.md
```

## How It Works

1. **Data Storage** — Each ingestion session is stored as a JSON file in `backend/data/sessions/`. The backend reads these files on every API call (no database needed).

2. **Card Classification** — Cards are classified by speed:
   - **Good** — speed ≥ 50 Mbps
   - **Slow** — speed < 50 Mbps
   - **Empty** — speed is 0, null, or card status missing/failed

3. **Pie Chart** — Shows the distribution of Good / Slow / Empty cards for the selected time range.

4. **Daily Graph** — A combined bar + line chart showing total card count (bars) and average speed in Mbps (line) per day.

5. **Filters** — The dashboard supports:
   - Last N days (2, 3, 5, 7)
   - All data
   - Single date via date picker

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sessions` | List all sessions |
| GET | `/api/sessions/:id` | Get a single session by ID |
| GET | `/api/dashboard/pie` | Pie chart data (slow/good/empty counts) |
| GET | `/api/dashboard/daily` | Daily graph data (avgSpeed, totalCards, sessionCount) |

**Query parameters for `/api/dashboard/pie` and `/api/dashboard/daily`:**

| Param | Example | Description |
|-------|---------|-------------|
| `days` | `3`, `7`, `all` | Filter to last N days, or all data |
| `date` | `2026-04-09` | Filter to a single date |

## Prerequisites

- **Node.js** v18 or later
- **npm**

## Running the Project

### 1. Backend

```bash
cd backend
npm install
npm start
```

The API server starts on **http://localhost:4000**.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The dev server starts on **http://localhost:3000**.  
API calls to `/api/*` are automatically proxied to the backend on port 4000.

### 3. Open the Dashboard

Open **http://localhost:3000** in your browser.

## Adding New Session Data

Drop a JSON file into `backend/data/sessions/` following this structure:

```json
{
  "session_id": "SESSION_20260409_084227_SSD03",
  "card_count": 2,
  "card_operator_name": "Yash",
  "company_name": "Test-03",
  "cycle_number": 1,
  "date_of_copy_paste": "2026-04-09",
  "operator_name": "Hajare",
  "ssd_id": "SSD-03",
  "wall_time_display": "1m 50s",
  "wall_time_seconds": 110.26,
  "written_at_utc": "2026-04-09T08:42:27.814926+00:00",
  "per_card_duration_seconds": { "CARD_001": 110.26, "CARD_002": 77.23 },
  "per_card_speed_mbps": { "CARD_001": 77.17, "CARD_002": 71.25 },
  "per_card_status": { "CARD_001": "success", "CARD_002": "success" },
  "per_card_note": { "CARD_001": "Success", "CARD_002": "Success" }
}
```

The API picks up new files automatically — no restart needed.
