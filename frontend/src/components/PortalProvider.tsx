"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useLazyQuery } from "@apollo/client";
import { CheckCircle2, Clock, Loader2, Search, X, XCircle } from "lucide-react";
import { GET_APPLICATION, type LoanApplicationRecord } from "@/lib/graphql/loanOperations";
import { TRACK_SERVICE_REQUEST, type ServiceRequestRecord } from "@/lib/graphql/serviceOperations";
import { TRACK_JOURNEY_BY_SRN, type ServiceJourney } from "@/lib/graphql/journeyOperations";
import { useCustomer } from "@/components/CustomerProvider";
import { getServiceLabel } from "@/lib/serviceCatalog";
import { formatINR } from "@/lib/finance";

type TrackResult =
  | { kind: "service"; record: ServiceRequestRecord }
  | { kind: "journey"; record: ServiceJourney }
  | { kind: "loan"; record: LoanApplicationRecord }
  | { kind: "not-found" };

interface PortalContextValue {
  serviceQuery: string;
  setServiceQuery: (value: string) => void;
  openTrack: (initialReference?: string) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

function statusTone(status: string) {
  if (status === "APPROVED") return "bg-emerald-100 text-emerald-800";
  if (status === "REJECTED") return "bg-red-100 text-red-800";
  return "bg-amber-100 text-amber-800";
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function PortalProvider({ children }: { children: ReactNode }) {
  const { customer } = useCustomer();
  const [serviceQuery, setServiceQuery] = useState("");
  const [trackOpen, setTrackOpen] = useState(false);
  const [reference, setReference] = useState("");
  const [result, setResult] = useState<TrackResult | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [trackService, { loading: serviceLoading }] = useLazyQuery<{ trackServiceRequest: ServiceRequestRecord | null }>(TRACK_SERVICE_REQUEST, { fetchPolicy: "network-only" });
  const [trackJourney, { loading: journeyLoading }] = useLazyQuery<{ trackJourneyBySrn: ServiceJourney | null }>(TRACK_JOURNEY_BY_SRN, { fetchPolicy: "network-only" });
  const [getApplication, { loading: loanLoading }] = useLazyQuery<{ getApplication: LoanApplicationRecord | null }>(GET_APPLICATION, { fetchPolicy: "network-only" });

  const loading = serviceLoading || journeyLoading || loanLoading;

  const openTrack = useCallback((initialReference?: string) => {
    if (initialReference) setReference(initialReference);
    setTrackOpen(true);
    setResult(null);
    setLookupError(customer ? null : "Please sign in to track your requests.");
  }, [customer]);

  async function handleTrack(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!customer) { setLookupError("Please sign in to track your requests."); return; }
    const value = reference.trim();
    if (!value) { setLookupError("Enter an SRN or loan application ID."); return; }
    setLookupError(null); setResult(null);
    try {
      if (value.toUpperCase().startsWith("SRN-")) {
        const srn = value.toUpperCase();
        const [journeyRes, serviceRes] = await Promise.all([
          trackJourney({ variables: { srnNumber: srn } }),
          trackService({ variables: { referenceNumber: srn } }),
        ]);
        const journey = journeyRes.data?.trackJourneyBySrn;
        const service = serviceRes.data?.trackServiceRequest;
        if (journey) setResult({ kind: "journey", record: journey });
        else if (service) setResult({ kind: "service", record: service });
        else setResult({ kind: "not-found" });
      } else {
        const { data, error } = await getApplication({ variables: { id: value } });
        if (error) throw error;
        const record = data?.getApplication;
        setResult(record ? { kind: "loan", record } : { kind: "not-found" });
      }
    } catch (error) {
      setLookupError(error instanceof Error ? error.message : "Unable to track this request.");
    }
  }

  const contextValue = useMemo(
    () => ({ serviceQuery, setServiceQuery, openTrack }),
    [serviceQuery, openTrack]
  );

  return (
    <PortalContext.Provider value={contextValue}>
      {children}

      {trackOpen ? (
        <div
          className="fixed inset-0 z-[70] flex justify-end bg-slate-950/50"
          role="presentation"
          onClick={() => setTrackOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="track-request-title"
            className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-[#004C8F] px-5 py-5 text-white">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200">
                  HDFC Bank
                </p>
                <h2 id="track-request-title" className="mt-1 text-lg font-bold">
                  Track Request
                </h2>
                <p className="mt-1 text-xs text-blue-100">
                  Use your service SRN or loan application ID.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTrackOpen(false)}
                className="rounded-lg p-1.5 text-blue-100 hover:bg-white/10 hover:text-white"
                aria-label="Close track request"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleTrack} className="border-b border-slate-200 p-5">
              <label
                htmlFor="track-reference"
                className="text-xs font-bold uppercase tracking-wide text-slate-600"
              >
                Reference ID
              </label>
              <div className="mt-2 flex gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="track-reference"
                    value={reference}
                    onChange={(event) => setReference(event.target.value)}
                    placeholder="SRN-2026-ABC123 or loan ID"
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#004C8F]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#ED232A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#D11920] disabled:opacity-60"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Track
                </button>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">
                Service requests begin with <span className="font-mono">SRN-</span>.
                Loan applications use the ID shown on your receipt.
              </p>
              {lookupError ? (
                <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {lookupError}
                </p>
              ) : null}
            </form>

            <div className="flex-1 p-5">
              {!result ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
                  <Search className="mx-auto h-7 w-7 text-slate-300" />
                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    No reference entered
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Enter a reference ID above to see the latest status.
                  </p>
                </div>
              ) : null}

              {result?.kind === "not-found" ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-6 text-center">
                  <Search className="mx-auto h-7 w-7 text-amber-500" />
                  <p className="mt-3 text-sm font-semibold text-amber-900">
                    No matching request found
                  </p>
                  <p className="mt-1 text-xs text-amber-800">
                    Check the reference ID and try again.
                  </p>
                </div>
              ) : null}

              {result?.kind === "journey" ? (
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#004C8F]">{result.record.srnNumber}</p>
                      <h3 className="mt-1 text-base font-bold text-slate-900">{getServiceLabel(result.record.serviceType)}</h3>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusTone(result.record.status)}`}>{result.record.status}</span>
                  </div>
                  <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-sm">
                    <div className="flex justify-between gap-4"><dt className="text-slate-500">Customer</dt><dd className="font-semibold text-slate-800">{result.record.userName}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-slate-500">Updated</dt><dd className="text-right text-slate-700">{result.record.updatedAt ? formatDate(result.record.updatedAt) : "—"}</dd></div>
                    {result.record.expiresAt ? <div className="flex justify-between gap-4"><dt className="text-slate-500">Link expiry</dt><dd className="text-right text-slate-700">{formatDate(result.record.expiresAt)}</dd></div> : null}
                    {result.record.adminRemarks ? <div className="rounded-lg bg-slate-50 px-3 py-2"><dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Bank remarks</dt><dd className="mt-1 text-xs text-slate-700">{result.record.adminRemarks}</dd></div> : null}
                  </dl>
                </div>
              ) : null}

              {result?.kind === "service" ? (
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#004C8F]">{result.record.referenceNumber}</p>
                      <h3 className="mt-1 text-base font-bold text-slate-900">{getServiceLabel(result.record.serviceType)}</h3>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusTone(result.record.status)}`}>{result.record.status}</span>
                  </div>
                  <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-sm">
                    <div className="flex justify-between gap-4"><dt className="text-slate-500">Customer</dt><dd className="font-semibold text-slate-800">{result.record.customerName}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-slate-500">Submitted</dt><dd className="text-right text-slate-700">{formatDate(result.record.createdAt)}</dd></div>
                    {result.record.adminRemarks ? <div className="rounded-lg bg-slate-50 px-3 py-2"><dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Bank remarks</dt><dd className="mt-1 text-xs text-slate-700">{result.record.adminRemarks}</dd></div> : null}
                  </dl>
                </div>
              ) : null}

