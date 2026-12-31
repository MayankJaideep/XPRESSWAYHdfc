"use client";

import { useMemo, useState } from "react";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import {
  CheckCircle2, Clock, Eye, Inbox, Loader2, RefreshCw, Search, X, XCircle,
} from "lucide-react";
import {
  ALL_SERVICE_REQUESTS,
  GENERATE_SERVICE_REQUEST_REVIEW_SUGGESTION,
  UPDATE_SERVICE_REQUEST_STATUS,
  type AiReviewSuggestion,
  type RequestStatus,
  type ServiceRequestRecord,
  type ServiceType,
} from "@/lib/graphql/serviceOperations";
import { SERVICE_CATALOG, getServiceLabel } from "@/lib/serviceCatalog";

type StatusFilter = "ALL" | RequestStatus;

function statusClasses(status: RequestStatus) {
  if (status === "APPROVED") return "bg-emerald-100 text-emerald-800";
  if (status === "REJECTED") return "bg-red-100 text-red-800";
  return "bg-indigo-100 text-indigo-800";
}

function humanize(key: string) {
  return key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());
}

export function SubmittedServiceRequestsPanel() {
  const [serviceFilter, setServiceFilter] = useState<"ALL" | ServiceType>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState<ServiceRequestRecord | null>(null);
  const [remarks, setRemarks] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<AiReviewSuggestion | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const { data, loading, error, refetch } = useQuery<{
    allServiceRequests: ServiceRequestRecord[];
  }>(ALL_SERVICE_REQUESTS, { fetchPolicy: "network-only" });

  const [updateStatus, { loading: updating }] = useMutation<{
    updateServiceRequestStatus: ServiceRequestRecord;
  }, { id: string; status: "APPROVED" | "REJECTED"; remarks?: string | null }>(
    UPDATE_SERVICE_REQUEST_STATUS
  );

  const [generateAiSuggestion, { loading: aiLoading }] = useLazyQuery<
    { generateServiceRequestSuggestion: AiReviewSuggestion },
    { id: string }
  >(GENERATE_SERVICE_REQUEST_REVIEW_SUGGESTION, { fetchPolicy: "no-cache" });

  const requests = useMemo(
    () => data?.allServiceRequests ?? [],
    [data?.allServiceRequests]
  );

  const stats = useMemo(() => ({
    total: requests.length,
    submitted: requests.filter((r) => r.status === "SUBMITTED").length,
    approved: requests.filter((r) => r.status === "APPROVED").length,
    rejected: requests.filter((r) => r.status === "REJECTED").length,
  }), [requests]);

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return requests.filter((r) => {
      const matchesService = serviceFilter === "ALL" || r.serviceType === serviceFilter;
      const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
      const matchesTerm =
        !term ||
        [r.referenceNumber, r.customerName, r.mobile, r.customerId, getServiceLabel(r.serviceType)]
          .join(" ")
          .toLowerCase()
          .includes(term);
      return matchesService && matchesStatus && matchesTerm;
    });
  }, [requests, serviceFilter, statusFilter, searchTerm]);

  const payloadEntries = useMemo(() => {
    if (!selected?.payloadJson) return [];
    try {
      return Object.entries(JSON.parse(selected.payloadJson) as Record<string, unknown>);
    } catch {
      return [];
    }
  }, [selected]);

  async function onReview(status: "APPROVED" | "REJECTED") {
    if (!selected) return;
    setActionError(null);
    if (status === "REJECTED" && !remarks.trim()) {
      setActionError("Please add remarks explaining the rejection.");
      return;
    }
    try {
      const result = await updateStatus({
        variables: { id: selected.id, status, remarks: remarks.trim() || null },
      });
      const updated = result.data?.updateServiceRequestStatus;
      if (updated) setSelected(updated);
      setRemarks("");
      setAiSuggestion(null);
      setAiError(null);
      await refetch();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Unable to update service request");
    }
  }

  async function onGenerateAi() {
    if (!selected) return;
    setAiError(null);
    try {
      const res = await generateAiSuggestion({ variables: { id: selected.id } });
      const suggestion = res.data?.generateServiceRequestSuggestion ?? (res as unknown as { data?: Record<string, unknown> })?.data?.generateServiceRequestSuggestion as AiReviewSuggestion | undefined;
      if (!suggestion?.summary) throw new Error((res as unknown as { error?: { message?: string } })?.error?.message || "No AI suggestion returned.");
      setAiSuggestion(suggestion);
      if (!remarks.trim() && suggestion.suggestedRemarks) setRemarks(suggestion.suggestedRemarks);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Unable to generate AI suggestion.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Service Requests</h2>
          <p className="text-xs text-slate-500">Submitted customer requests, form payloads and approvals.</p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total", value: stats.total, classes: "text-slate-900", icon: Inbox },
          { label: "Submitted", value: stats.submitted, classes: "text-indigo-600", icon: Clock },
          { label: "Approved", value: stats.approved, classes: "text-emerald-600", icon: CheckCircle2 },
          { label: "Rejected", value: stats.rejected, classes: "text-red-600", icon: XCircle },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{s.label}</p>
              <s.icon className={`h-4 w-4 ${s.classes}`} />
            </div>
            <p className={`mt-2 text-2xl font-extrabold ${s.classes}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search SRN, customer, mobile or service..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#004C8F]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["ALL", "SUBMITTED", "APPROVED", "REJECTED"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === s ? "bg-[#004C8F] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {s === "ALL" ? "All status" : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setServiceFilter("ALL")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
            serviceFilter === "ALL" ? "bg-[#004C8F] text-white" : "bg-slate-100 text-slate-600"
          }`}
        >
          All services
        </button>
        {SERVICE_CATALOG.map((svc) => (
          <button
            key={svc.serviceType}
            type="button"
            onClick={() => setServiceFilter(svc.serviceType)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              serviceFilter === svc.serviceType ? "bg-[#004C8F] text-white" : "bg-slate-100 text-slate-600"
            }`}
          >
            {svc.shortTitle}
          </button>
        ))}
      </div>

      {error ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Unable to load service requests ({error.message}).
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-[#004C8F] text-xs font-semibold uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3.5">Reference / Customer</th>
                <th className="px-4 py-3.5">Service</th>
                <th className="px-4 py-3.5">Submitted</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {loading && requests.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-sm text-slate-500"><Loader2 className="mx-auto h-5 w-5 animate-spin text-[#004C8F]" /><p className="mt-2">Loading service requests...</p></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-12 text-center"><Inbox className="mx-auto h-8 w-8 text-slate-300" /><p className="mt-2 text-sm font-semibold text-slate-600">No service requests found.</p></td></tr>
              ) : filtered.map((r) => (
                <tr key={r.id} className="hover:bg-blue-50/40">
                  <td className="px-4 py-3.5">
                    <p className="font-mono text-xs font-bold text-[#004C8F]">{r.referenceNumber}</p>
                    <p className="font-semibold text-slate-900">{r.customerName}</p>
                    <p className="text-[11px] text-slate-400">+91 {r.mobile} • {r.customerId}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">{getServiceLabel(r.serviceType)}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">
                    {new Date(r.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${statusClasses(r.status)}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => { setSelected(r); setRemarks(r.adminRemarks ?? ""); setActionError(null); }}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" /> View / Review
                    </button>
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
                <p className="font-mono text-xs font-bold text-[#004C8F]">{selected.referenceNumber}</p>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{getServiceLabel(selected.serviceType)}</h3>
                <p className="text-xs text-slate-500">
                  {selected.customerName} • +91 {selected.mobile} • {selected.customerId}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 px-5 py-5">
              <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${statusClasses(selected.status)}`}>
                {selected.status}
              </span>

              <div className="rounded-xl border border-slate-200">
                <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">Request Details</p>
                </div>
                {payloadEntries.length ? (
                  <dl className="divide-y divide-slate-100">
                    {payloadEntries.map(([k, v]) => (
                      <div key={k} className="flex items-start justify-between gap-4 px-4 py-2.5 text-sm">
                        <dt className="text-slate-500">{humanize(k)}</dt>
                        <dd className="max-w-[60%] break-words text-right font-semibold text-slate-800">
                          {typeof v === "boolean" ? (v ? "Yes" : "No") : String(v ?? "—")}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : <p className="px-4 py-3 text-sm text-slate-500">No form data.</p>}
              </div>

              {selected.status === "SUBMITTED" ? (
                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="mb-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-600">AI review assist</p>
                        <p className="text-[11px] text-slate-500">Uses redacted fields only. Final decision stays with admin.</p>
                      </div>
                      <button type="button" onClick={onGenerateAi} disabled={aiLoading || updating} className="inline-flex items-center gap-1.5 rounded-lg border border-[#004C8F] bg-white px-3 py-1.5 text-xs font-semibold text-[#004C8F] hover:bg-blue-50 disabled:opacity-60">
                        {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Eye className="h-3.5 w-3.5" />}
                        {aiLoading ? "Generating..." : "Generate AI summary"}
                      </button>
                    </div>
                    {aiError ? <p className="mt-2 text-xs font-medium text-red-600">{aiError}</p> : null}
                    {aiSuggestion ? (
                      <div className="mt-3 space-y-2 text-xs text-slate-700">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2 py-0.5 font-semibold ${aiSuggestion.riskLevel === "HIGH" ? "bg-red-100 text-red-700" : aiSuggestion.riskLevel === "MEDIUM" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-700"}`}>Risk: {aiSuggestion.riskLevel}</span>
                          <span className="rounded-full bg-slate-200 px-2 py-0.5 font-semibold text-slate-700">Suggest: {aiSuggestion.suggestedDecision}</span>
                          <span className="text-[10px] text-slate-400">{aiSuggestion.source}</span>
                        </div>
                        <p>{aiSuggestion.summary}</p>
                        {aiSuggestion.flags?.length ? <ul className="list-disc space-y-0.5 pl-4 text-slate-600">{aiSuggestion.flags.map((f,i)=><li key={i}>{f}</li>)}</ul> : null}
                        <button type="button" onClick={() => setRemarks(aiSuggestion.suggestedRemarks || "")} className="font-semibold text-[#004C8F] underline underline-offset-2">Use suggested remarks</button>
                      </div>
                    ) : null}
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-600">Admin Review</p>
                  <textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    rows={3}
                    placeholder="Remarks (required for rejection)"
                    className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#004C8F]"
                  />
                  {actionError ? <p className="mt-2 text-xs text-red-600">{actionError}</p> : null}
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onReview("APPROVED")}
                      disabled={updating}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => onReview("REJECTED")}
                      disabled={updating}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </button>
                  </div>
                </div>
              ) : selected.adminRemarks ? (
                <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Bank remarks</p>
                  <p className="mt-1">{selected.adminRemarks}</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
