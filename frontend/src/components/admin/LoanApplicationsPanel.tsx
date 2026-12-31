"use client";

import { useMemo, useState } from "react";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  RefreshCw,
  Search,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import {
  GENERATE_LOAN_REVIEW_SUGGESTION,
  GET_ALL_APPLICATIONS,
  UPDATE_LOAN_STATUS,
  type AiReviewSuggestion,
  type LoanApplicationRecord,
  type LoanStatus,
} from "@/lib/graphql/loanOperations";
import { formatINR } from "@/lib/finance";

type LoanFilter = "ALL" | "REVIEW" | "APPROVED" | "REJECTED" | "DRAFTS";

type ActionState = {
  application: LoanApplicationRecord;
  status: Extract<LoanStatus, "APPROVED" | "REJECTED" | "UNDER_REVIEW">;
} | null;

interface AllApplicationsData {
  allApplications: LoanApplicationRecord[];
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function isReviewable(status: LoanStatus) {
  return (
    status === "UNDER_REVIEW" ||
    status === "ASSISTED_REVIEW" ||
    status === "PRE_APPROVED"
  );
}

function statusClasses(status: LoanStatus) {
  switch (status) {
    case "APPROVED":
      return "bg-emerald-100 text-emerald-800";
    case "REJECTED":
      return "bg-red-100 text-red-800";
    case "DRAFT_ASSISTED":
      return "bg-violet-100 text-violet-800";
    case "PRE_APPROVED":
      return "bg-emerald-100 text-emerald-800";
    default:
      return "bg-amber-100 text-amber-800";
  }
}

export function LoanApplicationsPanel() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<LoanFilter>("ALL");
  const [action, setAction] = useState<ActionState>(null);
  const [remarks, setRemarks] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState("");
  const [aiSuggestion, setAiSuggestion] = useState<AiReviewSuggestion | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const { data, loading, error, refetch } = useQuery<AllApplicationsData>(
    GET_ALL_APPLICATIONS,
    { fetchPolicy: "network-only" }
  );

  const [updateStatus, { loading: updating }] = useMutation<
    { updateLoanStatus: LoanApplicationRecord },
    {
      id: string;
      status: Extract<LoanStatus, "APPROVED" | "REJECTED" | "UNDER_REVIEW">;
      remarks?: string | null;
    }
  >(UPDATE_LOAN_STATUS);

  const [generateAiSuggestion, { loading: aiLoading }] = useLazyQuery<
    { generateLoanReviewSuggestion: AiReviewSuggestion },
    { id: string }
  >(GENERATE_LOAN_REVIEW_SUGGESTION, { fetchPolicy: "no-cache" });

  const applications = useMemo(
    () => data?.allApplications ?? [],
    [data?.allApplications]
  );

