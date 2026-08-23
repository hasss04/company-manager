export interface Company {
  id: string;
  companyName: string;
  website: string | null;
  industry: string | null;
  employeeCount: number | null;
  createdAt: string;
}

// Raw shape as it comes back from Postgres (snake_case columns)
export interface CompanyRow {
  id: string;
  company_name: string;
  website: string | null;
  industry: string | null;
  employee_count: number | null;
  created_at: string;
}

export function mapRowToCompany(row: CompanyRow): Company {
  return {
    id: row.id,
    companyName: row.company_name,
    website: row.website,
    industry: row.industry,
    employeeCount: row.employee_count,
    createdAt: row.created_at,
  };
}
