"use client";

import { Company } from "@/types/company";

interface Props {
  companies: Company[];
  loading: boolean;
  deletingId: string | null;
  currentPage: number;
  totalPages: number;
  totalResults: number;
  onPageChange: (page: number) => void;
  onDelete: (id: string) => void;
}

export default function CompanyTable({
  companies,
  loading,
  deletingId,
  currentPage,
  totalPages,
  totalResults,
  onPageChange,
  onDelete,
}: Props) {
  if (loading) {
    return <div className="status-line">Loading companies...</div>;
  }

  if (companies.length === 0) {
    return <div className="empty-state">No companies found matching criteria.</div>;
  }

  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Company Name</th>
              <th>Website</th>
              <th>Industry</th>
              <th>Employees</th>
              <th>Created</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((c) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 500 }}>{c.companyName}</td>
                <td>
                  {c.website ? (
                    <a
                      href={c.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="site-link"
                    >
                      {c.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                    </a>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                <td>{c.industry || <span className="muted">—</span>}</td>
                <td>{c.employeeCount !== null && c.employeeCount !== undefined ? c.employeeCount.toLocaleString() : <span className="muted">—</span>}</td>
                <td style={{ color: "#64748b" }}>
                  {new Date(c.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </td>
                <td style={{ textAlign: "right" }}>
                  <button
                    className="btn-danger"
                    onClick={() => onDelete(c.id)}
                    disabled={deletingId === c.id}
                  >
                    {deletingId === c.id ? "Deleting..." : "Delete"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination-container">
          <span>
            Page {currentPage} of {totalPages} ({totalResults} total records)
          </span>
          <div className="pagination-controls">
            <button
              className="btn-page"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                className={`btn-page ${pageNum === currentPage ? "active" : ""}`}
                onClick={() => onPageChange(pageNum)}
              >
                {pageNum}
              </button>
            ))}

            <button
              className="btn-page"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
}