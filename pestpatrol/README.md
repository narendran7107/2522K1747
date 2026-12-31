# PestPatrol

**PestPatrol** is a full-stack home management web application for **identifying, treating, and preventing household pests**, built with React, TypeScript, Tailwind CSS, Express, and SQLite (`node:sqlite`).

## Key Features

- **Home Protection Overview** — Live protection score (0–100), open sightings KPI, treatment spend, prevention completion status, 6-month trend area chart, category breakdown chart, room hotspot bars, and one-click task completion.
- **Interactive Pest Identifier** — Weighted trait-matching engine scored against the SQLite pest encyclopedia (body shape, size, color, wings, activity time, location, and physical signs like sawdust, droppings, mud tubes, webbing, or bites). Returns ranked matches with confidence percentages and one-click actions to log a sighting or plan a treatment.
- **Household Pest Guide (Encyclopedia)** — Searchable, filterable reference library of 16 household pests plus full support for creating and deleting custom regional entries.
- **Sightings Log with Photo Evidence** — Full CRUD, real local image uploads (`/uploads`), inline status workflow (`Open` → `Investigating` → `Treating` → `Resolved`), multi-field filtering, and CSV export.
- **Treatment Plans & Safety Alerts** — Tracks eco/natural, trap, bait, spray, exclusion, and professional treatments with cost tracking, follow-up dates, 1–5 star effectiveness ratings, and automatic **pet-safe / child-safe warning banners** driven by your household profile.
- **Prevention Plan & Recurring Checklists** — Scheduled tasks by room, category, season, and frequency (`Weekly` through `Annual` or `One-Time`). Completing a recurring task logs history in `prevention_logs` and automatically advances the next due date.
- **Rooms & Zones Manager** — Floor-by-floor home zones with live risk scores computed from open sightings and overdue checks.
- **Settings & SQLite Backups** — Manage home profile and pet/child safety toggles, export full JSON backups or sightings CSV, and reset/reseed demo data cleanly.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router 7, Recharts, Lucide Icons
- **Backend:** Node.js, Express 4, TypeScript (`tsx` in dev), Zod validation, Multer photo uploads
- **Database:** Built-in SQLite via `node:sqlite` (`DatabaseSync`, WAL mode, foreign keys)

## Project Structure

```text
pestpatrol/
├── server/src/
│   ├── app.ts              # Express app factory
│   ├── index.ts            # Server entry point
│   ├── config.ts           # Port, DB path, upload dir
│   ├── api.test.ts         # Automated API & SQLite integration tests
│   ├── db/                 # connection.ts, schema.ts, seed.ts, seedCli.ts
│   ├── middleware/         # errorHandler.ts, upload.ts
│   ├── modules/            # dashboard, pests, rooms, sightings, treatments, prevention, settings
│   └── utils/              # shared helpers
├── shared/
│   └── types.ts            # Shared TypeScript interfaces
├── src/
│   ├── components/         # Layout + reusable UI primitives
│   ├── hooks/              # useToast, useSettings
│   ├── lib/                # Typed API client & formatters
│   └── pages/              # Dashboard, Identify, Encyclopedia, Sightings, Treatments, Prevention, Rooms, Settings
└── data/                   # SQLite database file & uploaded photos (gitignored)
```

## Getting Started

```bash
cd pestpatrol
npm install
npm run dev
```

- Frontend (Vite): `http://localhost:5173`
- Backend API: `http://localhost:3001/api/health`

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run Express API and Vite dev server concurrently |
| `npm run build` | Build React client (`dist/`) and TypeScript server (`dist-server/`) |
| `npm start` | Run production server (serves API + built client on port 3001) |
| `npm run seed` | Ensure SQLite schema exists and seed sample data (use `-- --force` to reset) |
| `npm run typecheck` | Type-check both client and server TypeScript projects |
| `npm test` | Run backend integration tests against an in-memory SQLite database |

## Environment Variables

Copy `.env.example` to `.env` if you want custom paths or ports:

- `PORT` (default `3001`)
- `DB_PATH` (default `./data/pestpatrol.db`)
- `UPLOAD_DIR` (default `./data/uploads`)
