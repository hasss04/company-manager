import { pool } from "./pool";

const SCHEMA_SQL = `
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name VARCHAR(255) NOT NULL,
  website VARCHAR(500),
  industry VARCHAR(255),
  employee_count INTEGER CHECK (employee_count IS NULL OR employee_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_companies_name_trgm ON companies (lower(company_name));
`;

async function migrate() {
  try {
    await pool.query(SCHEMA_SQL);
    console.log("Migration complete: companies table is ready.");
  } catch (err) {
    console.error("Migration failed:", err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

migrate();
