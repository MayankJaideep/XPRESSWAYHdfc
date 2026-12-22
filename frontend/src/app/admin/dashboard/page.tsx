"use client";

import { useState } from "react";
import { FileSpreadsheet, Link2, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { LoanApplicationsPanel } from "@/components/admin/LoanApplicationsPanel";
import { ServiceRequestsPanel } from "@/components/admin/ServiceRequestsPanel";
import { SubmittedServiceRequestsPanel } from "@/components/admin/SubmittedServiceRequestsPanel";
import { useAdminGuard } from "@/lib/useAdminGuard";

type AdminTab = "loans" | "services" | "journeys";

export default function AdminDashboardPage() {
  const { ready, username, logout } = useAdminGuard();
  const [tab, setTab] = useState<AdminTab>("loans");

  if (!ready) {
    return (
      <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-24 text-sm text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying admin session...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#004C8F]">
            <ShieldCheck className="h-3.5 w-3.5" /> HDFC Bank Staff Console
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review loan applications and Insta Service requests
            {username ? ` • signed in as ${username}` : ""}.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg bg-[#ED232A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#D11920] lg:self-auto"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Admin review sections"
        className="mt-6 flex gap-1 border-b border-slate-200"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "loans"}
          onClick={() => setTab("loans")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition ${
            tab === "loans"
              ? "border-[#004C8F] text-[#004C8F]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          Loan Applications
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "services"}
          onClick={() => setTab("services")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition ${
            tab === "services"
              ? "border-[#004C8F] text-[#004C8F]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          Service Requests
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "journeys"}
          onClick={() => setTab("journeys")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition ${
            tab === "journeys"
              ? "border-[#004C8F] text-[#004C8F]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Link2 className="h-4 w-4" />
          Journeys &amp; Links
        </button>
      </div>

      <div className="mt-6">
        {tab === "loans" ? (
          <LoanApplicationsPanel />
        ) : tab === "services" ? (
          <SubmittedServiceRequestsPanel />
        ) : (
          <ServiceRequestsPanel />
        )}
      </div>
    </div>
  );
}
