import { Company, CreateCompanyInput } from "@/types/company";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = "ApiError";
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      // response had no JSON body — keep the default message
    }
    throw new ApiError(message, res.status);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export async function fetchCompanies(search?: string): Promise<Company[]> {
  const url = new URL(`${API_BASE_URL}/companies`);
  if (search) url.searchParams.set("search", search);

  const res = await fetch(url.toString());
  const json = await handleResponse<{ data: Company[] }>(res);
  return json.data;
}

export async function createCompany(input: CreateCompanyInput): Promise<Company> {
  const res = await fetch(`${API_BASE_URL}/companies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const json = await handleResponse<{ data: Company }>(res);
  return json.data;
}

export async function deleteCompany(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/companies/${id}`, {
    method: "DELETE",
  });
  await handleResponse<void>(res);
}