              {result?.kind === "loan" ? (
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#004C8F]">
                        {result.record.id.slice(0, 8).toUpperCase()}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-slate-900">
                        {result.record.fullName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        XpressWay Personal Loan
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusTone(
                        result.record.status
                      )}`}
                    >
                      {result.record.status}
                    </span>
                  </div>
                  <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Loan amount</dt>
                      <dd className="font-semibold text-slate-800">
                        {formatINR(result.record.loanAmount)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Monthly EMI</dt>
                      <dd className="font-semibold text-[#004C8F]">
                        {formatINR(result.record.emi, true)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Submitted</dt>
                      <dd className="text-right text-slate-700">
                        {formatDate(result.record.createdAt)}
                      </dd>
                    </div>
                    {result.record.adminRemarks ? (
                      <div className="rounded-lg bg-slate-50 px-3 py-2">
                        <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                          Bank remarks
                        </dt>
                        <dd className="mt-1 text-xs text-slate-700">
                          {result.record.adminRemarks}
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                </div>
              ) : null}
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Status is updated by HDFC Bank staff after review.
              </div>
              <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
                {result?.kind === "loan" &&
                (result.record.status === "UNDER_REVIEW" ||
                  result.record.status === "ASSISTED_REVIEW") ? (
                  <>
                    <Clock className="h-3.5 w-3.5 text-amber-600" />
                    Your application is currently under bank review.
                  </>
                ) : null}
                {result?.kind === "service" &&
                result.record.status === "REJECTED" ? (
                  <>
                    <XCircle className="h-3.5 w-3.5 text-red-600" />
                    Please contact support if you need help with this decision.
                  </>
                ) : null}
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const value = useContext(PortalContext);
  if (!value) {
    throw new Error("usePortal must be used within PortalProvider");
  }
  return value;
}
