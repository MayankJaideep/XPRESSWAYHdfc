"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Path, type Resolver } from "react-hook-form";
import type { ZodTypeAny } from "zod";
import { Check, CheckCircle2, Clock, Copy, Link2, Loader2, Save, X } from "lucide-react";
import { InstaServiceShell } from "@/components/InstaServiceShell";
import { CustomerAuthFlow, type InstaAuthData } from "@/components/insta/CustomerAuthFlow";
import { CHECKLISTS } from "@/components/insta/checklists";
import type { ServiceFieldDef } from "@/components/forms/types";
import { getServiceByType } from "@/lib/serviceCatalog";
import { SAVE_DRAFT_JOURNEY, type ResumeLinkPayload } from "@/lib/graphql/journeyOperations";
import { SUBMIT_SERVICE_REQUEST, type ServiceRequestRecord, type ServiceType } from "@/lib/graphql/serviceOperations";
import { useCustomer } from "@/components/CustomerProvider";
import { CustomerAuthForm } from "@/components/customer/CustomerAuthForm";

interface Props {
  serviceType: ServiceType;
  schema: ZodTypeAny;
  fields: ServiceFieldDef[];
  defaultValues: Record<string, unknown>;
  title?: string;
  description?: string;
  resumeToken?: string;
  resumeExpiresAt?: string;
  initialSrn?: string;
  initialAuth?: Partial<InstaAuthData>;
}

function formatValue(field: ServiceFieldDef, value: unknown) {
  if (field.type === "password") return "••••";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value === null || value === undefined || value === "") return "—";
  if (field.type === "select" || field.type === "radio") return field.options?.find((o) => o.value === value)?.label ?? String(value);
  return String(value);
}

