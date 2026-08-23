import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

// DELETE /api/companies/:id
export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  try {
    const query = `DELETE FROM companies WHERE id = $1 RETURNING id;`;
    const { rowCount } = await pool.query(query, [id]);

    if (rowCount === 0) {
      return NextResponse.json(
        { message: "Company not found." },
        { status: 404 }
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Delete failed:", error);
    return NextResponse.json(
      { message: "Failed to delete company." },
      { status: 500 }
    );
  }
}