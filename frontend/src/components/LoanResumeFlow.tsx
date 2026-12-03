"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { AlertTriangle, CheckCircle2, Clock, Loader2, ShieldX } from "lucide-react";
import { ACCESS_RESUME_LINK, type ResumeJourneyPayload } from "@/lib/graphql/journeyOperations";
import { XpressForm } from "./XpressForm";

function formatCountdown(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function LoanResumeFlow({ token }: { token: string }) {
  const { data, loading, error } = useQuery<{ accessResumeLink: ResumeJourneyPayload }>(ACCESS_RESUME_LINK, {
    variables: { token }, skip: !token, fetchPolicy: "network-only",
  });
  const journey = data?.accessResumeLink;
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => { if (journey?.remainingSeconds != null) setRemaining(journey.remainingSeconds); }, [journey?.remainingSeconds]);
  useEffect(() => {
    if (remaining == null || remaining <= 0) return;
    const t = setInterval(() => setRemaining((r) => (r == null ? r : Math.max(0, r - 1))), 1000);
    return () => clearInterval(t);
  }, [remaining]);

  if (loading) return <div className="mx-auto flex max-w-3xl items-center justify-center px-4 py-24 text-sm text-slate-500"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Validating continuation link...</div>;

  if (error && !journey) {
    const msg = error.message || "Invalid or non-existent banking link";
    const isExpired = msg.toLowerCase().includes("expired") || msg.toLowerCase().includes("disabled");
    return (
      <div className="mx-auto max-w-2xl px-4 py-16"><div className={`rounded-2xl border p-8 text-center ${isExpired ? "border-red-200 bg-red-50" : "border-slate-200 bg-white"}`}>
        {isExpired ? <ShieldX className="mx-auto h-12 w-12 text-red-600" /> : <AlertTriangle className="mx-auto h-12 w-12 text-amber-500" />}
        <h1 className="mt-4 text-xl font-extrabold text-slate-900">{isExpired ? "Session Expired" : "Invalid Link"}</h1>
        <p className="mt-2 text-sm text-slate-600">{isExpired ? "This continuation link has been disabled due to inactivity. Please initiate a new request or contact your Relationship Manager." : msg}</p>
      </div></div>
    );
  }
  if (!journey) return null;

  if (["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"].includes(journey.status) || journey.tokenUsed) {
    return <div className="mx-auto max-w-2xl px-4 py-16"><div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" /><h1 className="mt-4 text-xl font-extrabold text-slate-900">Request Already Submitted</h1><p className="mt-2 text-sm text-slate-600">This request has already been completed under SRN <span className="font-mono font-bold text-[#004C8F]">{journey.srnNumber}</span>.</p><p className="mt-1 text-xs text-slate-500">Status: {journey.status}</p></div></div>;
  }

  const expired = journey.status === "LINK_DISABLED" || (remaining !== null && remaining <= 0);
  if (expired) {
    return <div className="mx-auto max-w-2xl px-4 py-16"><div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center"><ShieldX className="mx-auto h-12 w-12 text-red-600" /><h1 className="mt-4 text-xl font-extrabold text-slate-900">Session Expired</h1><p className="mt-2 text-sm text-slate-600">This continuation link has been disabled due to inactivity. Please initiate a new request or contact your Relationship Manager.</p><p className="mt-2 font-mono text-xs text-slate-500">SRN: {journey.srnNumber}</p></div></div>;
  }

  let parsedData: Record<string, unknown> = {};
  try { parsedData = journey.formDataJson ? JSON.parse(journey.formDataJson) : {}; } catch { parsedData = {}; }

  return (
    <div>
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-3">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-amber-900"><span className="font-bold">Secure continuation link active.</span> SRN <span className="font-mono font-bold">{journey.srnNumber}</span>{journey.panMasked ? <span className="ml-2">PAN: {journey.panMasked}</span> : null}</div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900"><Clock className="h-3.5 w-3.5" /> Link expires in {formatCountdown(remaining ?? journey.remainingSeconds)}</div>
        </div>
      </div>
      <XpressForm resumeJourney={{ ...journey, formData: parsedData }} resumeToken={token} />
    </div>
  );
}
