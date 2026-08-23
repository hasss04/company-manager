"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { Company, CreateCompanyInput } from "@/types/company";
import { fetchCompanies, createCompany, deleteCompany, ApiError } from "@/lib/api";
import CompanyForm from "@/components/CompanyForm";
import CompanyTable from "@/components/CompanyTable";

const ITEMS_PER_PAGE = 5;

type SortOption = "NEWEST" | "OLDEST" | "EMP_DESC" | "EMP_ASC" | "NAME_ASC";
type EmployeeRange = "ALL" | "1-50" | "51-500" | "501-5000" | "5000+";

export default function HomePage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [search, setSearch] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("ALL");
  const [selectedRange, setSelectedRange] = useState<EmployeeRange>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("NEWEST");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCompanies = useCallback(async (searchTerm: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCompanies(searchTerm || undefined);
      setCompanies(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load companies");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadCompanies(search);
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, loadCompanies]);

  // Extract unique industries for dynamic filter dropdown
  const industries = useMemo(() => {
    const set = new Set<string>();
    companies.forEach((c) => {
      if (c.industry && c.industry.trim()) {
        set.add(c.industry.trim());
      }
    });
    return Array.from(set).sort();
  }, [companies]);

  // Combined Filtering + Sorting pipeline
  const processedCompanies = useMemo(() => {
    let result = [...companies];

    // Industry Filter
    if (selectedIndustry !== "ALL") {
      result = result.filter((c) => c.industry === selectedIndustry);
    }

    // Employee Range Filter
    if (selectedRange !== "ALL") {
      result = result.filter((c) => {
        const count = c.employeeCount ?? 0;
        if (selectedRange === "1-50") return count >= 1 && count <= 50;
        if (selectedRange === "51-500") return count >= 51 && count <= 500;
        if (selectedRange === "501-5000") return count >= 501 && count <= 5000;
        if (selectedRange === "5000+") return count > 5000;
        return true;
      });
    }

    // Multi-Criteria Sorting
    result.sort((a, b) => {
      if (sortBy === "NEWEST") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === "OLDEST") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === "EMP_DESC") {
        return (b.employeeCount ?? 0) - (a.employeeCount ?? 0);
      }
      if (sortBy === "EMP_ASC") {
        return (a.employeeCount ?? 0) - (b.employeeCount ?? 0);
      }
      if (sortBy === "NAME_ASC") {
        return a.companyName.localeCompare(b.companyName);
      }
      return 0;
    });

    return result;
  }, [companies, selectedIndustry, selectedRange, sortBy]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(processedCompanies.length / ITEMS_PER_PAGE));

  const paginatedCompanies = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return processedCompanies.slice(start, start + ITEMS_PER_PAGE);
  }, [processedCompanies, currentPage]);

  // Reset to page 1 whenever search, filters, or sort criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedIndustry, selectedRange, sortBy]);

  async function handleCreate(input: CreateCompanyInput) {
    setSubmitting(true);
    setError(null);
    try {
      await createCompany(input);
      await loadCompanies(search);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create company");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setError(null);
    try {
      await deleteCompany(id);
      setCompanies((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to delete company");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <h1>Company Manager</h1>
        <p>A directory of all active organization accounts.</p>
      </header>

      {error && <div className="banner-error">{error}</div>}

      <CompanyForm onSubmit={handleCreate} submitting={submitting} />

      {/* Filter and Sorting Toolbar */}
      <div className="filter-bar">
        <div className="search-box">
          <input
            placeholder="Search companies by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Industry Filter */}
        <select
          className="filter-select"
          value={selectedIndustry}
          onChange={(e) => setSelectedIndustry(e.target.value)}
        >
          <option value="ALL">All Industries</option>
          {industries.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>

        {/* Employee Range Filter */}
        <select
          className="filter-select"
          value={selectedRange}
          onChange={(e) => setSelectedRange(e.target.value as EmployeeRange)}
        >
          <option value="ALL">All Team Sizes</option>
          <option value="1-50">1 - 50 employees</option>
          <option value="51-500">51 - 500 employees</option>
          <option value="501-5000">501 - 5,000 employees</option>
          <option value="5000+">5,000+ employees</option>
        </select>

        {/* Sorting Dropdown */}
        <select
          className="filter-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
        >
          <option value="NEWEST">Sort: Newest Added First</option>
          <option value="OLDEST">Sort: Oldest Added First</option>
          <option value="EMP_DESC">Sort: Employees (High to Low)</option>
          <option value="EMP_ASC">Sort: Employees (Low to High)</option>
          <option value="NAME_ASC">Sort: Name (A to Z)</option>
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <CompanyTable
          companies={paginatedCompanies}
          loading={loading}
          deletingId={deletingId}
          currentPage={currentPage}
          totalPages={totalPages}
          totalResults={processedCompanies.length}
          pageSize={ITEMS_PER_PAGE}
          onPageChange={setCurrentPage}
          onDelete={handleDelete}
        />
      </div>

      <footer className="page-footer">
        <span>Made by <strong>Hassan</strong></span>
        <div className="footer-links">
          <a
            href="https://github.com/hasss04"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            GitHub
          </a>
          <a
            href="https://hassansstash.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            </svg>
            Portfolio
          </a>
        </div>
      </footer>
    </main>
  );
}