export function InstaServiceJourney({
  serviceType, schema, fields, defaultValues, title, description, resumeToken, resumeExpiresAt, initialSrn, initialAuth,
}: Props) {
  const meta = getServiceByType(serviceType);
  const { customer, ready } = useCustomer();
  const [auth, setAuth] = useState<InstaAuthData | null>(initialAuth?.mobile ? { mobile: initialAuth.mobile!, idType: initialAuth.idType ?? "DOB", dob: initialAuth.dob ?? "", customerId: initialAuth.customerId ?? "" } : null);
  const [receipt, setReceipt] = useState<ServiceRequestRecord | null>(null);
  const [draftLink, setDraftLink] = useState<ResumeLinkPayload | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const form = useForm<Record<string, unknown>>({
    resolver: zodResolver(schema) as unknown as Resolver<Record<string, unknown>>,
    mode: "onTouched",
    defaultValues,
  });

  const [submitRequest, { loading: submitting, error: submitError }] = useMutation<{ submitServiceRequest: ServiceRequestRecord }>(SUBMIT_SERVICE_REQUEST);
  const [saveDraft, { loading: savingDraft }] = useMutation<{ saveDraftJourney: ResumeLinkPayload }>(SAVE_DRAFT_JOURNEY);

  const checklist = CHECKLISTS[serviceType] ?? CHECKLISTS.UPDATE_PAN;
  const shellTitle = title ?? meta?.title ?? "Insta Service";
  const shellSubtitle = description ?? meta?.description ?? "";

  function renderField(field: ServiceFieldDef) {
    const name = field.name as Path<Record<string, unknown>>;
    const reg = form.register(name);
    const error = (form.formState.errors as Record<string, { message?: string } | undefined>)[field.name];
    const cls = `w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition ${error ? "border-red-500" : "border-slate-300 focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"} ${field.uppercase ? "uppercase" : ""}`;

    if (field.type === "checkbox") {
      return (
        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-sm text-slate-700">
          <input type="checkbox" {...reg} className="mt-0.5 h-4 w-4 shrink-0 accent-[#1D4ED8]" />
          <span>{field.label}{field.helper ? <span className="mt-0.5 block text-[11px] text-slate-500">{field.helper}</span> : null}</span>
        </label>
      );
    }
    if (field.type === "radio") {
      return (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">{field.label}</label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {field.options?.map((o) => (
              <label key={o.value} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm hover:border-[#1D4ED8]/50">
                <input type="radio" value={o.value} {...reg} className="h-4 w-4 accent-[#1D4ED8]" /> {o.label}
              </label>
            ))}
          </div>
          {error?.message ? <p className="mt-1 text-xs text-red-600">{error.message}</p> : null}
        </div>
      );
    }
    return (
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">{field.label}</label>
        <div className="mt-1.5">
          {field.type === "select" ? (
            <select {...reg} className={cls}>{field.placeholder ? <option value="">{field.placeholder}</option> : null}{field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
          ) : field.type === "textarea" ? (
            <textarea rows={field.rows ?? 3} maxLength={field.maxLength} placeholder={field.placeholder} {...reg} className={cls} />
          ) : field.prefix ? (
            <div className="flex"><span className="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-600">{field.prefix}</span><input type={field.type} inputMode={field.inputMode} maxLength={field.maxLength} placeholder={field.placeholder} {...reg} className={`${cls} rounded-l-none`} /></div>
          ) : (
            <input type={field.type} inputMode={field.inputMode} maxLength={field.maxLength} placeholder={field.placeholder} {...reg} className={cls} />
          )}
        </div>
        {field.helper ? <p className="mt-1 text-[11px] text-slate-500">{field.helper}</p> : null}
        {error?.message ? <p className="mt-1 text-xs text-red-600">{error.message}</p> : null}
      </div>
    );
  }

  async function handleSaveDraft() {
    if (!auth) return;
    setDraftError(null);
    const values = form.getValues();
    try {
      const res = await saveDraft({
        variables: {
          input: {
            serviceType,
            userName: customer?.fullName || "HDFC Customer",
            mobile: auth.mobile,
            customerId: auth.idType === "CUSTOMER_ID" ? auth.customerId : (customer?.id || "GUEST"),
            panNumber: typeof values.panNumber === "string" ? values.panNumber : undefined,
            formDataJson: JSON.stringify({ ...values, authDob: auth.idType === "DOB" ? auth.dob : undefined }),
            existingSrn: initialSrn || undefined,
          },
        },
      });
      if (res.data?.saveDraftJourney) setDraftLink(res.data.saveDraftJourney);
    } catch (e) {
      setDraftError(e instanceof Error ? e.message : "Unable to save draft");
    }
  }

  async function onSubmit(values: Record<string, unknown>) {
    if (!auth) return;
    const result = await submitRequest({
      variables: {
        input: {
          serviceType,
          customerName: customer?.fullName || "HDFC Customer",
          mobile: auth.mobile,
          customerId: auth.idType === "CUSTOMER_ID" ? auth.customerId : (customer?.id || "GUEST"),
          payloadJson: JSON.stringify({ ...values, authDob: auth.idType === "DOB" ? auth.dob : undefined }),
        },
      },
    });
    const submitted = result.data?.submitServiceRequest;
    if (submitted) { setReceipt(submitted); window.scrollTo({ top: 0, behavior: "smooth" }); }
  }

  function copyText(text: string) {
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => {});
  }

  if (!ready) return <InstaServiceShell title={shellTitle} subtitle={shellSubtitle}><div className="py-12 text-center text-sm text-slate-500"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />Loading...</div></InstaServiceShell>;
  if (!customer) return (
    <InstaServiceShell title={shellTitle} subtitle={shellSubtitle}>
      <div className="mx-auto max-w-md"><p className="mb-4 text-center text-sm text-slate-600">Please sign in to continue with this service.</p><CustomerAuthForm /></div>
    </InstaServiceShell>
  );

  if (receipt) {
    const payload = (() => { try { return JSON.parse(receipt.payloadJson) as Record<string, unknown>; } catch { return {}; } })();
    return (
      <InstaServiceShell title={shellTitle} subtitle={shellSubtitle}>
        <div className="mx-auto max-w-2xl">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 flex items-start gap-3">
            <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" />
            <div><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Request Submitted</p><h2 className="text-xl font-extrabold text-slate-900">{shellTitle}</h2><p className="text-sm text-slate-600">Your request has been received and queued for processing.</p></div>
          </div>
          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-4 flex items-center justify-between gap-3">
            <div><p className="text-[11px] uppercase tracking-wider text-slate-500">Service Request Reference Number (SRN)</p><p className="font-mono text-lg font-extrabold text-[#004B8D]">{receipt.referenceNumber}</p><p className="text-xs text-slate-500">{new Date(receipt.createdAt).toLocaleString("en-IN")}</p></div>
            <button type="button" onClick={() => copyText(receipt.referenceNumber)} className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#004B8D]">{copied ? <><Check className="inline h-3.5 w-3.5" /> Copied</> : <><Copy className="inline h-3.5 w-3.5" /> Copy SRN</>}</button>
          </div>
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
            <div className="bg-slate-50 px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#004B8D]">Submitted Details</div>
            <dl className="divide-y divide-slate-100">
              <div className="flex justify-between gap-4 px-4 py-2.5 text-sm"><dt className="text-slate-500">Mobile</dt><dd className="font-semibold">+91 {receipt.mobile}</dd></div>
              {fields.map((f) => <div key={f.name} className="flex justify-between gap-4 px-4 py-2.5 text-sm"><dt className="text-slate-500">{f.label}</dt><dd className="max-w-[60%] text-right font-semibold text-slate-800">{formatValue(f, payload[f.name])}</dd></div>)}
            </dl>
          </div>
        </div>
      </InstaServiceShell>
    );
  }

  return (
    <InstaServiceShell title={shellTitle} subtitle={shellSubtitle}>
      {!auth ? (
        <CustomerAuthFlow checklist={checklist} onVerified={setAuth} />
      ) : (
        <div className="mx-auto max-w-2xl">
          <div className="mb-6 flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4" /> Customer authenticated: +91 XXXXXX{auth.mobile.slice(-4)}
          </div>
          {resumeExpiresAt ? <p className="mb-4 text-xs text-amber-700"><Clock className="inline h-3.5 w-3.5" /> Resume link expires: {new Date(resumeExpiresAt).toLocaleString("en-IN")}</p> : null}
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {fields.map((field) => <div key={field.name} className={field.colSpan === 2 ? "sm:col-span-2" : ""}>{renderField(field)}</div>)}
            </div>
            {submitError ? <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{submitError.message}</div> : null}
            {draftError ? <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">{draftError}</div> : null}
            <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
              <button type="button" onClick={handleSaveDraft} disabled={savingDraft} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#1D4ED8] bg-white px-5 py-3 text-sm font-semibold text-[#1D4ED8] hover:bg-blue-50 disabled:opacity-60">
                {savingDraft ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Draft &amp; Get Continuation Link
              </button>
              <button type="submit" disabled={submitting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-7 py-3 text-sm font-semibold text-white hover:bg-[#18478C] disabled:opacity-60">
                {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Submitting...</> : <>Submit Request <CheckCircle2 className="h-4 w-4" /></>}
              </button>
            </div>
          </form>
        </div>
      )}

      {draftLink ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-[#004B8D]">Draft Saved</p><h3 className="text-lg font-bold text-slate-900">Continuation link generated</h3></div><button type="button" onClick={() => setDraftLink(null)} className="rounded p-1 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button></div>
            <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div><p className="text-[11px] uppercase tracking-wider text-slate-500">SRN Number</p><p className="font-mono font-bold text-[#004B8D]">{draftLink.srnNumber}</p></div>
              <div><p className="text-[11px] uppercase tracking-wider text-slate-500">Resume Link</p><p className="break-all text-slate-800">{draftLink.resumeUrl}</p></div>
              <div><p className="text-[11px] uppercase tracking-wider text-slate-500">Expires At</p><p className="font-semibold text-amber-700">{new Date(draftLink.expiresAt).toLocaleString("en-IN")}</p></div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => copyText(draftLink.resumeUrl)} className="inline-flex items-center gap-2 rounded-lg border border-[#1D4ED8] px-4 py-2 text-sm font-semibold text-[#1D4ED8]"><Link2 className="h-4 w-4" />{copied ? "Copied" : "Copy Link"}</button>
              <button type="button" onClick={() => setDraftLink(null)} className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white">Done</button>
            </div>
          </div>
        </div>
      ) : null}
    </InstaServiceShell>
  );
}
