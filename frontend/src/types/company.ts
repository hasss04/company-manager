export interface Company {
  id: string;
  companyName: string;
  website: string | null;
  industry: string | null;
  employeeCount: number | null;
  createdAt: string;
}

export interface CreateCompanyInput {
  companyName: string;
  website?: string;
  industry?: string;
  employeeCount?: number | null;
}
