"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@apollo/client";
import {
  BadgeCheck,
  Clock,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  GET_ALL_APPLICATIONS,
  type LoanApplicationRecord,
} from "@/lib/graphql/loanOperations";
import { formatINR } from "@/lib/finance";

export default function AdminDashboardPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "PRE_APPROVED" | "UNDER_REVIEW"
  >("ALL");

  const { data, loading, error, refetch } = useQuery<{
    allApplications: LoanApplicationRecord[];
  }>(GET_ALL_APPLICATIONS, {
    fetchPolicy: "network-only",
  });

  const applications = useMemo(
    () => data?.allApplications ?? [],
    [data?.allApplications]
  );

  const filteredApplications = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus =
        statusFilter === "ALL" || app.status === statusFilter;
      const matchesSearch =
        !query ||
        app.fullName.toLowerCase().includes(query) ||
        app.panNumber.toLowerCase().includes(query) ||
        app.companyName.toLowerCase().includes(query) ||
        app.id.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [applications, searchTerm, statusFilter]);

  const stats = useMemo(() => {
    const preApprovedCount = applications.filter(
      (a) => a.status === "PRE_APPROVED"
    ).length;
    const totalVolume = applications.reduce(
      (sum, a) => sum + a.loanAmount,
      0
    );
    return {
      total: applications.length,
      preApproved: preApprovedCount,
      underReview: applications.length - preApprovedCount,
      totalVolume,
    };
  }, [applications]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#004C8F]">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            HDFC XpressWay Backoffice
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Loan Applications Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live view of submitted personal loan applications from Spring GraphQL.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-[#004C8F] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#003A6E]"
          >
            <Plus className="h-4 w-4" />
            <span>New Application</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Applications
          </p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {stats.total}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Pre-Approved
          </p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">
            {stats.preApproved}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
            Under Review
          </p>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">
            {stats.underReview}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#004C8F]">
            Total Loan Volume
          </p>
          <p className="mt-2 text-2xl font-extrabold text-[#004C8F]">
            {formatINR(stats.totalVolume)}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by applicant, PAN, company, or ref ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-4 text-sm text-slate-900 outline-none transition focus:border-[#004C8F] focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex items-center gap-2">
          {(["ALL", "PRE_APPROVED", "UNDER_REVIEW"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === status
                  ? "bg-[#004C8F] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {status === "ALL" ? "All" : status.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          Failed to load applications from GraphQL backend ({error.message}).
          Ensure the Spring Boot server is running on port 8080.
        </div>
      )}

      {/* Applications Table */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-[#004C8F] text-xs font-semibold uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3.5">Applicant</th>
                <th className="px-4 py-3.5">PAN</th>
                <th className="px-4 py-3.5">Employment</th>
                <th className="px-4 py-3.5 text-right">Monthly Income</th>
                <th className="px-4 py-3.5 text-right">Loan Amount</th>
                <th className="px-4 py-3.5 text-center">Tenure</th>
                <th className="px-4 py-3.5 text-right">EMI</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {loading && applications.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-12 text-center text-sm text-slate-500"
                  >
                    Loading loan applications...
                  </td>
                </tr>
              ) : filteredApplications.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-12 text-center text-sm text-slate-500"
                  >
                    {applications.length === 0
                      ? "No applications submitted yet. Submit one from the XpressWay form!"
                      : "No applications match your current search or filter."}
                  </td>
                </tr>
              ) : (
                filteredApplications.map((app) => {
                  const isPreApproved = app.status === "PRE_APPROVED";
                  return (
                    <tr
                      key={app.id}
                      className="transition hover:bg-blue-50/40"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {app.fullName}
                        </p>
                        <p className="text-xs text-slate-500">
                          +91 {app.mobile} &bull; {app.email}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                          Ref: {app.id.slice(0, 8)}...
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-700">
                        {app.panNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-semibold text-slate-800">
                          {app.companyName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {app.employmentType === "SALARIED"
                            ? "Salaried"
                            : "Self-Employed"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-slate-800">
                        {formatINR(app.monthlyIncome)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-slate-900">
                        {formatINR(app.loanAmount)}
                      </td>
                      <td className="px-4 py-3.5 text-center text-xs font-semibold text-slate-700">
                        {app.tenureMonths}m
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-[#004C8F]">
                        {formatINR(app.emi, true)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            isPreApproved
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {isPreApproved ? (
                            <BadgeCheck className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                          {app.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(app.createdAt).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
