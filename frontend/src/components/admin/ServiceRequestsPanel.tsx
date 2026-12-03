"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { CheckCircle2, Clock, Eye, Inbox, Link2, Loader2, RefreshCw, Search, ShieldX, X, XCircle } from "lucide-react";
import {
  ALL_SERVICE_JOURNEYS, ADMIN_DISABLE_JOURNEY_LINK, ADMIN_REGENERATE_JOURNEY_LINK, ADMIN_REVIEW_JOURNEY,
  type JourneyStatus, type ServiceJourney, type ResumeLinkPayload,
} from "@/lib/graphql/journeyOperations";
import { SERVICE_CATALOG, getServiceLabel } from "@/lib/serviceCatalog";
import type { ServiceType } from "@/lib/graphql/serviceOperations";

type ServiceFilter = "ALL" | ServiceType;

function statusClasses(status: JourneyStatus) {
  switch (status) {
    case "LINK_ACTIVE": return "bg-blue-100 text-blue-800";
    case "LINK_OPENED": return "bg-amber-100 text-amber-800";
    case "LINK_DISABLED": return "bg-red-100 text-red-800";
    case "SUBMITTED": return "bg-indigo-100 text-indigo-800";
    case "UNDER_REVIEW": return "bg-amber-100 text-amber-800";
    case "APPROVED": return "bg-emerald-100 text-emerald-800";
    case "REJECTED": return "bg-red-100 text-red-800";
    default: return "bg-slate-100 text-slate-700";
  }
}

function humanize(key: string) { return key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, c => c.toUpperCase()); }

