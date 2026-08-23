"use client";

import { useState, FormEvent } from "react";
import { CreateCompanyInput } from "@/types/company";

interface Props {
  onSubmit: (input: CreateCompanyInput) => Promise<void>;
  submitting: boolean;
}

interface FormErrors {
  companyName?: string;
  website?: string;
  employeeCount?: string;
}

const initialState = {
  companyName: "",
  website: "",
  industry: "",
  employeeCount: "",
};

export default function CompanyForm({ onSubmit, submitting }: Props) {
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState<FormErrors>({});

  function validate(): boolean {
    const nextErrors: FormErrors = {};

    if (!values.companyName.trim()) {
      nextErrors.companyName = "Name is required";
    }

    if (values.website.trim()) {
      try {
        const urlStr = values.website.startsWith("http")
          ? values.website.trim()
          : `https://${values.website.trim()}`;
        new URL(urlStr);
      } catch {
        nextErrors.website = "Enter a valid URL";
      }
    }

    if (values.employeeCount.trim()) {
      const n = Number(values.employeeCount);
      if (!Number.isInteger(n) || n < 0) {
        nextErrors.employeeCount = "Must be a positive integer";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    let formattedWebsite = values.website.trim();
    if (formattedWebsite && !/^https?:\/\//i.test(formattedWebsite)) {
      formattedWebsite = `https://${formattedWebsite}`;
    }

    await onSubmit({
      companyName: values.companyName.trim(),
      website: formattedWebsite || undefined,
      industry: values.industry.trim() || undefined,
      employeeCount: values.employeeCount.trim() ? Number(values.employeeCount) : null,
    });

    setValues(initialState);
    setErrors({});
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="companyName">Company Name *</label>
          <input
            id="companyName"
            value={values.companyName}
            onChange={(e) => setValues((v) => ({ ...v, companyName: e.target.value }))}
          />
          {errors.companyName && <span className="error">{errors.companyName}</span>}
        </div>

        <div className="field">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            value={values.website}
            onChange={(e) => setValues((v) => ({ ...v, website: e.target.value }))}
          />
          {errors.website && <span className="error">{errors.website}</span>}
        </div>

        <div className="field">
          <label htmlFor="industry">Industry</label>
          <input
            id="industry"
            value={values.industry}
            onChange={(e) => setValues((v) => ({ ...v, industry: e.target.value }))}
          />
        </div>

        <div className="field">
          <label htmlFor="employeeCount">Employees</label>
          <input
            id="employeeCount"
            inputMode="numeric"
            value={values.employeeCount}
            onChange={(e) => setValues((v) => ({ ...v, employeeCount: e.target.value }))}
          />
          {errors.employeeCount && <span className="error">{errors.employeeCount}</span>}
        </div>

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Adding..." : "Add Company"}
        </button>
      </div>
    </form>
  );
}