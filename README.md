# Company Manager

A full-stack company directory — Express + TypeScript + PostgreSQL backend, Next.js
(App Router) + TypeScript frontend.

## Features

- Full CRUD management of companies (create, list, search, delete)
- Real-time debounced search by company name
- Client-side industry filtering (dropdown, derived from existing data)
- Client-side pagination (5 per page)
- Loading states, inline validation, and error handling throughout
- Strict TypeScript on both frontend and backend, no ORM — raw parameterized SQL via `pg`

## Project Structure

```
company-manager/
├── backend/     Express API (companies CRUD)
└── frontend/    Next.js UI
```

## Setup Instructions

### 1. Database

Create a Postgres database (locally, in Docker, or a hosted instance like Neon/Supabase):

```bash
createdb company_manager
```

### 2. Backend

```bash
cd backend
cp .env.example .env      # then edit DATABASE_URL
npm install
npm run migrate           # creates the companies table
npm run dev                # http://localhost:4000
```

### 3. Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev                # http://localhost:3000
```

Open http://localhost:3000 — the app talks to the backend at the URL in `NEXT_PUBLIC_API_URL`.

## Environment Variables

**backend/.env**
| Variable | Description | Example |
|---|---|---|
| `PORT` | Port the API listens on | `4000` |
| `DATABASE_URL` | Postgres connection string | `postgresql://user:pass@host:5432/company_manager` |
| `FRONTEND_ORIGIN` | Allowed CORS origin | `http://localhost:3000` |

**frontend/.env.local**
| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API | `http://localhost:4000` |

## API

| Method | Route | Description |
|---|---|---|
| GET | `/companies` | List all companies |
| GET | `/companies?search=name` | Search companies by name (case-insensitive, partial match) |
| POST | `/companies` | Create a company |
| DELETE | `/companies/:id` | Delete a company |

Industry filtering and pagination are handled client-side against the full result set
returned by `GET /companies` — see Known Limitations.

## Assumptions Made

- **Search is a query param on the list endpoint** (`GET /companies?search=...`) rather than
  a separate route — same resource, optional filter.
- **No auth** — out of scope for this assignment; not requested in the spec.
- **No ORM** — raw parameterized SQL via `pg` instead of Prisma/TypeORM. Transparent and easy
  to audit for SQL-injection safety at this schema size; would reach for Prisma on a larger one.
- **Industry filter and pagination are client-side**, computed from the full company list
  already fetched for search. Reasonable at this scale; documented as a limitation below.
- **`website` and `industry` are optional**; `employeeCount` accepts `null`/empty. Only
  `companyName` is required.
- **IDs are UUIDs** (`gen_random_uuid()`) rather than auto-incrementing integers.
- **Delete is hard delete**, not soft delete.

## Known Limitations

- **Pagination and industry filtering are client-side**, applied after fetching the full
  company list. Fine at small scale; would need to move both server-side (`LIMIT`/`OFFSET`
  plus a `?industry=` query param) before this could handle a large dataset efficiently.
- No authentication/authorization — anyone with the API URL can read/write.
- No automated tests included (see Future Improvements).
- Search only matches company name (per spec), not industry or website.
- Table scrolls horizontally on narrow screens rather than reflowing into cards.

## Future Improvements

- Move pagination and industry filtering server-side as the dataset grows.
- Add Vitest (frontend) and Jest/Supertest (backend) tests for CRUD flows and validation.
- Add sorting (by name, headcount, date added).
- Add a Dockerfile + docker-compose for one-command local setup (app + Postgres).
- Add a GitHub Actions workflow (lint, typecheck, build) on push/PR.
- Add optimistic UI updates for create/delete instead of full refetch after create.
- Add edit/update support (spec only asked for create/list/search/delete).