export function ServiceRequestsPanel() {
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState<ServiceJourney | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [regenLink, setRegenLink] = useState<ResumeLinkPayload | null>(null);
  const [reviewRemarks, setReviewRemarks] = useState("");

  const { data, loading, error, refetch } = useQuery<{ allServiceJourneys: ServiceJourney[] }>(ALL_SERVICE_JOURNEYS, { fetchPolicy: "network-only" });
  const [disableLink, { loading: disabling }] = useMutation(ADMIN_DISABLE_JOURNEY_LINK);
  const [regenerateLink, { loading: regenerating }] = useMutation<{ adminRegenerateJourneyLink: ResumeLinkPayload }>(ADMIN_REGENERATE_JOURNEY_LINK);
  const [reviewJourney, { loading: reviewing }] = useMutation(ADMIN_REVIEW_JOURNEY);

  const journeys = useMemo(() => data?.allServiceJourneys ?? [], [data?.allServiceJourneys]);

  const stats = useMemo(() => ({
    total: journeys.length,
    active: journeys.filter(j => j.status === "LINK_ACTIVE" || j.status === "LINK_OPENED").length,
    submitted: journeys.filter(j => j.status === "SUBMITTED" || j.status === "UNDER_REVIEW").length,
    disabled: journeys.filter(j => j.status === "LINK_DISABLED").length,
  }), [journeys]);

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return journeys.filter(j => {
      const matchesService = serviceFilter === "ALL" || j.serviceType === serviceFilter;
      const matchesTerm = !term || [j.srnNumber, j.userName, j.mobile, j.customerId ?? "", j.panMasked ?? "", getServiceLabel(j.serviceType)].join(" ").toLowerCase().includes(term);
      return matchesService && matchesTerm;
    });
  }, [journeys, serviceFilter, searchTerm]);

  async function onDisable(id: string) {
    setActionError(null);
    try { await disableLink({ variables: { id, reason: "Manually disabled by admin" } }); await refetch(); }
    catch (e) { setActionError(e instanceof Error ? e.message : "Unable to disable link"); }
  }

  async function onRegenerate(id: string) {
    setActionError(null);
    try {
      const res = await regenerateLink({ variables: { id } });
      if (res.data?.adminRegenerateJourneyLink) setRegenLink(res.data.adminRegenerateJourneyLink);
      await refetch();
    } catch (e) { setActionError(e instanceof Error ? e.message : "Unable to regenerate link"); }
  }

  async function onReview(id: string, status: "APPROVED" | "REJECTED") {
    setActionError(null);
    if (status === "REJECTED" && !reviewRemarks.trim()) { setActionError("Remarks required for rejection."); return; }
    try {
      await reviewJourney({ variables: { id, status, remarks: reviewRemarks.trim() || null } });
      setReviewRemarks(""); await refetch();
      setSelected((s) => s ? { ...s, status, adminRemarks: reviewRemarks.trim() || s.adminRemarks } : s);
    } catch (e) { setActionError(e instanceof Error ? e.message : "Unable to review journey"); }
  }

  const payloadEntries = useMemo(() => {
    if (!selected?.formDataJson) return [];
    try { return Object.entries(JSON.parse(selected.formDataJson) as Record<string, unknown>); }
    catch { return []; }
  }, [selected]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Service Journeys</h2>
          <p className="text-xs text-slate-500">Resume links, submissions, and audit timeline.</p>
        </div>
        <button type="button" onClick={() => refetch()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[{l:"Total",v:stats.total,c:"text-slate-900",i:Inbox},{l:"Active Links",v:stats.active,c:"text-blue-600",i:Clock},{l:"Submitted/Review",v:stats.submitted,c:"text-indigo-600",i:CheckCircle2},{l:"Disabled",v:stats.disabled,c:"text-red-600",i:ShieldX}].map(s => (
          <div key={s.l} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{s.l}</p><s.i className={`h-4 w-4 ${s.c}`} /></div>
            <p className={`mt-2 text-2xl font-extrabold ${s.c}`}>{s.v}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search SRN, name, mobile, PAN..." className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#004C8F]" />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setServiceFilter("ALL")} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${serviceFilter === "ALL" ? "bg-[#004C8F] text-white" : "bg-slate-100 text-slate-600"}`}>All</button>
          {SERVICE_CATALOG.map(svc => <button key={svc.serviceType} type="button" onClick={() => setServiceFilter(svc.serviceType)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${serviceFilter === svc.serviceType ? "bg-[#004C8F] text-white" : "bg-slate-100 text-slate-600"}`}>{svc.shortTitle}</button>)}
        </div>
      </div>

      {error ? <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">Unable to load journeys ({error.message}).</div> : null}
      {actionError ? <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">{actionError}</div> : null}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-[#004C8F] text-xs font-semibold uppercase tracking-wider text-white">
              <tr><th className="px-4 py-3.5">SRN / Customer</th><th className="px-4 py-3.5">Service</th><th className="px-4 py-3.5">PAN</th><th className="px-4 py-3.5">Updated</th><th className="px-4 py-3.5">Status</th><th className="px-4 py-3.5 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {loading && journeys.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-500"><Loader2 className="mx-auto h-5 w-5 animate-spin text-[#004C8F]" /><p className="mt-2">Loading journeys...</p></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center"><Inbox className="mx-auto h-8 w-8 text-slate-300" /><p className="mt-2 text-sm font-semibold text-slate-600">No journeys found.</p></td></tr>
              ) : filtered.map(j => (
                <tr key={j.id} className="hover:bg-blue-50/40">
                  <td className="px-4 py-3.5"><p className="font-mono text-xs font-bold text-[#004C8F]">{j.srnNumber}</p><p className="font-semibold text-slate-900">{j.userName}</p><p className="text-[11px] text-slate-400">+91 {j.mobile}</p></td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">{getServiceLabel(j.serviceType)}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-600">{j.panMasked ?? "—"}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">{j.updatedAt ? new Date(j.updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—"}</td>
                  <td className="px-4 py-3.5"><span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${statusClasses(j.status)}`}>{j.status}</span></td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <button type="button" onClick={() => { setSelected(j); setActionError(null); }} className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"><Eye className="h-3.5 w-3.5" /> View</button>
                      {(j.status === "LINK_ACTIVE" || j.status === "LINK_OPENED") ? <button type="button" onClick={() => onDisable(j.id)} disabled={disabling} className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50">Disable</button> : null}
                      {j.status === "LINK_DISABLED" ? <button type="button" onClick={() => onRegenerate(j.id)} disabled={regenerating} className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#004C8F] hover:bg-blue-100 disabled:opacity-50">Regenerate</button> : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
          <div className="h-full w-full max-w-2xl overflow-y-auto bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#004C8F]">{selected.srnNumber}</p>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{getServiceLabel(selected.serviceType)}</h3>
                <p className="text-xs text-slate-500">{selected.userName} • +91 {selected.mobile} • {selected.panMasked ?? "PAN N/A"}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>

            <div className="space-y-5 px-5 py-5">
              <div className="flex flex-wrap gap-2">
                <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${statusClasses(selected.status)}`}>{selected.status}</span>
                {selected.expiresAt ? <span className="text-xs text-slate-500">Expires: {new Date(selected.expiresAt).toLocaleString("en-IN")}</span> : null}
              </div>

              <div className="rounded-xl border border-slate-200">
                <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5"><p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">Submitted / Draft Data</p></div>
                {payloadEntries.length ? (
                  <dl className="divide-y divide-slate-100">{payloadEntries.map(([k, v]) => (
                    <div key={k} className="flex items-start justify-between gap-4 px-4 py-2.5 text-sm"><dt className="text-slate-500">{humanize(k)}</dt><dd className="max-w-[60%] break-words text-right font-semibold text-slate-800">{typeof v === "boolean" ? (v ? "Yes" : "No") : String(v ?? "—")}</dd></div>
                  ))}</dl>
                ) : <p className="px-4 py-3 text-sm text-slate-500">No form data.</p>}
              </div>

              <div className="rounded-xl border border-slate-200">
                <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5"><p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">Event Audit Timeline</p></div>
                <div className="px-4 py-3">
                  {selected.events?.length ? selected.events.map((ev, i) => (
                    <div key={`${ev.eventType}-${i}`} className="relative border-l-2 border-slate-200 pb-4 pl-4 last:pb-0">
                      <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-[#004C8F]" />
                      <p className="text-xs font-bold text-slate-800">{ev.eventType} <span className="font-normal text-slate-400">• {ev.actor}</span></p>
                      <p className="text-xs text-slate-600">{ev.description}</p>
                      <p className="text-[11px] text-slate-400">{new Date(ev.timestamp).toLocaleString("en-IN")}</p>
                    </div>
                  )) : <p className="text-sm text-slate-500">No events.</p>}
                </div>
              </div>

              {(selected.status === "SUBMITTED" || selected.status === "UNDER_REVIEW") ? (
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-600">Admin Review</p>
                  <textarea value={reviewRemarks} onChange={(e) => setReviewRemarks(e.target.value)} rows={3} placeholder="Remarks (required for rejection)" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#004C8F]" />
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => onReview(selected.id, "APPROVED")} disabled={reviewing} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"><CheckCircle2 className="h-4 w-4" /> Approve</button>
                    <button type="button" onClick={() => onReview(selected.id, "REJECTED")} disabled={reviewing} className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"><XCircle className="h-4 w-4" /> Reject</button>
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-2">
                {(selected.status === "LINK_ACTIVE" || selected.status === "LINK_OPENED") ? <button type="button" onClick={() => onDisable(selected.id)} disabled={disabling} className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60">Disable Link</button> : null}
                {selected.status === "LINK_DISABLED" ? <button type="button" onClick={() => onRegenerate(selected.id)} disabled={regenerating} className="rounded-lg border border-[#004C8F] bg-white px-4 py-2 text-sm font-semibold text-[#004C8F] hover:bg-blue-50 disabled:opacity-60">Regenerate Link</button> : null}
              </div>
              {actionError ? <p className="text-xs text-red-600">{actionError}</p> : null}
            </div>
          </div>
        </div>
      ) : null}

      {regenLink ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">New continuation link</h3>
            <p className="mt-1 text-xs text-slate-500">SRN {regenLink.srnNumber}</p>
            <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
              <p className="break-all"><span className="font-semibold text-slate-600">Link: </span>{regenLink.resumeUrl}</p>
              <p><span className="font-semibold text-slate-600">Expires: </span>{new Date(regenLink.expiresAt).toLocaleString("en-IN")}</p>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => navigator.clipboard.writeText(regenLink.resumeUrl)} className="inline-flex items-center gap-1.5 rounded-lg border border-[#004C8F] px-4 py-2 text-sm font-semibold text-[#004C8F]"><Link2 className="h-4 w-4" /> Copy</button>
              <button type="button" onClick={() => setRegenLink(null)} className="rounded-lg bg-[#004C8F] px-4 py-2 text-sm font-semibold text-white">Close</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
