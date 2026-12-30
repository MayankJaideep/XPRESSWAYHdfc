"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@apollo/client";
import { AlertTriangle, CheckCircle2, Clock, Loader2, ShieldX } from "lucide-react";
import { ACCESS_RESUME_LINK, type ResumeJourneyPayload } from "@/lib/graphql/journeyOperations";
import { InstaServiceJourney } from "@/components/insta/InstaServiceJourney";
import { LoanResumeFlow } from "@/components/LoanResumeFlow";
import { InstaServiceShell } from "@/components/InstaServiceShell";
import { useCustomer } from "@/components/CustomerProvider";
import { CustomerAuthForm } from "@/components/customer/CustomerAuthForm";
import { debitCardPinSchema, debitCardPinFields, debitCardPinDefaults } from "@/components/forms/debit-card-pin";
import { debitCardHotlistSchema, debitCardHotlistFields, debitCardHotlistDefaults } from "@/components/forms/debit-card-hotlist";
import { chequeBookSchema, chequeBookFields, chequeBookDefaults } from "@/components/forms/cheque-book";
import { addressChangeSchema, addressChangeFields, addressChangeDefaults } from "@/components/forms/address-change";
import { updatePanSchema, updatePanFields, updatePanDefaults } from "@/components/forms/update-pan";
import { aepsControlSchema, aepsControlFields, aepsControlDefaults } from "@/components/forms/aeps-control";
import { getServiceByType } from "@/lib/serviceCatalog";
import type { ZodTypeAny } from "zod";
import type { ServiceFieldDef } from "@/components/forms/types";

const CONFIG: Record<string, { schema: ZodTypeAny; fields: ServiceFieldDef[]; defaults: Record<string, unknown> }> = {
  DEBIT_CARD_PIN: { schema: debitCardPinSchema, fields: debitCardPinFields, defaults: debitCardPinDefaults },
  DEBIT_CARD_HOTLIST: { schema: debitCardHotlistSchema, fields: debitCardHotlistFields, defaults: debitCardHotlistDefaults },
  CHEQUE_BOOK: { schema: chequeBookSchema, fields: chequeBookFields, defaults: chequeBookDefaults },
  ADDRESS_CHANGE: { schema: addressChangeSchema, fields: addressChangeFields, defaults: addressChangeDefaults },
  UPDATE_PAN: { schema: updatePanSchema, fields: updatePanFields, defaults: updatePanDefaults },
  AEPS_CONTROL: { schema: aepsControlSchema, fields: aepsControlFields, defaults: aepsControlDefaults },
};

function formatCountdown(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function ResumePage() {
  const { customer, ready } = useCustomer();
  const params = useParams<{ token: string }>();
  const token = typeof params?.token === "string" ? params.token : "";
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

  const expired = useMemo(() => {
    if (error?.message?.toLowerCase().includes("expired") || error?.message?.toLowerCase().includes("disabled")) return true;
    if (journey?.status === "LINK_DISABLED") return true;
    if (remaining !== null && remaining <= 0 && journey && !["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(journey.status)) return true;
    return false;
  }, [error, journey, remaining]);

  if (!ready) return <InstaServiceShell title="Resume Journey" subtitle="Validating your continuation link."><div className="py-12 text-center text-sm text-slate-500"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />Loading...</div></InstaServiceShell>;
  if (!customer) return <InstaServiceShell title="Resume Journey" subtitle="Sign in to resume your saved request."><div className="mx-auto max-w-md"><CustomerAuthForm /></div></InstaServiceShell>;
  if (loading) return <InstaServiceShell title="Resume Journey" subtitle="Validating your continuation link."><div className="py-12 text-center text-sm text-slate-500"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />Validating continuation link...</div></InstaServiceShell>;

  if (error && !journey) {
    const msg = error.message || "Invalid or non-existent banking link";
    const isExpired = msg.toLowerCase().includes("expired") || msg.toLowerCase().includes("disabled");
    return <InstaServiceShell title={isExpired ? "Session Expired" : "Invalid Link"} subtitle="Continuation link status"><div className={`mx-auto max-w-xl rounded-xl border p-8 text-center ${isExpired ? "border-red-200 bg-red-50" : "border-slate-200 bg-white"}`}>{isExpired ? <ShieldX className="mx-auto h-12 w-12 text-red-600" /> : <AlertTriangle className="mx-auto h-12 w-12 text-amber-500" />}<p className="mt-3 text-sm text-slate-700">{isExpired ? "This continuation link has been disabled due to inactivity. Please initiate a new request or contact your Relationship Manager." : msg}</p></div></InstaServiceShell>;
  }
  if (!journey) return null;

  if (["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"].includes(journey.status) || journey.tokenUsed) {
    return <InstaServiceShell title="Request Already Submitted" subtitle="This journey has been completed."><div className="mx-auto max-w-xl rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" /><p className="mt-3 text-sm text-slate-700">SRN <span className="font-mono font-bold text-[#004B8D]">{journey.srnNumber}</span> — {journey.status}</p></div></InstaServiceShell>;
  }
  if (expired) {
    return <InstaServiceShell title="Session Expired" subtitle="Continuation link is no longer active."><div className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 p-8 text-center"><ShieldX className="mx-auto h-12 w-12 text-red-600" /><p className="mt-3 text-sm text-slate-700">This continuation link has been disabled due to inactivity. Please initiate a new request or contact your Relationship Manager.</p><p className="mt-2 font-mono text-xs text-slate-500">SRN: {journey.srnNumber}</p></div></InstaServiceShell>;
  }

  if (journey.serviceType === "PERSONAL_LOAN") return <LoanResumeFlow token={token} />;

  const config = CONFIG[journey.serviceType];
  const serviceMeta = getServiceByType(journey.serviceType);
  if (!config || !serviceMeta) return <InstaServiceShell title="Resume Journey" subtitle=""><p className="text-sm text-slate-600">This service type cannot be resumed here.</p></InstaServiceShell>;

  let parsedData: Record<string, unknown> = {};
  try { parsedData = journey.formDataJson ? JSON.parse(journey.formDataJson) : {}; } catch { parsedData = {}; }
  for (const key of ["cardNumber", "panNumber", "mobile", "newPin", "confirmPin"]) {
    const value = parsedData[key];
    if (typeof value === "string" && /[*X•]/.test(value)) delete parsedData[key];
  }

  return (
    <div>
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-xs font-medium text-amber-900">
        <Clock className="mr-1 inline h-3.5 w-3.5" /> Secure continuation link active • SRN <span className="font-mono font-bold">{journey.srnNumber}</span> • Expires in {formatCountdown(remaining ?? journey.remainingSeconds)}
      </div>
      <InstaServiceJourney
        serviceType={journey.serviceType}
        schema={config.schema}
        fields={config.fields}
        defaultValues={{ ...config.defaults, ...parsedData }}
        title={serviceMeta.title}
        description={serviceMeta.description}
        resumeToken={token}
        resumeExpiresAt={journey.expiresAt ?? undefined}
        initialSrn={journey.srnNumber}
        initialAuth={{ mobile: journey.mobile, customerId: journey.customerId || "", idType: journey.customerId ? "CUSTOMER_ID" : "DOB" }}
      />
    </div>
  );
}
