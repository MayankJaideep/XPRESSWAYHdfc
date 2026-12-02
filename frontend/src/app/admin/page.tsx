"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@apollo/client";
import { BadgeCheck, Clock, Copy, FileSpreadsheet, Plus, RefreshCw, Search, UserCheck } from "lucide-react";
import { GET_ALL_APPLICATIONS, type LoanApplicationRecord } from "@/lib/graphql/loanOperations";
import { formatINR } from "@/lib/finance";

type Filter = "ALL" | "UNASSISTED" | "ASSISTED" | "DRAFTS";

export default function AdminDashboardPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [copiedId, setCopiedId] = useState("");
  const { data, loading, error, refetch } = useQuery<{ allApplications: LoanApplicationRecord[] }>(GET_ALL_APPLICATIONS, { fetchPolicy: "network-only" });
  const applications = useMemo(() => data?.allApplications ?? [], [data?.allApplications]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return applications.filter((a) => {
      const matchesFilter =
        filter === "ALL" ||
        (filter === "UNASSISTED" && a.journeyMode === "UNASSISTED") ||
        (filter === "ASSISTED" && a.journeyMode === "ASSISTED") ||
        (filter === "DRAFTS" && a.status === "DRAFT_ASSISTED");
      const matchesSearch = !q || [a.fullName, a.panNumber, a.companyName, a.id, a.rmCode ?? "", a.mobile, a.email].some((v) => v.toLowerCase().includes(q));
      return matchesFilter && matchesSearch;
    });
  }, [applications, searchTerm, filter]);

  const stats = useMemo(() => {
    const pre = applications.filter((a) => a.status === "PRE_APPROVED").length;
    const assisted = applications.filter((a) => a.journeyMode === "ASSISTED").length;
    const drafts = applications.filter((a) => a.status === "DRAFT_ASSISTED").length;
    return { total: applications.length, preApproved: pre, assisted, drafts, volume: applications.reduce((s, a) => s + a.loanAmount, 0) };
  }, [applications]);

  function copyResumeLink(id: string) {
    const url = `${window.location.origin}/apply?resumeId=${id}`;
    navigator.clipboard.writeText(url).then(() => { setCopiedId(id); setTimeout(() => setCopiedId(""), 2000); }).catch(() => {});
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#004C8F]"><FileSpreadsheet className="h-3.5 w-3.5" />HDFC XpressWay Backoffice</span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">Loan Applications Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Track self-service and RM-assisted journeys, drafts, and decisions.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => refetch()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />Refresh</button>
          <Link href="/apply" className="inline-flex items-center gap-2 rounded-lg bg-[#004C8F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#003A6E]"><Plus className="h-4 w-4" />New Application</Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[["Total", stats.total, "text-slate-900"], ["Pre-Approved", stats.preApproved, "text-emerald-600"], ["Assisted", stats.assisted, "text-[#004C8F]"], ["Drafts", stats.drafts, "text-amber-600"], ["Volume", formatINR(stats.volume), "text-[#004C8F]"]].map(([label, value, cls]) => (
          <div key={String(label)} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className={`mt-2 text-2xl font-extrabold ${cls}`}>{value}</p></div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search applicant, PAN, company, RM code, ref ID..." className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-4 text-sm outline-none focus:border-[#004C8F]" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "UNASSISTED", "ASSISTED", "DRAFTS"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${filter === f ? "bg-[#004C8F] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{f[0] + f.slice(1).toLowerCase()}</button>
          ))}
        </div>
      </div>

      {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Failed to load applications ({error.message}). Ensure backend is running on port 8080.</div>}

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-[#004C8F] text-xs font-semibold uppercase tracking-wider text-white">
              <tr><th className="px-4 py-3.5">Applicant</th><th className="px-4 py-3.5">Journey</th><th className="px-4 py-3.5">Employment</th><th className="px-4 py-3.5 text-right">Income</th><th className="px-4 py-3.5 text-right">Loan</th><th className="px-4 py-3.5 text-right">EMI</th><th className="px-4 py-3.5">Status</th><th className="px-4 py-3.5">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {loading && applications.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-500">Loading loan applications...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-500">{applications.length === 0 ? "No applications yet." : "No applications match your search/filter."}</td></tr>
              ) : filtered.map((app) => (
                <tr key={app.id} className="hover:bg-blue-50/40">
                  <td className="px-4 py-3.5"><p className="font-semibold text-slate-900">{app.fullName}</p><p className="text-xs text-slate-500">+91 {app.mobile} • {app.panNumber}</p><p className="mt-0.5 font-mono text-[11px] text-slate-400">Ref: {app.id.slice(0, 8)}...</p></td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${app.journeyMode === "ASSISTED" ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-700"}`}>
                      {app.journeyMode === "ASSISTED" ? <UserCheck className="h-3.5 w-3.5" /> : null}{app.journeyMode}{app.rmCode ? ` • ${app.rmCode}` : ""}
                    </span>
                    {app.callbackRequested && <p className="mt-1 text-[11px] font-semibold text-amber-700">Callback requested</p>}
                  </td>
                  <td className="px-4 py-3.5"><p className="text-xs font-semibold text-slate-800">{app.companyName}</p><p className="text-[11px] text-slate-500">{app.employmentType === "SALARIED" ? "Salaried" : "Self-Employed"}</p></td>
                  <td className="px-4 py-3.5 text-right font-medium text-slate-800">{formatINR(app.monthlyIncome)}</td>
                  <td className="px-4 py-3.5 text-right font-bold text-slate-900">{formatINR(app.loanAmount)}<p className="text-[11px] font-normal text-slate-500">{app.tenureMonths}m</p></td>
                  <td className="px-4 py-3.5 text-right font-bold text-[#004C8F]">{formatINR(app.emi, true)}</td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${app.status === "PRE_APPROVED" ? "bg-emerald-100 text-emerald-800" : app.status === "DRAFT_ASSISTED" ? "bg-violet-100 text-violet-800" : "bg-amber-100 text-amber-800"}`}>
                      {app.status === "PRE_APPROVED" ? <BadgeCheck className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}{app.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {app.status === "DRAFT_ASSISTED" ? (
                      <button onClick={() => copyResumeLink(app.id)} className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#004C8F] hover:bg-blue-100">
                        <Copy className="h-3.5 w-3.5" />{copiedId === app.id ? "Copied" : "Copy Resume Link"}
                      </button>
                    ) : <span className="text-xs text-slate-400">—</span>}
                    <p className="mt-1 text-[11px] text-slate-400">{new Date(app.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
