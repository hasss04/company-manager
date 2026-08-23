import { Company, CreateCompanyInput } from "@/types/company";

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
        message = body.message.join(", ");
      } else if (body?.error) {
        message = typeof body.error === "string" ? body.error : JSON.stringify(body.error);
      }
    } catch {
      // Non-JSON response body — keep fallback message
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json();
}

export async function fetchCompanies(search?: string): Promise<Company[]> {
  const params = new URLSearchParams();
  if (search && search.trim()) {
    params.set("search", search.trim());
  }

  const query = params.toString() ? `?${params.toString()}` : "";
  const res = await fetch(`/api/companies${query}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const json = await handleResponse<Company[] | { data: Company[] }>(res);

  if (Array.isArray(json)) {
    return json;
  }
  if (json && Array.isArray(json.data)) {
    return json.data;
  }
  return [];
}

export async function createCompany(input: CreateCompanyInput): Promise<Company> {
  const res = await fetch("/api/companies", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const json = await handleResponse<Company | { data: Company }>(res);
  return json && "data" in json && json.data ? json.data : (json as Company);
}

export async function deleteCompany(id: string): Promise<void> {
  const res = await fetch(`/api/companies/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });

  await handleResponse<void>(res);
}