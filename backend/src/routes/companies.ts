import { Router, Request, Response } from "express";
import { z } from "zod";
import { pool } from "../db/pool";
import { mapRowToCompany, CompanyRow } from "../types/company";

export const companiesRouter = Router();

const createCompanySchema = z.object({
  companyName: z.string().trim().min(1, "companyName is required").max(255),
  website: z.string().trim().url("website must be a valid URL").optional().or(z.literal("")),
  industry: z.string().trim().max(255).optional().or(z.literal("")),
  employeeCount: z
    .number()
    .int()
    .nonnegative("employeeCount must be 0 or greater")
    .optional()
    .nullable(),
});

// GET /companies?search=foo
companiesRouter.get("/", async (req: Request, res: Response) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

    const result = search
      ? await pool.query<CompanyRow>(
          `SELECT * FROM companies WHERE company_name ILIKE $1 ORDER BY created_at DESC`,
          [`%${search}%`]
        )
      : await pool.query<CompanyRow>(`SELECT * FROM companies ORDER BY created_at DESC`);

    res.json({ data: result.rows.map(mapRowToCompany) });
  } catch (err) {
    console.error("GET /companies failed:", err);
    res.status(500).json({ error: "Failed to fetch companies" });
  }
});

// POST /companies
companiesRouter.post("/", async (req: Request, res: Response) => {
  const parsed = createCompanySchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  const { companyName, website, industry, employeeCount } = parsed.data;

  try {
    const result = await pool.query<CompanyRow>(
      `INSERT INTO companies (company_name, website, industry, employee_count)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [companyName, website || null, industry || null, employeeCount ?? null]
    );

    res.status(201).json({ data: mapRowToCompany(result.rows[0]) });
  } catch (err) {
    console.error("POST /companies failed:", err);
    res.status(500).json({ error: "Failed to create company" });
  }
});

// DELETE /companies/:id
companiesRouter.delete("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    return res.status(400).json({ error: "Invalid company id" });
  }

  try {
    const result = await pool.query(`DELETE FROM companies WHERE id = $1 RETURNING id`, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Company not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error("DELETE /companies/:id failed:", err);
    res.status(500).json({ error: "Failed to delete company" });
  }
});
