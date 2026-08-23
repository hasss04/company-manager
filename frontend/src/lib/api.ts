import { Company, CreateCompanyInput } from "@/types/company";

// Trim trailing slash to avoid malformed endpoints
const rawBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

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
      if (typeof body?.message === "string") {
        message = body.message;
      } else if (Array.isArray(body?.message)) {
        // NestJS / class-validator error array format
        message = body.message.join(", ");
      } else if (body?.error) {
        message = typeof body.error === "string" ? body.error : JSON.stringify(body.error);
      }
    } catch {
      // Body not parseable as JSON — retain default message
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json();
}

export async function fetchCompanies(search?: string): Promise<Company[]> {
  const url = new URL(`${API_BASE_URL}/companies`);
  if (search && search.trim()) {
    url.searchParams.set("search", search.trim());
  }

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const json = await handleResponse<Company[] | { data: Company[] }>(res);
  
  // Normalizes whether backend returns [ ... ] or { data: [ ... ] }
  if (Array.isArray(json)) {
    return json;
  }
  if (json && Array.isArray(json.data)) {
    return json.data;
  }
  return [];
}

export async function createCompany(input: CreateCompanyInput): Promise<Company> {
  const res = await fetch(`${API_BASE_URL}/companies`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const json = await handleResponse<Company | { data: Company }>(res);
  return (json && "data" in json && json.data) ? json.data : (json as Company);
}

export async function deleteCompany(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/companies/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });

  await handleResponse<void>(res);
}