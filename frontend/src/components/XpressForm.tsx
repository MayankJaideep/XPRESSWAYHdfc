"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLazyQuery, useMutation } from "@apollo/client";
import {
  ArrowLeft, ArrowRight, Briefcase, Building2, Calculator, Check, CheckCircle2, Clock, Copy,
  CreditCard, Headset, IndianRupee, Link2, Loader2, Mail, Pencil, Phone, Save, ShieldCheck, Sparkles, User,
} from "lucide-react";
import { loanSchema, type LoanFormData } from "@/schemas/loanSchema";
import {
  GET_APPLICATION, REQUEST_CALLBACK, SAVE_ASSISTED_DRAFT, SUBMIT_LOAN_APPLICATION, type LoanApplicationRecord,
} from "@/lib/graphql/loanOperations";
import { SAVE_DRAFT_JOURNEY, SUBMIT_JOURNEY, type ResumeJourneyPayload, type ResumeLinkPayload } from "@/lib/graphql/journeyOperations";
import { ANNUAL_INTEREST_RATE, calculateMonthlyEmi, formatCompactINR, formatINR } from "@/lib/finance";

const STEPS = [
  { id: 1, title: "KYC & Identity", subtitle: "PAN & Contact", icon: User },
  { id: 2, title: "Employment", subtitle: "Work & Income", icon: Briefcase },
  { id: 3, title: "Loan & EMI", subtitle: "Customize Offer", icon: Calculator },
  { id: 4, title: "Review & Submit", subtitle: "Bank Review", icon: ShieldCheck },
] as const;
const STEP_FIELDS: Record<number, (keyof LoanFormData)[]> = { 1: ["fullName", "panNumber", "mobile", "email"], 2: ["employmentType", "companyName", "monthlyIncome"], 3: ["loanAmount", "tenureMonths"] };
const AMOUNT_PRESETS = [100000, 300000, 500000, 1000000, 2000000];
const TENURE_PRESETS = [12, 24, 36, 48, 60];

type LoanResumeJourney = ResumeJourneyPayload & { formData: Record<string, unknown> };

function unmask(value: string) {
  return /[*X•]/.test(value) ? "" : value;
}

