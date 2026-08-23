# AI Tool Usage

## Tools Used
- **Claude (Anthropic)** — used for initial project scaffolding and an early design pass,
  in chat with file-creation and command-execution tools.

## Where and Why

### Initial scaffold (AI-assisted)
Used Claude to scaffold the full project: the Express/TypeScript backend and the
Next.js/TypeScript frontend, so I could spend my own time on correctness and edge cases
(validation, error handling, SQL safety) instead of retyping standard CRUD wiring.

- **Backend**: Express app setup, route structure, `pg` connection pooling, migration script.
- **Validation**: `zod` schema on the create-company endpoint — required `companyName`, URL
  check on `website`, non-negative integer check on `employeeCount`.
- **Frontend**: Next.js App Router page, form component, table component, and a typed `fetch`
  wrapper (`lib/api.ts`) for the backend.
- **First-pass styling**: An initial CSS system and layout draft.

### UI redesign (done by me)
The final visual design — the current CSS system, layout, page footer, industry filter, and
pagination UI — was built by me directly, past that initial AI-assisted draft. I used the
first pass as a functional starting point and then implemented the pagination logic
(`ITEMS_PER_PAGE`, `paginatedCompanies`/`filteredCompanies` via `useMemo`, page-reset effect,
pagination controls), the industry-filter dropdown, and the current styling myself.

I also diagnosed and fixed a `TS2882` TypeScript error ("cannot find module for side-effect
import of './globals.css'") myself — caused by a missing `next-env.d.ts` — by adding an
explicit `src/types/declarations.d.ts` module declaration for `*.css`.

## Example Prompts (initial scaffold only)

- "Build a small full-stack app for managing a list of companies: Express + TypeScript +
  PostgreSQL backend with create/list/search/delete endpoints, and a Next.js + TypeScript
  frontend with a table, create form, search, delete, loading states, and error handling."
- "Add zod validation to the create-company endpoint — companyName required, website must be
  a valid URL if present, employeeCount must be a non-negative integer if present."

## What I Kept (from the AI-assisted scaffold)

- The overall project structure (backend/frontend split, routes/db/types folders).
- The backend validation logic (zod schema) and the matching client-side checks on the form
  — correct on first pass.
- The API client wrapper pattern (`fetchCompanies`/`createCompany`/`deleteCompany` with a
  shared `ApiError` class).
- The debounced search implementation.

## What I Modified, Extended, or Rejected

- **Rejected NestJS in favor of plain Express.** The assignment lists NestJS as "preferred,
  Express acceptable." For this scope (3 endpoints, one table), NestJS's module/DI/decorator
  overhead adds boilerplate without adding real value, so I chose Express deliberately.
- **Rejected an ORM (Prisma).** For a single table with three simple queries, raw
  parameterized SQL via `pg` is more transparent and easier to audit for SQL-injection safety
  than trusting a generated client.
- **Adjusted the search endpoint** to a query param on the list endpoint
  (`GET /companies?search=...`) rather than a separate route, since both hit the same
  underlying query.
- **Built pagination and the industry filter myself**, client-side rather than server-side.
  Considered `?industry=` and `LIMIT`/`OFFSET` on the API instead, but at this dataset size
  the simpler client-side approach was easier for me to implement and verify correct, and
  matches the assignment's scope ("you are not expected to complete all bonus items").
  Documented as a known limitation in the README rather than leaving it unstated.
- **Rebuilt the visual design and layout myself**, past the initial AI-assisted draft —
  current CSS system, page footer with GitHub/portfolio links, table and pagination styling.
- **Verified both `tsconfig.json` files compile under `strict: true`** (`npx tsc --noEmit`,
  zero errors) after my changes, not just after the initial scaffold.
- **Manually reviewed every file** for correctness — UUID validation on the delete route,
  parameterized queries with no string concatenation, consistent error response shapes, and
  that my pagination/filter logic doesn't silently break search.