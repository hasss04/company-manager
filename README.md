# Company Manager

A full-stack company directory — Next.js 14 (App Router) + TypeScript + PostgreSQL (Neon) unified architecture.

🌐 **Live Demo:** [https://company-manager-h.netlify.app/](https://company-manager-h.netlify.app/)

## Features

- Full CRUD management of companies (create, list, search, delete)
- Real-time debounced search by company name
- Multi-criteria client-side sorting (Newest first, Oldest first, Headcount high-to-low/low-to-high, Name A–Z)
- Dynamic client-side industry filtering (derived automatically from existing data)
- Employee range filtering (`1–50`, `51–500`, `501–5000`, `5000+`)
- Client-side pagination (5 per page) with total count badges and continuous `#` row indexing
- Loading states, inline URL/number validation, and resilient error handling throughout
- Serverless Next.js App Router API handlers with raw parameterized SQL via `pg` (no heavy ORM)

## Project Structure

```
company-manager/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/
│   │   │   │   └── companies/
│   │   │   │       ├── [id]/
│   │   │   │       │   └── route.ts       # DELETE /api/companies/:id
│   │   │   │       └── route.ts           # GET & POST /api/companies
│   │   │   ├── globals.css                # Custom styling & components
│   │   │   ├── layout.tsx                 # Root application shell
│   │   │   └── page.tsx                   # Main dashboard (Filters, Sorting, State)
│   │   ├── components/
│   │   │   ├── CompanyForm.tsx            # Validated company input form
│   │   │   └── CompanyTable.tsx           # Paginated table with row numbers & actions
│   │   ├── lib/
│   │   │   ├── api.ts                     # Type-safe API client
│   │   │   └── db.ts                      # PostgreSQL connection pool (pg)
│   │   └── types/
│   │       └── company.ts                 # Shared TypeScript interfaces
│   ├── package.json
│   └── tsconfig.json
├── netlify.toml                           # Netlify deployment configuration
└── README.md
```

## Setup Instructions

### 1. Database

Create a Postgres database (locally, in Docker, or on a hosted platform like Neon):

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name VARCHAR(255) NOT NULL,
  website VARCHAR(500),
  industry VARCHAR(100),
  employee_count INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 2. Application Setup

```bash
cd frontend
cp .env.example .env.local      # Configure your DATABASE_URL
npm install
npm run dev                     # http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) to view the application locally.

## Environment Variables

**frontend/.env.local / Netlify Configuration**
| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | Postgres SSL connection string | `postgresql://user:pass@ep-host.neon.tech/company_manager?sslmode=require` |

## API

All endpoints run as unified Next.js serverless route handlers:

| Method | Route | Description |
|---|---|---|
| GET | `/api/companies` | List all companies |
| GET | `/api/companies?search=name` | Search companies by name (case-insensitive, partial match) |
| POST | `/api/companies` | Create a company |
| DELETE | `/api/companies/:id` | Delete a company |

Industry filtering, team size range filtering, sorting, and pagination are handled client-side against the result set returned by `GET /api/companies`.

## Assumptions Made

- **Search is a query param on the list endpoint** (`GET /api/companies?search=...`) rather than a separate route — same resource, optional filter.
- **Serverless Full-Stack Deployment** — Backend routes live inside Next.js Route Handlers (`src/app/api/...`), enabling single-repo hosting on Netlify without cross-origin (CORS) overhead.
- **No auth** — out of scope for this assignment; not requested in the spec.
- **No ORM** — raw parameterized SQL via `pg` instead of Prisma/TypeORM. Transparent, secure against SQL injections, and zero extra build overhead.
- **Industry filtering, employee range filtering, and pagination are client-side**, computed from the full company list already fetched.
- **`website` and `industry` are optional**; `employeeCount` accepts `null`/empty. Only `companyName` is required.
- **IDs are UUIDs** (`gen_random_uuid()`) rather than auto-incrementing integers.
- **Delete is hard delete**, not soft delete.

## Known Limitations

- **Pagination, range filtering, and industry filtering are client-side**, applied after fetching the dataset. Fine at current scale; would need to move server-side (`LIMIT`/`OFFSET` plus query parameters) for massive datasets.
- No authentication/authorization — anyone with access to the site can read/write/delete records.
- No automated unit/E2E test suite included.
- Search only matches company name (per spec), not industry or website.
- Table scrolls horizontally on narrow viewports rather than reflowing into cards.

## Future Improvements

- Move pagination and multi-filter criteria server-side as the database grows.
- Add Vitest / Playwright tests for full CRUD flows and edge-case validation.
- Add edit/update company record modal (spec only requested create/list/search/delete).
- Add optimistic UI updates for create/delete instead of full background refetches.
- Add CSV export/import support for bulk organization management.