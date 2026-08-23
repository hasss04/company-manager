import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

// GET /api/companies?search=xyz
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const search = searchParams.get("search")?.trim();

  try {
    let query = `
      SELECT 
        id, 
        company_name AS "companyName", 
        website, 
        industry, 
        employee_count AS "employeeCount", 
        created_at AS "createdAt"
      FROM companies
    `;
    const values: string[] = [];

    if (search) {
      query += ` WHERE company_name ILIKE $1`;
      values.push(`%${search}%`);
    }

    query += ` ORDER BY created_at DESC;`;

    const { rows } = await pool.query(query, values);
    return NextResponse.json({ data: rows }, { status: 200 });
  } catch (error) {
    console.error("Database query failed:", error);
    return NextResponse.json(
      { message: "Failed to fetch companies from database." },
      { status: 500 }
    );
  }
}

// POST /api/companies
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { companyName, website, industry, employeeCount } = body;

    if (!companyName || !companyName.trim()) {
      return NextResponse.json(
        { message: "Company name is required." },
        { status: 400 }
      );
    }

    const query = `
      INSERT INTO companies (company_name, website, industry, employee_count)
      VALUES ($1, $2, $3, $4)
      RETURNING 
        id, 
        company_name AS "companyName", 
        website, 
        industry, 
        employee_count AS "employeeCount", 
        created_at AS "createdAt";
    `;

    const values = [
      companyName.trim(),
      website?.trim() || null,
      industry?.trim() || null,
      employeeCount ? Number(employeeCount) : null,
    ];

    const { rows } = await pool.query(query, values);
    return NextResponse.json({ data: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("Insert failed:", error);
    return NextResponse.json(
      { message: "Failed to create company." },
      { status: 500 }
    );
  }
}