"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import {
  CheckCircle2,
  Clock,
  Eye,
  Inbox,
  Loader2,
  RefreshCw,
  Search,
  X,
  XCircle,
} from "lucide-react";
import {
  ALL_SERVICE_REQUESTS,
  UPDATE_SERVICE_REQUEST_STATUS,
  type RequestStatus,
  type ServiceRequestRecord,
  type ServiceType,
} from "@/lib/graphql/serviceOperations";
import {
  SERVICE_CATALOG,
  getServiceByType,
  getServiceLabel,
} from "@/lib/serviceCatalog";

type ServiceFilter = "ALL" | ServiceType;

type ActionState = {
  request: ServiceRequestRecord;
  status: Extract<RequestStatus, "APPROVED" | "REJECTED">;
} | null;

interface AllServiceRequestsData {
  allServiceRequests: ServiceRequestRecord[];
}

function humanizeKey(key: string) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([a-zA-Z])(\d)/g, "$1 $2")
    .replace(/^./, (character) => character.toUpperCase());
}

function formatPayloadValue(key: string, value: unknown) {
  if (/pin/i.test(key)) return "••••";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function statusClasses(status: RequestStatus) {
  switch (status) {
    case "APPROVED":
      return "bg-emerald-100 text-emerald-800";
    case "REJECTED":
      return "bg-red-100 text-red-800";
    default:
      return "bg-amber-100 text-amber-800";
  }
}

export function ServiceRequestsPanel() {
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [details, setDetails] = useState<ServiceRequestRecord | null>(null);
  const [action, setAction] = useState<ActionState>(null);
  const [remarks, setRemarks] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, loading, error, refetch } = useQuery<AllServiceRequestsData>(
    ALL_SERVICE_REQUESTS,
    { fetchPolicy: "network-only" }
  );

  const [updateStatus, { loading: updating }] = useMutation<
    { updateServiceRequestStatus: ServiceRequestRecord },
    { id: string; status: RequestStatus; remarks?: string | null }
  >(UPDATE_SERVICE_REQUEST_STATUS);

  const requests = useMemo(
    () => data?.allServiceRequests ?? [],
    [data?.allServiceRequests]
  );

  const stats = useMemo(() => {
    const pending = requests.filter(
      (request) => request.status === "SUBMITTED"
    ).length;
    return {
      total: requests.length,
      pending,
      approved: requests.filter((request) => request.status === "APPROVED").length,
      rejected: requests.filter((request) => request.status === "REJECTED").length,
    };
  }, [requests]);

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return requests.filter((request) => {
      const matchesService =
        serviceFilter === "ALL" || request.serviceType === serviceFilter;
      const matchesTerm =
        !term ||
        [
          request.referenceNumber,
          request.customerName,
          request.mobile,
          request.customerId,
          request.adminRemarks ?? "",
          getServiceLabel(request.serviceType),
        ]
          .join(" ")
          .toLowerCase()
          .includes(term);
      return matchesService && matchesTerm;
    });
  }, [requests, serviceFilter, searchTerm]);

  function openAction(
    request: ServiceRequestRecord,
    status: Extract<RequestStatus, "APPROVED" | "REJECTED">
  ) {
    setAction({ request, status });
    setRemarks(request.adminRemarks ?? "");
    setActionError(null);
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
          id: action.request.id,
          status: action.status,
          remarks: remarks.trim() || null,
        },
      });
      setAction(null);
      setRemarks("");
      await refetch();
    } catch (mutationError) {
      setActionError(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to update request"
      );
    }
  }

  const detailsPayload = details
    ? (() => {
        try {
          return JSON.parse(details.payloadJson) as Record<string, unknown>;
        } catch {
          return null;
        }
      })()
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Insta Service Requests
          </h2>
          <p className="text-xs text-slate-500">
            Review, approve or reject customer service requests.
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

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Requests", value: stats.total, classes: "text-slate-900", icon: Inbox },
          { label: "Pending", value: stats.pending, classes: "text-amber-600", icon: Clock },
          { label: "Approved", value: stats.approved, classes: "text-emerald-600", icon: CheckCircle2 },
          { label: "Rejected", value: stats.rejected, classes: "text-red-600", icon: XCircle },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {stat.label}
              </p>
              <stat.icon className={`h-4 w-4 ${stat.classes}`} />
            </div>
            <p className={`mt-2 text-2xl font-extrabold ${stat.classes}`}>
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
            placeholder="Search by SRN, customer name, mobile or customer ID..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#004C8F]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setServiceFilter("ALL")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              serviceFilter === "ALL"
                ? "bg-[#004C8F] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All
          </button>
          {SERVICE_CATALOG.map((service) => (
            <button
              key={service.serviceType}
              type="button"
              onClick={() => setServiceFilter(service.serviceType)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                serviceFilter === service.serviceType
                  ? "bg-[#004C8F] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {service.shortTitle}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          Unable to load service requests ({error.message}). Sign in again if your
          session has expired.
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-[#004C8F] text-xs font-semibold uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3.5">SRN / Customer</th>
                <th className="px-4 py-3.5">Service Type</th>
                <th className="px-4 py-3.5">Mobile</th>
                <th className="px-4 py-3.5">Submitted</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {loading && requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-500">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#004C8F]" />
                    <p className="mt-2">Loading service requests...</p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <Inbox className="mx-auto h-8 w-8 text-slate-300" />
                    <p className="mt-2 text-sm font-semibold text-slate-600">
                      {requests.length === 0
                        ? "No service requests yet."
                        : "No requests match your filters."}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((request) => (
                  <tr key={request.id} className="hover:bg-blue-50/40">
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-bold text-[#004C8F]">
                        {request.referenceNumber}
                      </p>
                      <p className="mt-0.5 font-semibold text-slate-900">
                        {request.customerName}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Customer ID: {request.customerId}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-semibold text-slate-800">
                        {getServiceLabel(request.serviceType)}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {request.serviceType}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700">
                      +91 {request.mobile}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {new Date(request.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${statusClasses(
                          request.status
                        )}`}
                      >
                        {request.status}
                      </span>
                      {request.adminRemarks ? (
                        <p className="mt-1 max-w-[180px] truncate text-[11px] text-slate-400">
                          {request.adminRemarks}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetails(request)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => openAction(request, "APPROVED")}
                          disabled={request.status === "APPROVED"}
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => openAction(request, "REJECTED")}
                          disabled={request.status === "REJECTED"}
                          className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {details ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white shadow-xl sm:rounded-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#004C8F]">
                  {details.referenceNumber}
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  {getServiceByType(details.serviceType)?.title ??
                    details.serviceType}
                </h2>
                <p className="text-xs text-slate-500">
                  {details.customerName} • +91 {details.mobile} • {details.customerId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetails(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-5 py-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold ${statusClasses(
                    details.status
                  )}`}
                >
                  {details.status}
                </span>
                <span className="text-slate-400">
                  Submitted{" "}
                  {new Date(details.createdAt).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">
                    Submitted Payload
                  </p>
                </div>
                {detailsPayload ? (
                  <dl className="divide-y divide-slate-100">
                    {Object.entries(detailsPayload).map(([key, value]) => (
                      <div
                        key={key}
                        className="flex items-start justify-between gap-4 px-4 py-2.5 text-sm"
                      >
                        <dt className="text-slate-500">{humanizeKey(key)}</dt>
                        <dd className="max-w-[60%] break-words text-right font-semibold text-slate-800">
                          {formatPayloadValue(key, value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <pre className="max-h-64 overflow-auto px-4 py-3 text-xs text-slate-600">
                    {details.payloadJson}
                  </pre>
                )}
              </div>

              {details.adminRemarks ? (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Admin Remarks
                  </p>
                  <p className="mt-1 text-sm text-slate-700">{details.adminRemarks}</p>
                </div>
              ) : null}
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-slate-200 px-5 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDetails(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const request = details;
                  setDetails(null);
                  openAction(request, "APPROVED");
                }}
                disabled={details.status === "APPROVED"}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" /> Approve
              </button>
              <button
                type="button"
                onClick={() => {
                  const request = details;
                  setDetails(null);
                  openAction(request, "REJECTED");
                }}
                disabled={details.status === "REJECTED"}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <XCircle className="h-4 w-4" /> Reject
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {action ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {action.status === "APPROVED" ? "Approve request" : "Reject request"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {action.request.referenceNumber} •{" "}
                  {getServiceLabel(action.request.serviceType)}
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
                  ? "e.g. Verified and processed"
                  : "e.g. KYC document does not match records"
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#004C8F]"
            />

            {actionError ? (
              <p className="mt-2 text-xs font-medium text-red-600">{actionError}</p>
            ) : null}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setAction(null)}
                disabled={updating}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmAction}
                disabled={updating}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${
                  action.status === "APPROVED"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-red-600 hover:bg-red-700"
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
                ) : (
                  <>
                    <XCircle className="h-4 w-4" /> Confirm Rejection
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