  const stats = useMemo(() => {
    return {
      total: applications.length,
      review: applications.filter((app) => isReviewable(app.status)).length,
      approved: applications.filter((app) => app.status === "APPROVED").length,
      rejected: applications.filter((app) => app.status === "REJECTED").length,
      volume: applications.reduce((sum, app) => sum + app.loanAmount, 0),
    };
  }, [applications]);

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesFilter =
        filter === "ALL" ||
        (filter === "REVIEW" && isReviewable(app.status)) ||
        (filter === "APPROVED" && app.status === "APPROVED") ||
        (filter === "REJECTED" && app.status === "REJECTED") ||
        (filter === "DRAFTS" && app.status === "DRAFT_ASSISTED");
      const matchesTerm =
        !term ||
        [
          app.fullName,
          app.panNumber,
          app.mobile,
          app.email,
          app.companyName,
          app.id,
          app.rmCode ?? "",
          app.adminRemarks ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(term);
      return matchesFilter && matchesTerm;
    });
  }, [applications, filter, searchTerm]);

  function copyResumeLink(id: string) {
    const url = `${window.location.origin}/apply?resumeId=${id}`;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        setCopiedId(id);
        setTimeout(() => setCopiedId(""), 2000);
      })
      .catch(() => undefined);
  }

  function openAction(
    application: LoanApplicationRecord,
    status: Extract<LoanStatus, "APPROVED" | "REJECTED" | "UNDER_REVIEW">
  ) {
    setAction({ application, status });
    setRemarks(application.adminRemarks ?? "");
    setActionError(null);
    setAiSuggestion(null);
    setAiError(null);
  }

  async function confirmAction() {
    if (!action) return;
    if (action.status === "REJECTED" && !remarks.trim()) {
      setActionError("Please add remarks explaining the rejection.");
      return;
    }

    setActionError(null);
    try {
      await updateStatus({
        variables: {
          id: action.application.id,
          status: action.status,
          remarks: remarks.trim() || null,
        },
      });
      setAction(null);
      setRemarks("");
      setAiSuggestion(null);
      setAiError(null);
      await refetch();
    } catch (mutationError) {
      setActionError(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to update loan application"
      );
    }
  }

  async function onGenerateAi() {
    if (!action) return;
    setAiError(null);
    try {
      const res = await generateAiSuggestion({ variables: { id: action.application.id } });
      const suggestion = res.data?.generateLoanReviewSuggestion ?? (res as unknown as { data?: Record<string, unknown> })?.data?.generateLoanReviewSuggestion as AiReviewSuggestion | undefined;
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
          <h2 className="text-lg font-extrabold text-slate-900">
            Loan Applications
          </h2>
          <p className="text-xs text-slate-500">
            Review submitted loans and record a manual approval or rejection.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: "Total", value: stats.total, classes: "text-slate-900" },
          { label: "Under Review", value: stats.review, classes: "text-amber-600" },
          { label: "Approved", value: stats.approved, classes: "text-emerald-600" },
          { label: "Rejected", value: stats.rejected, classes: "text-red-600" },
          { label: "Loan Volume", value: formatINR(stats.volume), classes: "text-[#004C8F]" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {stat.label}
            </p>
            <p className={`mt-2 text-xl font-extrabold ${stat.classes}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search applicant, PAN, company, RM code or reference..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#004C8F]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {([
            ["ALL", "All"],
            ["REVIEW", "Under Review"],
            ["APPROVED", "Approved"],
            ["REJECTED", "Rejected"],
            ["DRAFTS", "Drafts"],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === value
                  ? "bg-[#004C8F] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          Unable to load loan applications ({error.message}). Ensure the backend is
          running on port 8080.
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-[#004C8F] text-xs font-semibold uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3.5">Applicant</th>
                <th className="px-4 py-3.5">Journey</th>
                <th className="px-4 py-3.5 text-right">Income</th>
                <th className="px-4 py-3.5 text-right">Loan / EMI</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Decision</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {loading && applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-500">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#004C8F]" />
                    <p className="mt-2">Loading loan applications...</p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-500">
                    {applications.length === 0
                      ? "No loan applications yet."
                      : "No applications match your search/filter."}
                  </td>
                </tr>
              ) : (
                filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-blue-50/40">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{app.fullName}</p>
                      <p className="text-xs text-slate-500">
                        +91 {app.mobile} • {app.panNumber}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                        Ref: {app.id}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {formatDate(app.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          app.journeyMode === "ASSISTED"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {app.journeyMode === "ASSISTED" ? (
                          <UserCheck className="h-3.5 w-3.5" />
                        ) : null}
                        {app.journeyMode}
                        {app.rmCode ? ` • ${app.rmCode}` : ""}
                      </span>
                      {app.callbackRequested ? (
                        <p className="mt-1 text-[11px] font-semibold text-amber-700">
                          Callback requested
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium text-slate-800">
                      {formatINR(app.monthlyIncome)}
                      <p className="text-[11px] font-normal text-slate-500">
                        {app.employmentType === "SALARIED" ? "Salaried" : "Self-Employed"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900">
                      {formatINR(app.loanAmount)}
                      <p className="text-[11px] font-normal text-slate-500">
                        {app.tenureMonths}m • EMI {formatINR(app.emi, true)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${statusClasses(
                          app.status
                        )}`}
                      >
                        {app.status === "APPROVED" || app.status === "PRE_APPROVED" ? (
                          <BadgeCheck className="h-3.5 w-3.5" />
                        ) : app.status === "REJECTED" ? (
                          <XCircle className="h-3.5 w-3.5" />
                        ) : (
                          <Clock className="h-3.5 w-3.5" />
                        )}
                        {app.status}
                      </span>
                    </td>
                    <td className="max-w-[180px] px-4 py-3.5 text-xs text-slate-500">
                      {app.adminRemarks ?? "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {app.status === "DRAFT_ASSISTED" ? (
                          <button
                            type="button"
                            onClick={() => copyResumeLink(app.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#004C8F] hover:bg-blue-100"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            {copiedId === app.id ? "Copied" : "Copy Resume Link"}
                          </button>
                        ) : null}
                        {isReviewable(app.status) ? (
                          <>
                            <button
                              type="button"
                              onClick={() => openAction(app, "APPROVED")}
                              className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => openAction(app, "REJECTED")}
                              className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Reject
                            </button>
                          </>
                        ) : null}
                        {!isReviewable(app.status) && app.status !== "DRAFT_ASSISTED" ? (
                          <span className="text-[11px] font-semibold text-slate-400">
                            Decision recorded
                          </span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {action ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {action.status === "APPROVED"
                    ? "Approve loan application"
                    : action.status === "REJECTED"
                      ? "Reject loan application"
                      : "Keep loan application under review"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {action.application.fullName} • {formatINR(action.application.loanAmount)}
                </p>
                <p className="font-mono text-[11px] text-slate-400">
                  {action.application.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAction(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">AI review assist</p>
                  <p className="text-[11px] text-slate-500">Uses redacted fields only. Final decision stays with admin.</p>
                </div>
                <button
                  type="button"
                  onClick={onGenerateAi}
                  disabled={aiLoading || updating}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#004C8F] bg-white px-3 py-1.5 text-xs font-semibold text-[#004C8F] hover:bg-blue-50 disabled:opacity-60"
                >
                  {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BadgeCheck className="h-3.5 w-3.5" />}
                  {aiLoading ? "Generating..." : "Generate AI summary"}
                </button>
              </div>
              {aiError ? <p className="mt-2 text-xs font-medium text-red-600">{aiError}</p> : null}
              {aiSuggestion ? (
                <div className="mt-3 space-y-2 text-xs text-slate-700">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 font-semibold ${aiSuggestion.riskLevel === "HIGH" ? "bg-red-100 text-red-700" : aiSuggestion.riskLevel === "MEDIUM" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-700"}`}>
                      Risk: {aiSuggestion.riskLevel}
                    </span>
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 font-semibold text-slate-700">Suggest: {aiSuggestion.suggestedDecision}</span>
                    <span className="text-[10px] text-slate-400">{aiSuggestion.source}</span>
                  </div>
                  <p>{aiSuggestion.summary}</p>
                  {aiSuggestion.flags?.length ? (
                    <ul className="list-disc space-y-0.5 pl-4 text-slate-600">
                      {aiSuggestion.flags.map((f: string, i: number) => <li key={i}>{f}</li>)}
                    </ul>
                  ) : null}
                  <button type="button" onClick={() => setRemarks(aiSuggestion.suggestedRemarks || "")} className="font-semibold text-[#004C8F] underline underline-offset-2">
                    Use suggested remarks
                  </button>
                </div>
              ) : null}
            </div>

            <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Remarks {action.status === "REJECTED" ? "(required)" : "(optional)"}
            </label>
            <textarea
              value={remarks}
              onChange={(event) => setRemarks(event.target.value)}
              rows={3}
              maxLength={500}
              placeholder={
                action.status === "APPROVED"
                  ? "e.g. Income and KYC verified"
                  : action.status === "REJECTED"
                    ? "e.g. Income proof does not meet policy"
                    : "e.g. Need salary slip clarification / awaiting documents"
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#004C8F]"
            />

            {actionError ? (
              <p className="mt-2 text-xs font-medium text-red-600">{actionError}</p>
            ) : null}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
              <button
                type="button"
                onClick={() => setAction(null)}
                disabled={updating}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
              {action.status !== "UNDER_REVIEW" ? (
                <button
                  type="button"
                  onClick={() => setAction((prev) => (prev ? { ...prev, status: "UNDER_REVIEW" } : prev))}
                  disabled={updating}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-60"
                >
                  <Clock className="h-4 w-4" /> Keep Under Review
                </button>
              ) : null}
              <button
                type="button"
                onClick={confirmAction}
                disabled={updating}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${
                  action.status === "APPROVED"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : action.status === "REJECTED"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-amber-600 hover:bg-amber-700"
                }`}
              >
                {updating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Updating...
                  </>
                ) : action.status === "APPROVED" ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Confirm Approval
                  </>
                ) : action.status === "REJECTED" ? (
                  <>
                    <XCircle className="h-4 w-4" /> Confirm Rejection
                  </>
                ) : (
                  <>
                    <Clock className="h-4 w-4" /> Confirm Under Review
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