export function XpressForm({ resumeJourney, resumeToken }: { resumeJourney?: LoanResumeJourney; resumeToken?: string } = {}) {
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [submittedApplication, setSubmittedApplication] = useState<LoanApplicationRecord | null>(null);
  const [submittedJourneySrn, setSubmittedJourneySrn] = useState<string | null>(null);
  const [draftApplication, setDraftApplication] = useState<LoanApplicationRecord | null>(null);
  const [draftLink, setDraftLink] = useState<ResumeLinkPayload | null>(null);
  const [copied, setCopied] = useState("");
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [resumeInfo, setResumeInfo] = useState<{ id: string; rmCode?: string | null } | null>(null);

  const { register, handleSubmit, trigger, watch, setValue, reset, getValues, formState: { errors } } = useForm<LoanFormData>({
    resolver: zodResolver(loanSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "", panNumber: "", mobile: "", email: "", employmentType: "SALARIED", companyName: "",
      monthlyIncome: 50000, loanAmount: 500000, tenureMonths: 36, journeyMode: "UNASSISTED", rmCode: "", assistedNotes: "",
    },
  });

  const [submitLoanApplication, { loading: isSubmitting, error: submitError }] = useMutation<{ submitLoanApplication: LoanApplicationRecord }>(SUBMIT_LOAN_APPLICATION);
  const [saveDraft, { loading: isSavingDraft, error: draftError }] = useMutation<{ saveAssistedDraft: LoanApplicationRecord }>(SAVE_ASSISTED_DRAFT);
  const [requestCallback, { loading: isRequestingCallback }] = useMutation<{ requestCallback: boolean }>(REQUEST_CALLBACK);
  const [fetchApplication] = useLazyQuery<{ getApplication: LoanApplicationRecord | null }>(GET_APPLICATION, { fetchPolicy: "network-only" });
  const [saveJourneyDraft, { loading: isSavingJourneyDraft }] = useMutation<{ saveDraftJourney: ResumeLinkPayload }>(SAVE_DRAFT_JOURNEY);
  const [submitJourneyMutation, { loading: isSubmittingJourney }] = useMutation(SUBMIT_JOURNEY);

  const values = watch();
  const loanAmount = Number(values.loanAmount) || 0;
  const tenureMonths = Number(values.tenureMonths) || 12;
  const monthlyIncome = Number(values.monthlyIncome) || 0;
  const employmentType = values.employmentType;
  const journeyMode = values.journeyMode;
  const rmCode = (values.rmCode ?? "").trim().toUpperCase();

  const liveEmi = useMemo(() => calculateMonthlyEmi(loanAmount, tenureMonths), [loanAmount, tenureMonths]);
  const totalPayable = Math.round(liveEmi * tenureMonths);
  const totalInterest = Math.max(0, totalPayable - loanAmount);
  const principalPct = totalPayable > 0 ? Math.round((loanAmount / totalPayable) * 100) : 100;
  const maxEligibleLimit = monthlyIncome * 20;
  const amountPct = Math.min(100, Math.max(0, ((loanAmount - 50000) / (4000000 - 50000)) * 100));
  const tenurePct = Math.min(100, Math.max(0, ((tenureMonths - 12) / (60 - 12)) * 100));

  useEffect(() => {
    if (resumeJourney) {
      const fd = resumeJourney.formData || {};
      reset({
        fullName: String(fd.fullName ?? resumeJourney.userName ?? ""),
        panNumber: unmask(String(fd.panNumber ?? "")),
        mobile: unmask(String(fd.mobile ?? resumeJourney.mobile ?? "")),
        email: String(fd.email ?? ""),
        employmentType: (fd.employmentType as LoanFormData["employmentType"]) || "SALARIED",
        companyName: String(fd.companyName ?? ""),
        monthlyIncome: Number(fd.monthlyIncome ?? 50000),
        loanAmount: Number(fd.loanAmount ?? 500000),
        tenureMonths: Number(fd.tenureMonths ?? 36),
        journeyMode: (fd.journeyMode as LoanFormData["journeyMode"]) || "UNASSISTED",
        rmCode: String(fd.rmCode ?? ""),
        assistedNotes: String(fd.assistedNotes ?? ""),
      });
      setCurrentStep(4);
      setBannerMsg(`Resumed journey ${resumeJourney.srnNumber}. Please verify and submit before expiry.`);
      return;
    }
    const modeParam = (searchParams.get("mode") || "").toUpperCase();
    const rmParam = (searchParams.get("rmCode") || "").toUpperCase();
    const amountParam = Number(searchParams.get("amount"));
    const tenureParam = Number(searchParams.get("tenure"));
    const resumeId = searchParams.get("resumeId");
    const mobile = searchParams.get("mobile") || "";
    const pan = searchParams.get("pan") || "";
    if (resumeId) {
      fetchApplication({ variables: { id: resumeId } }).then(({ data }) => {
        const app = data?.getApplication;
        if (!app) { setBannerMsg("Resume link not found. You can continue with a new application."); return; }
        reset({
          fullName: app.fullName, panNumber: unmask(app.panNumber), mobile: unmask(app.mobile), email: app.email,
          employmentType: app.employmentType, companyName: app.companyName, monthlyIncome: app.monthlyIncome,
          loanAmount: app.loanAmount, tenureMonths: app.tenureMonths, journeyMode: app.journeyMode || "ASSISTED",
          rmCode: app.rmCode ?? "", assistedNotes: app.assistedNotes ?? "",
        });
        setDraftApplication(app);
        setResumeInfo({ id: app.id, rmCode: app.rmCode });
        setCurrentStep(4);
        setBannerMsg(`Prepared by Relationship Manager ${app.rmCode ?? ""} — Please verify your details and submit.`);
      });
      return;
    }
    const patch: Partial<LoanFormData> = {};
    if (modeParam === "ASSISTED" || modeParam === "UNASSISTED") patch.journeyMode = modeParam as LoanFormData["journeyMode"];
    if (rmParam) { patch.rmCode = rmParam; patch.journeyMode = "ASSISTED"; }
    if (Number.isFinite(amountParam) && amountParam >= 50000 && amountParam <= 4000000) patch.loanAmount = amountParam;
    if (Number.isFinite(tenureParam) && tenureParam >= 12 && tenureParam <= 60) patch.tenureMonths = tenureParam;
    if (mobile) patch.mobile = mobile.replace(/\D/g, "").slice(0, 10);
    if (pan) patch.panNumber = pan.toUpperCase().slice(0, 10);
    if (Object.keys(patch).length) reset({ ...getValues(), ...patch });
  }, [searchParams, fetchApplication, reset, getValues, resumeJourney]);

  async function handleNext() {
    const fields = STEP_FIELDS[currentStep];
    if (fields) {
      const ok = await trigger(fields, { shouldFocus: true });
      if (!ok) return;
    }
    setCurrentStep((p) => Math.min(4, p + 1));
  }
  function handleBack() { setCurrentStep((p) => Math.max(1, p - 1)); }

  function toInput(data: LoanFormData) {
    return {
      id: draftApplication?.id ?? resumeInfo?.id,
      fullName: data.fullName.trim(), panNumber: data.panNumber.trim().toUpperCase(), mobile: data.mobile.trim(),
      email: data.email.trim(), employmentType: data.employmentType, companyName: data.companyName.trim(),
      monthlyIncome: Number(data.monthlyIncome), loanAmount: Number(data.loanAmount), tenureMonths: Number(data.tenureMonths),
      journeyMode: data.journeyMode, rmCode: data.journeyMode === "ASSISTED" ? (data.rmCode || "").trim().toUpperCase() : null,
      assistedNotes: data.assistedNotes?.trim() || null, callbackRequested: draftApplication?.callbackRequested ?? false,
    };
  }

  async function onSubmit(data: LoanFormData) {
    if (resumeToken) {
      const res = await submitJourneyMutation({
        variables: { input: { resumeToken, serviceType: "PERSONAL_LOAN", userName: data.fullName.trim(), mobile: data.mobile.trim(), customerId: "LOAN-APPLICANT", panNumber: data.panNumber.trim().toUpperCase(), formDataJson: JSON.stringify(data) } },
      });
      const srn = res.data?.submitJourney?.srnNumber;
      if (srn) { setSubmittedJourneySrn(srn); setBannerMsg(null); }
      return;
    }
    const res = await submitLoanApplication({ variables: { input: toInput(data) } });
    if (res.data?.submitLoanApplication) {
      const app = res.data.submitLoanApplication;
      setSubmittedApplication(app);
      if (app.journeyMode === "UNASSISTED" && app.status === "UNDER_REVIEW") {
        setBannerMsg("Your application is under review. You can switch to Assisted Mode for RM support.");
      }
    }
  }

  async function handleSaveJourneyDraft() {
    const data = getValues();
    if (!data.fullName?.trim() || !/^[6-9]\d{9}$/.test(data.mobile || "")) { setBannerMsg("Enter at least name and valid mobile to save a draft."); return; }
    const res = await saveJourneyDraft({
      variables: { input: { serviceType: "PERSONAL_LOAN", userName: data.fullName.trim(), mobile: data.mobile.trim(), customerId: "LOAN-APPLICANT", panNumber: data.panNumber?.trim().toUpperCase() || undefined, formDataJson: JSON.stringify(data), existingSrn: resumeJourney?.srnNumber } },
    });
    if (res.data?.saveDraftJourney) { setDraftLink(res.data.saveDraftJourney); setBannerMsg(null); }
  }

  async function handleSaveDraft() {
    const data = getValues();
    const valid = await trigger(["fullName", "panNumber", "mobile", "email", "employmentType", "companyName", "monthlyIncome", "loanAmount", "tenureMonths", "rmCode", "assistedNotes"], { shouldFocus: true });
    if (!valid || data.journeyMode !== "ASSISTED") return;
    const res = await saveDraft({ variables: { input: { ...toInput(data), journeyMode: "ASSISTED" } } });
    const app = res.data?.saveAssistedDraft;
    if (app) {
      setDraftApplication(app);
      const url = `${window.location.origin}/apply?resumeId=${app.id}`;
      await navigator.clipboard.writeText(url).catch(() => { });
      setCopied("draft");
      setBannerMsg(`Draft saved. Customer resume link copied: ${url}`);
      setTimeout(() => setCopied(""), 2000);
    }
  }

  async function handleRequestCallback() {
    const mobile = getValues("mobile");
    if (!/^[6-9]\d{9}$/.test(mobile || "")) { setBannerMsg("Enter a valid mobile number before you request callback."); return; }
    await requestCallback({ variables: { applicationId: draftApplication?.id ?? resumeInfo?.id ?? null, mobile, rmCode: rmCode || null } });
    setBannerMsg("Callback request submitted. An RM will contact you shortly.");
  }

  function copyText(text: string, key: string) {
    navigator.clipboard.writeText(text).then(() => { setCopied(key); setTimeout(() => setCopied(""), 2000); }).catch(() => { });
  }

  if (submittedJourneySrn) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6"><div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-xl text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <p className="mt-3 text-xs font-bold uppercase tracking-widest text-emerald-700">Loan Journey Submitted</p>
        <h2 className="mt-2 text-2xl font-bold text-slate-900">Application Under Review</h2>
        <p className="mt-2 text-sm text-slate-600">Your resumed loan journey has been submitted and is under bank review.</p>
        <div className="mt-5 inline-flex flex-col rounded-xl border border-blue-100 bg-blue-50 px-6 py-4"><span className="text-[11px] uppercase tracking-wider text-slate-500">SRN Number</span><span className="font-mono text-lg font-extrabold text-[#004C8F]">{submittedJourneySrn}</span></div>
        <div className="mt-6"><Link href="/" className="inline-flex items-center gap-2 rounded-lg bg-[#004C8F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#003A6E]">Go to Home <ArrowRight className="h-4 w-4" /></Link></div>
      </div></div>
    );
  }

  if (submittedApplication) {
    const app = submittedApplication;
    const assistedReview = app.status === "ASSISTED_REVIEW";
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="bg-gradient-to-r from-[#004C8F] to-[#1E3A5F] px-6 py-8 text-white sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/20"><Clock className="h-7 w-7 text-amber-300" /></div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">HDFC XpressWay Application Receipt</p>
                  <h2 className="mt-1 text-2xl font-bold">Application Submitted — Under Bank Review</h2>
                  <p className="mt-1 text-sm text-blue-100">Thank you, {app.fullName}. {assistedReview ? "Your assisted application is queued for RM-led credit review." : "Our credit team will verify your details and update the status."}</p>
                </div>
              </div>
              <span className="inline-flex rounded-full bg-amber-300 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-950">{app.status}</span>
            </div>
          </div>
          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div><p className="text-xs uppercase tracking-wider text-slate-500">Application Reference ID</p><p className="font-mono text-sm font-bold text-[#004C8F]">{app.id}</p></div>
              <button onClick={() => copyText(app.id, "ref")} className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#004C8F]">{copied === "ref" ? <><Check className="h-3.5 w-3.5" />Copied</> : <><Copy className="h-3.5 w-3.5" />Copy ID</>}</button>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs text-slate-500">Monthly EMI</p><p className="mt-1 text-2xl font-extrabold text-[#004C8F]">{formatINR(app.emi, true)}</p></div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs text-slate-500">Loan Amount</p><p className="mt-1 text-2xl font-bold text-slate-900">{formatINR(app.loanAmount)}</p></div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs text-slate-500">Journey / Tenure</p><p className="mt-1 text-lg font-bold text-slate-900">{app.journeyMode}{app.rmCode ? ` (${app.rmCode})` : ""}</p><p className="text-xs text-slate-500">{app.tenureMonths} months</p></div>
            </div>
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button onClick={() => { reset(); setSubmittedApplication(null); setDraftApplication(null); setResumeInfo(null); setCurrentStep(1); setBannerMsg(null); }} className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Start New Application</button>
              <Link href="/#digital-services" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#004C8F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#003A6E]">Explore Insta Services <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {journeyMode === "ASSISTED" && (
        <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-[#00396D]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 font-semibold"><Headset className="h-4 w-4" /> Assisted Mode Active {rmCode ? <span className="rounded bg-white px-2 py-0.5 font-mono text-xs text-[#004C8F]">{rmCode}</span> : null}</div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={handleRequestCallback} disabled={isRequestingCallback} className="rounded-md border border-blue-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-blue-100 disabled:opacity-60">{isRequestingCallback ? "Requesting..." : "Request Instant Callback"}</button>
              {draftApplication?.id && <span className="text-xs text-slate-600">Draft: {draftApplication.id.slice(0, 8)}...</span>}
            </div>
          </div>
          {bannerMsg && <p className="mt-2 text-xs text-slate-700">{bannerMsg}</p>}
        </div>
      )}
      {journeyMode !== "ASSISTED" && bannerMsg && <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">{bannerMsg}</div>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="border-b border-slate-200 bg-gradient-to-r from-[#F8FAFD] to-white px-4 py-5 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-between gap-2 flex-1">
              {STEPS.map((step, i) => {
                const Icon = step.icon; const done = currentStep > step.id; const active = currentStep === step.id;
                return (
                  <div key={step.id} className="flex flex-1 items-center last:flex-none">
                    <div className="flex items-center gap-2.5">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-full border-2 ${done ? "border-emerald-600 bg-emerald-600 text-white" : active ? "border-[#004C8F] bg-[#004C8F] text-white" : "border-slate-300 bg-white text-slate-400"}`}>{done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}</div>
                      <div className="hidden sm:block"><p className={`text-xs font-bold ${active ? "text-[#004C8F]" : done ? "text-emerald-700" : "text-slate-400"}`}>{step.title}</p><p className="text-[11px] text-slate-400">{step.subtitle}</p></div>
                    </div>
                    {i < STEPS.length - 1 && <div className="mx-2 h-0.5 flex-1 rounded bg-slate-200 sm:mx-4"><div className={`h-full rounded ${done ? "w-full bg-emerald-600" : "w-0"}`} /></div>}
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-slate-100 p-1 self-start sm:self-auto">
              {(["UNASSISTED", "ASSISTED"] as const).map((m) => (
                <button key={m} type="button" onClick={() => setValue("journeyMode", m, { shouldValidate: true })} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${journeyMode === m ? "bg-[#004C8F] text-white" : "text-slate-600 hover:bg-white"}`}>{m === "UNASSISTED" ? "Self-Service" : "Assisted"}</button>
              ))}
            </div>
          </div>
          {resumeInfo && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">Prepared by Relationship Manager {resumeInfo.rmCode ?? ""} — Please verify your details and submit.</p>}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 sm:p-8" noValidate>
          {currentStep === 1 && (
            <div className="space-y-6">
              <div><span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#004C8F]"><CreditCard className="h-3.5 w-3.5" />Step 1 • Paperless KYC</span><h2 className="mt-2 text-xl font-bold text-slate-900">Verify your identity details</h2></div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2"><label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">Full Name (as per PAN) *</label><div className="relative mt-1.5"><User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input {...register("fullName")} className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none ${errors.fullName ? "border-red-500" : "border-slate-300 focus:border-[#004C8F]"}`} placeholder="Aarav Rajesh Sharma" /></div>{errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>}</div>
                <div><label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">PAN Card Number *</label><div className="relative mt-1.5"><CreditCard className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input {...register("panNumber", { onChange: (e) => setValue("panNumber", e.target.value.toUpperCase(), { shouldValidate: false }) })} maxLength={10} className={`w-full rounded-lg border py-2.5 pl-10 pr-4 font-mono text-sm uppercase outline-none ${errors.panNumber ? "border-red-500" : "border-slate-300 focus:border-[#004C8F]"}`} placeholder="ABCDE1234F" /></div>{errors.panNumber && <p className="mt-1 text-xs text-red-600">{errors.panNumber.message}</p>}</div>
                <div><label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">Mobile Number *</label><div className="mt-1.5 flex"><span className="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-600">+91</span><div className="relative flex-1"><Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input {...register("mobile")} maxLength={10} inputMode="numeric" className={`w-full rounded-r-lg border py-2.5 pl-9 pr-4 text-sm outline-none ${errors.mobile ? "border-red-500" : "border-slate-300 focus:border-[#004C8F]"}`} placeholder="9876543210" /></div></div>{errors.mobile && <p className="mt-1 text-xs text-red-600">{errors.mobile.message}</p>}</div>
                <div className="sm:col-span-2"><label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">Email *</label><div className="relative mt-1.5"><Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input {...register("email")} type="email" className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none ${errors.email ? "border-red-500" : "border-slate-300 focus:border-[#004C8F]"}`} placeholder="aarav.sharma@company.com" /></div>{errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}</div>
              </div>
              {journeyMode === "ASSISTED" && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">RM Co-Browse Panel</p>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div><label className="block text-xs font-semibold text-slate-600">RM Code *</label><input {...register("rmCode", { onChange: (e) => setValue("rmCode", e.target.value.toUpperCase(), { shouldValidate: true }) })} className={`mt-1.5 w-full rounded-lg border px-3 py-2.5 font-mono text-sm uppercase outline-none ${errors.rmCode ? "border-red-500" : "border-slate-300 focus:border-[#004C8F]"}`} placeholder="HDFC-RM-1042" />{errors.rmCode && <p className="mt-1 text-xs text-red-600">{errors.rmCode.message}</p>}</div>
                    <div><label className="block text-xs font-semibold text-slate-600">RM Notes</label><input {...register("assistedNotes")} maxLength={300} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#004C8F]" placeholder="Customer prefers evening callback" /></div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={handleSaveDraft} disabled={isSavingDraft} className="inline-flex items-center gap-2 rounded-lg bg-[#004C8F] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">{isSavingDraft ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}Save Draft & Copy Customer Resume Link</button>
                    {draftApplication?.id && <button type="button" onClick={() => copyText(`${window.location.origin}/apply?resumeId=${draftApplication.id}`, "draft2")} className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-[#004C8F]"><Link2 className="h-3.5 w-3.5" />{copied === "draft2" ? "Copied" : "Copy Resume Link"}</button>}
                  </div>
                  {draftError && <p className="mt-2 text-xs text-red-600">{draftError.message}</p>}
                </div>
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div><span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#004C8F]"><Briefcase className="h-3.5 w-3.5" />Step 2 • Income Assessment</span><h2 className="mt-2 text-xl font-bold text-slate-900">Tell us about your employment</h2></div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(["SALARIED", "SELF_EMPLOYED"] as const).map((t) => (
                  <label key={t} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 ${employmentType === t ? "border-[#004C8F] bg-blue-50/60" : "border-slate-200"}`}>
                    <input type="radio" value={t} {...register("employmentType")} className="mt-1 h-4 w-4 accent-[#004C8F]" />
                    <div><p className="text-sm font-bold text-slate-900">{t === "SALARIED" ? "Salaried" : "Self-Employed"}</p><p className="text-xs text-slate-500">{t === "SALARIED" ? "Private, MNC, PSU, or Government" : "Business owner, freelancer, consultant"}</p></div>
                  </label>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div><label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">{employmentType === "SELF_EMPLOYED" ? "Business / Firm Name *" : "Employer / Company Name *"}</label><div className="relative mt-1.5"><Building2 className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input {...register("companyName")} className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none ${errors.companyName ? "border-red-500" : "border-slate-300 focus:border-[#004C8F]"}`} /></div>{errors.companyName && <p className="mt-1 text-xs text-red-600">{errors.companyName.message}</p>}</div>
                <div><label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">Monthly Net Income (₹) *</label><div className="relative mt-1.5"><IndianRupee className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input type="number" min={15000} step={1000} {...register("monthlyIncome")} className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm font-semibold outline-none ${errors.monthlyIncome ? "border-red-500" : "border-slate-300 focus:border-[#004C8F]"}`} /></div>{errors.monthlyIncome && <p className="mt-1 text-xs text-red-600">{errors.monthlyIncome.message}</p>}</div>
              </div>
              <div className={`rounded-xl border p-4 text-xs ${monthlyIncome >= 25000 ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}><div className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4" />{monthlyIncome >= 25000 ? `Indicative eligibility up to ${formatINR(Math.min(4000000, maxEligibleLimit))} — subject to bank review.` : "Income below ₹25,000 may require additional credit review."}</div></div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div><span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#004C8F]"><Calculator className="h-3.5 w-3.5" />Step 3 • Live EMI Calculator</span><h2 className="mt-2 text-xl font-bold text-slate-900">Customize your loan amount & tenure</h2></div>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-7">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex justify-between"><label className="text-xs font-semibold uppercase tracking-wide text-slate-600">Loan Amount</label><div className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-bold text-[#004C8F]">₹ <input type="number" {...register("loanAmount")} className="w-28 bg-transparent text-right outline-none" /></div></div>
                    <input type="range" min={50000} max={4000000} step={10000} value={Math.min(4000000, Math.max(50000, loanAmount))} onChange={(e) => setValue("loanAmount", Number(e.target.value), { shouldValidate: true })} className="hdfc-slider mt-4 w-full" style={{ background: `linear-gradient(to right,#004C8F ${amountPct}%,#CBD5E1 ${amountPct}%)` }} />
                    <div className="mt-3 flex flex-wrap gap-2">{AMOUNT_PRESETS.map((p) => <button key={p} type="button" onClick={() => setValue("loanAmount", p, { shouldValidate: true })} className={`rounded-full px-3 py-1 text-xs font-semibold ${loanAmount === p ? "bg-[#004C8F] text-white" : "border border-slate-200 bg-white text-slate-600"}`}>{formatCompactINR(p)}</button>)}</div>
                    {errors.loanAmount && <p className="mt-2 text-xs text-red-600">{errors.loanAmount.message}</p>}
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex justify-between"><label className="text-xs font-semibold uppercase tracking-wide text-slate-600">Tenure (Months)</label><div className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-bold text-[#004C8F]"><input type="number" {...register("tenureMonths")} className="w-16 bg-transparent text-right outline-none" /> <span className="text-xs text-slate-500">Months</span></div></div>
                    <input type="range" min={12} max={60} step={6} value={Math.min(60, Math.max(12, tenureMonths))} onChange={(e) => setValue("tenureMonths", Number(e.target.value), { shouldValidate: true })} className="hdfc-slider mt-4 w-full" style={{ background: `linear-gradient(to right,#004C8F ${tenurePct}%,#CBD5E1 ${tenurePct}%)` }} />
                    <div className="mt-3 flex flex-wrap gap-2">{TENURE_PRESETS.map((t) => <button key={t} type="button" onClick={() => setValue("tenureMonths", t, { shouldValidate: true })} className={`rounded-full px-3 py-1 text-xs font-semibold ${tenureMonths === t ? "bg-[#004C8F] text-white" : "border border-slate-200 bg-white text-slate-600"}`}>{t}m</button>)}</div>
                    {errors.tenureMonths && <p className="mt-2 text-xs text-red-600">{errors.tenureMonths.message}</p>}
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#004C8F] to-[#002E59] p-6 text-white shadow-lg">
                  <div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-wider text-blue-200">Your Monthly EMI</span><span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px]">{ANNUAL_INTEREST_RATE}% p.a.</span></div>
                  <p className="mt-2 text-3xl font-extrabold">{formatINR(liveEmi, true)}</p>
                  <p className="mt-1 text-xs text-blue-200">for {tenureMonths} months</p>
                  <div className="mt-6"><div className="flex justify-between text-[11px] text-blue-100"><span>Principal ({principalPct}%)</span><span>Interest ({100 - principalPct}%)</span></div><div className="mt-1.5 flex h-2.5 overflow-hidden rounded-full bg-white/20"><div className="bg-emerald-400" style={{ width: `${principalPct}%` }} /><div className="bg-[#ED232A]" style={{ width: `${100 - principalPct}%` }} /></div></div>
                  <div className="mt-5 space-y-2 border-t border-white/15 pt-4 text-xs"><div className="flex justify-between"><span className="text-blue-200">Principal</span><span>{formatINR(loanAmount)}</span></div><div className="flex justify-between"><span className="text-blue-200">Total Interest</span><span>{formatINR(totalInterest)}</span></div><div className="flex justify-between border-t border-white/15 pt-2 font-bold"><span>Total Repayment</span><span>{formatINR(totalPayable)}</span></div></div>
                  <div className="mt-5 rounded-xl bg-amber-400/20 px-3.5 py-2.5 text-xs font-semibold text-amber-200">{journeyMode === "ASSISTED" ? "Next Step: RM-assisted bank review" : "Next Step: Bank review after submission"}</div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <div><span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#004C8F]"><ShieldCheck className="h-3.5 w-3.5" />Step 4 • Final Verification</span><h2 className="mt-2 text-xl font-bold text-slate-900">Review your XpressWay application</h2></div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"><div className="flex items-center justify-between border-b border-slate-200 pb-2.5"><h3 className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">KYC & Identity</h3><button type="button" onClick={() => setCurrentStep(1)} className="inline-flex items-center gap-1 text-xs font-semibold text-[#004C8F]"><Pencil className="h-3 w-3" />Edit</button></div><dl className="mt-3 space-y-2 text-sm"><div className="flex justify-between"><dt className="text-slate-500">Name</dt><dd className="font-semibold">{values.fullName}</dd></div><div className="flex justify-between"><dt className="text-slate-500">PAN</dt><dd className="font-mono font-semibold">{values.panNumber}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Mobile</dt><dd className="font-semibold">+91 {values.mobile}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Email</dt><dd className="font-semibold truncate max-w-[180px]">{values.email}</dd></div></dl></div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"><div className="flex items-center justify-between border-b border-slate-200 pb-2.5"><h3 className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">Employment & Mode</h3><button type="button" onClick={() => setCurrentStep(2)} className="inline-flex items-center gap-1 text-xs font-semibold text-[#004C8F]"><Pencil className="h-3 w-3" />Edit</button></div><dl className="mt-3 space-y-2 text-sm"><div className="flex justify-between"><dt className="text-slate-500">Type</dt><dd className="font-semibold">{employmentType === "SALARIED" ? "Salaried" : "Self-Employed"}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Company</dt><dd className="font-semibold text-right">{values.companyName}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Income</dt><dd className="font-semibold">{formatINR(monthlyIncome)}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Journey</dt><dd className="font-semibold">{journeyMode}{rmCode ? ` (${rmCode})` : ""}</dd></div></dl></div>
              </div>
              <div className="rounded-xl border-2 border-[#004C8F]/20 bg-blue-50/50 p-5">
                <div className="flex items-center justify-between"><h3 className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">Selected Loan Offer</h3><button type="button" onClick={() => setCurrentStep(3)} className="text-xs font-semibold text-[#004C8F]">Adjust</button></div>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 text-sm"><div><p className="text-xs text-slate-500">Amount</p><p className="font-bold">{formatINR(loanAmount)}</p></div><div><p className="text-xs text-slate-500">Tenure</p><p className="font-bold">{tenureMonths}m</p></div><div><p className="text-xs text-slate-500">Rate</p><p className="font-bold">{ANNUAL_INTEREST_RATE}% p.a.</p></div><div><p className="text-xs text-slate-500">EMI</p><p className="font-extrabold text-[#004C8F]">{formatINR(liveEmi, true)}</p></div></div>
              </div>
              {journeyMode === "ASSISTED" && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs text-slate-700">
                  <p className="font-semibold text-[#004C8F]">Assisted Submission</p>
                  <p className="mt-1">RM Code: <span className="font-mono">{rmCode || "Required"}</span>. {resumeInfo?.id ? "This resumes a draft and will transition it on final submission." : "You can save as draft for customer handoff before final submission."}</p>
                </div>
              )}
              {submitError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">Unable to submit application: {submitError.message}</div>}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
            {currentStep > 1 ? <button type="button" onClick={handleBack} disabled={isSubmitting} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><ArrowLeft className="h-4 w-4" />Previous</button> : <div />}
            {currentStep < 4 ? (
              <button type="button" onClick={handleNext} className="inline-flex items-center gap-2 rounded-lg bg-[#004C8F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#003A6E]">Continue <ArrowRight className="h-4 w-4" /></button>
            ) : (
              <div className="flex items-center gap-2">
                <button type="button" onClick={handleSaveJourneyDraft} disabled={isSavingJourneyDraft} className="inline-flex items-center gap-2 rounded-lg border border-[#004C8F] bg-white px-4 py-2.5 text-sm font-semibold text-[#004C8F] disabled:opacity-60">{isSavingJourneyDraft ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save & Continue Later</button>
                {journeyMode === "ASSISTED" && !resumeInfo?.id && !resumeToken && <button type="button" onClick={handleSaveDraft} disabled={isSavingDraft} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-60">{isSavingDraft ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save RM Draft</button>}
                <button type="submit" disabled={isSubmitting || isSubmittingJourney} className="inline-flex items-center gap-2 rounded-lg bg-[#ED232A] px-7 py-2.5 text-sm font-bold text-white hover:bg-[#D11920] disabled:opacity-70">{(isSubmitting || isSubmittingJourney) ? <><Loader2 className="h-4 w-4 animate-spin" />Processing...</> : <><span>Submit XpressWay Application</span><CheckCircle2 className="h-4 w-4" /></>}</button>
              </div>
            )}
          </div>
        </form>
      </div>

      {draftLink ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">Draft Saved</p><h3 className="mt-1 text-lg font-bold text-slate-900">Continuation link generated</h3></div>
              <button type="button" onClick={() => setDraftLink(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">✕</button>
            </div>
            <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div><p className="text-[11px] uppercase tracking-wider text-slate-500">SRN Number</p><p className="font-mono font-bold text-[#004C8F]">{draftLink.srnNumber}</p></div>
              <div><p className="text-[11px] uppercase tracking-wider text-slate-500">Resume Link</p><p className="break-all font-medium text-slate-800">{draftLink.resumeUrl}</p></div>
              <div><p className="text-[11px] uppercase tracking-wider text-slate-500">Expires At</p><p className="font-semibold text-amber-700">{new Date(draftLink.expiresAt).toLocaleString("en-IN")}</p></div>
            </div>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => copyText(draftLink.resumeUrl, "journey")} className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#004C8F] bg-white px-4 py-2 text-sm font-semibold text-[#004C8F] hover:bg-blue-50"><Link2 className="h-4 w-4" /> {copied === "journey" ? "Copied" : "Copy Link"}</button>
              <button type="button" onClick={() => setDraftLink(null)} className="rounded-lg bg-[#004C8F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#003A6E]">Done</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
