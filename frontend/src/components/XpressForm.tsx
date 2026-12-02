"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@apollo/client";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  IndianRupee,
  Loader2,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { loanSchema, type LoanFormData } from "@/schemas/loanSchema";
import {
  SUBMIT_LOAN_APPLICATION,
  type LoanApplicationRecord,
} from "@/lib/graphql/loanOperations";
import {
  ANNUAL_INTEREST_RATE,
  calculateMonthlyEmi,
  formatCompactINR,
  formatINR,
} from "@/lib/finance";

const STEPS = [
  { id: 1, title: "KYC & Identity", subtitle: "PAN & Contact", icon: User },
  {
    id: 2,
    title: "Employment",
    subtitle: "Work & Income",
    icon: Briefcase,
  },
  {
    id: 3,
    title: "Loan & EMI",
    subtitle: "Customize Offer",
    icon: Calculator,
  },
  {
    id: 4,
    title: "Review & Submit",
    subtitle: "Instant Decision",
    icon: ShieldCheck,
  },
] as const;

const STEP_FIELDS: Record<number, (keyof LoanFormData)[]> = {
  1: ["fullName", "panNumber", "mobile", "email"],
  2: ["employmentType", "companyName", "monthlyIncome"],
  3: ["loanAmount", "tenureMonths"],
};

const AMOUNT_PRESETS = [100000, 300000, 500000, 1000000, 2000000];
const TENURE_PRESETS = [12, 24, 36, 48, 60];

export function XpressForm() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [submittedApplication, setSubmittedApplication] =
    useState<LoanApplicationRecord | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<LoanFormData>({
    resolver: zodResolver(loanSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      panNumber: "",
      mobile: "",
      email: "",
      employmentType: "SALARIED",
      companyName: "",
      monthlyIncome: 50000,
      loanAmount: 500000,
      tenureMonths: 36,
    },
  });

  const [submitLoanApplication, { loading: isSubmitting, error: submitError }] =
    useMutation<{ submitLoanApplication: LoanApplicationRecord }>(
      SUBMIT_LOAN_APPLICATION
    );

  // Live watched values for real-time EMI calculator and review summary
  const watchedValues = watch();
  const loanAmount = Number(watchedValues.loanAmount) || 0;
  const tenureMonths = Number(watchedValues.tenureMonths) || 12;
  const monthlyIncome = Number(watchedValues.monthlyIncome) || 0;
  const employmentType = watchedValues.employmentType;

  const liveEmi = calculateMonthlyEmi(loanAmount, tenureMonths);
  const totalPayable = Math.round(liveEmi * tenureMonths);
  const totalInterest = Math.max(0, totalPayable - loanAmount);
  const principalPercentage =
    totalPayable > 0 ? Math.round((loanAmount / totalPayable) * 100) : 100;

  const isEligibleForPreApproval =
    monthlyIncome >= 25000 && loanAmount <= monthlyIncome * 20;
  const maxPreApprovedLimit = monthlyIncome * 20;

  const loanAmountSliderPct = Math.min(
    100,
    Math.max(0, ((loanAmount - 50000) / (4000000 - 50000)) * 100)
  );
  const tenureSliderPct = Math.min(
    100,
    Math.max(0, ((tenureMonths - 12) / (60 - 12)) * 100)
  );

  async function handleNextStep() {
    const fields = STEP_FIELDS[currentStep];
    if (fields) {
      const isValid = await trigger(fields, { shouldFocus: true });
      if (!isValid) return;
    }
    setCurrentStep((prev) => Math.min(4, prev + 1));
  }

  function handlePrevStep() {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  }

  async function onSubmit(data: LoanFormData) {
    const response = await submitLoanApplication({
      variables: {
        input: {
          fullName: data.fullName.trim(),
          panNumber: data.panNumber.trim().toUpperCase(),
          mobile: data.mobile.trim(),
          email: data.email.trim(),
          employmentType: data.employmentType,
          companyName: data.companyName.trim(),
          monthlyIncome: Number(data.monthlyIncome),
          loanAmount: Number(data.loanAmount),
          tenureMonths: Number(data.tenureMonths),
        },
      },
    });

    if (response.data?.submitLoanApplication) {
      setSubmittedApplication(response.data.submitLoanApplication);
    }
  }

  function handleResetJourney() {
    reset();
    setSubmittedApplication(null);
    setCurrentStep(1);
    setCopiedRef(false);
  }

  async function handleCopyReferenceId(id: string) {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Clipboard API unavailable in non-secure context; silently ignore
    }
  }

  if (submittedApplication) {
    const isPreApproved = submittedApplication.status === "PRE_APPROVED";
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div
          className={`px-6 py-8 text-white sm:px-8 ${
            isPreApproved
              ? "bg-gradient-to-r from-[#004C8F] via-[#005BA8] to-[#0070C0]"
              : "bg-gradient-to-r from-[#004C8F] to-[#1E3A5F]"
          }`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                  isPreApproved ? "bg-emerald-400/20" : "bg-amber-400/20"
                }`}
              >
                {isPreApproved ? (
                  <BadgeCheck className="h-7 w-7 text-emerald-300" />
                ) : (
                  <Clock className="h-7 w-7 text-amber-300" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">
                  HDFC XpressWay Application Receipt
                </p>
                <h2 className="mt-1 text-2xl font-bold">
                  {isPreApproved
                    ? `Congratulations, ${submittedApplication.fullName}!`
                    : `Application Received, ${submittedApplication.fullName}`}
                </h2>
                <p className="mt-1 text-sm text-blue-100">
                  {isPreApproved
                    ? "Your personal loan is instantly pre-approved based on your income profile."
                    : "Your application has been queued for quick credit officer verification."}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex w-fit items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider shadow-sm ${
                isPreApproved
                  ? "bg-emerald-400 text-slate-950"
                  : "bg-amber-300 text-slate-950"
              }`}
            >
              {isPreApproved ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Clock className="h-4 w-4" />
              )}
              {submittedApplication.status}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Application Reference ID
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-[#004C8F] sm:text-base">
                {submittedApplication.id}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopyReferenceId(submittedApplication.id)}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#004C8F] transition hover:bg-blue-50 sm:self-center"
            >
              {copiedRef ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy ID</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">
                Monthly EMI (10.50% p.a.)
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#004C8F]">
                {formatINR(submittedApplication.emi, true)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">Loan Amount</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {formatINR(submittedApplication.loanAmount)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">Tenure</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {submittedApplication.tenureMonths} Months
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-slate-200 p-4 text-sm sm:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500">PAN Number</p>
              <p className="mt-0.5 font-mono font-semibold text-slate-800">
                {submittedApplication.panNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Mobile</p>
              <p className="mt-0.5 font-semibold text-slate-800">
                +91 {submittedApplication.mobile}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Employment</p>
              <p className="mt-0.5 font-semibold text-slate-800">
                {submittedApplication.employmentType === "SALARIED"
                  ? "Salaried"
                  : "Self-Employed"}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Monthly Income</p>
              <p className="mt-0.5 font-semibold text-slate-800">
                {formatINR(submittedApplication.monthlyIncome)}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleResetJourney}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Start New Application
            </button>
            <Link
              href="/admin"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#004C8F] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#003A6E]"
            >
              <span>View in Admin Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
      {/* Top Stepper Bar */}
      <div className="border-b border-slate-200 bg-gradient-to-r from-[#F8FAFD] to-white px-4 py-5 sm:px-8">
        <div className="flex items-center justify-between gap-2">
          {STEPS.map((step, index) => {
            const StepIcon = step.icon;
            const isCompleted = currentStep > step.id;
            const isActive = currentStep === step.id;

            return (
              <div
                key={step.id}
                className="flex flex-1 items-center last:flex-none"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                      isCompleted
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : isActive
                        ? "border-[#004C8F] bg-[#004C8F] text-white shadow-md shadow-blue-900/20"
                        : "border-slate-300 bg-white text-slate-400"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <StepIcon className="h-4 w-4" />
                    )}
                  </div>
                  <div className="hidden sm:block">
                    <p
                      className={`text-xs font-bold ${
                        isActive
                          ? "text-[#004C8F]"
                          : isCompleted
                          ? "text-emerald-700"
                          : "text-slate-400"
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-[11px] text-slate-400">{step.subtitle}</p>
                  </div>
                </div>

                {index < STEPS.length - 1 && (
                  <div className="mx-2 h-0.5 flex-1 rounded bg-slate-200 sm:mx-4">
                    <div
                      className={`h-full rounded transition-all duration-300 ${
                        isCompleted ? "w-full bg-emerald-600" : "w-0"
                      }`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-center text-xs font-semibold text-[#004C8F] sm:hidden">
          Step {currentStep} of 4: {STEPS[currentStep - 1].title}
        </p>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit(onSubmit)} className="p-6 sm:p-8" noValidate>
        {/* STEP 1: KYC & Identity */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#004C8F]">
                <CreditCard className="h-3.5 w-3.5" />
                Step 1 &bull; Paperless KYC
              </span>
              <h2 className="mt-2 text-xl font-bold text-slate-900">
                Verify your identity details
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter your details exactly as printed on your PAN card for
                instant bureau check.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="fullName"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  Full Name (as per PAN) *
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="fullName"
                    type="text"
                    placeholder="e.g., Aarav Rajesh Sharma"
                    {...register("fullName")}
                    className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition ${
                      errors.fullName
                        ? "border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-slate-300 focus:border-[#004C8F] focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="panNumber"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  PAN Card Number *
                </label>
                <div className="relative mt-1.5">
                  <CreditCard className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="panNumber"
                    type="text"
                    maxLength={10}
                    placeholder="ABCDE1234F"
                    {...register("panNumber", {
                      onChange: (e) => {
                        const upper = e.target.value.toUpperCase();
                        setValue("panNumber", upper, {
                          shouldValidate: false,
                        });
                      },
                    })}
                    className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-4 font-mono text-sm uppercase tracking-wider text-slate-900 outline-none transition ${
                      errors.panNumber
                        ? "border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-slate-300 focus:border-[#004C8F] focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                </div>
                {errors.panNumber ? (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.panNumber.message}
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-slate-400">
                    Auto-formatted to uppercase (5 letters, 4 digits, 1 letter)
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="mobile"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  Mobile Number *
                </label>
                <div className="mt-1.5 flex">
                  <span className="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-600">
                    +91
                  </span>
                  <div className="relative flex-1">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="9876543210"
                      {...register("mobile")}
                      className={`w-full rounded-r-lg border bg-white py-2.5 pl-9 pr-4 text-sm text-slate-900 outline-none transition ${
                        errors.mobile
                          ? "border-red-500 focus:ring-2 focus:ring-red-200"
                          : "border-slate-300 focus:border-[#004C8F] focus:ring-2 focus:ring-blue-100"
                      }`}
                    />
                  </div>
                </div>
                {errors.mobile && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.mobile.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  Official / Personal Email *
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    placeholder="aarav.sharma@company.com"
                    {...register("email")}
                    className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition ${
                      errors.email
                        ? "border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-slate-300 focus:border-[#004C8F] focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Employment & Income */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#004C8F]">
                <Briefcase className="h-3.5 w-3.5" />
                Step 2 &bull; Income Assessment
              </span>
              <h2 className="mt-2 text-xl font-bold text-slate-900">
                Tell us about your employment
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your net monthly income unlocks pre-approved offers up to 20x
                your salary.
              </p>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Employment Type *
              </span>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition ${
                    employmentType === "SALARIED"
                      ? "border-[#004C8F] bg-blue-50/60 shadow-sm"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    value="SALARIED"
                    {...register("employmentType")}
                    className="mt-1 h-4 w-4 accent-[#004C8F]"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Salaried</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Private, MNC, PSU, or Government employee
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition ${
                    employmentType === "SELF_EMPLOYED"
                      ? "border-[#004C8F] bg-blue-50/60 shadow-sm"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    value="SELF_EMPLOYED"
                    {...register("employmentType")}
                    className="mt-1 h-4 w-4 accent-[#004C8F]"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Self-Employed
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Business owner, freelancer, or consultant
                    </p>
                  </div>
                </label>
              </div>
              {errors.employmentType && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.employmentType.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="companyName"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  {employmentType === "SELF_EMPLOYED"
                    ? "Business / Firm Name *"
                    : "Employer / Company Name *"}
                </label>
                <div className="relative mt-1.5">
                  <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="companyName"
                    type="text"
                    placeholder={
                      employmentType === "SELF_EMPLOYED"
                        ? "e.g., Sharma Consulting LLP"
                        : "e.g., Tata Consultancy Services"
                    }
                    {...register("companyName")}
                    className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition ${
                      errors.companyName
                        ? "border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-slate-300 focus:border-[#004C8F] focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                </div>
                {errors.companyName && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.companyName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="monthlyIncome"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  Monthly Net Income (₹) *
                </label>
                <div className="relative mt-1.5">
                  <IndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="monthlyIncome"
                    type="number"
                    min={15000}
                    step={1000}
                    placeholder="50000"
                    {...register("monthlyIncome")}
                    className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-slate-900 outline-none transition ${
                      errors.monthlyIncome
                        ? "border-red-500 focus:ring-2 focus:ring-red-200"
                        : "border-slate-300 focus:border-[#004C8F] focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                </div>
                {errors.monthlyIncome ? (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.monthlyIncome.message}
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-slate-500">
                    Minimum ₹15,000 required
                  </p>
                )}
              </div>
            </div>

            {/* Instant eligibility callout */}
            <div
              className={`rounded-xl border p-4 text-xs ${
                monthlyIncome >= 25000
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                <Sparkles className="h-4 w-4 shrink-0" />
                {monthlyIncome >= 25000 ? (
                  <span>
                    Pre-Approval Eligible up to{" "}
                    {formatINR(Math.min(4000000, maxPreApprovedLimit))} (20x
                    monthly net income)
                  </span>
                ) : (
                  <span>
                    Income below ₹25,000 requires manual credit review after
                    submission.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Loan & EMI Calculator */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#004C8F]">
                <Calculator className="h-3.5 w-3.5" />
                Step 3 &bull; Live EMI Calculator
              </span>
              <h2 className="mt-2 text-xl font-bold text-slate-900">
                Customize your loan amount &amp; tenure
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Adjust the sliders to preview your exact monthly EMI at{" "}
                <strong className="text-[#004C8F]">
                  {ANNUAL_INTEREST_RATE}% p.a.
                </strong>{" "}
                reducing balance.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Sliders Column */}
              <div className="space-y-6 lg:col-span-7">
                {/* Loan Amount Control */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="loanAmount"
                      className="text-xs font-semibold uppercase tracking-wide text-slate-600"
                    >
                      Loan Amount
                    </label>
                    <div className="flex items-center rounded-lg border border-blue-200 bg-white px-3 py-1.5 shadow-sm">
                      <span className="text-sm font-bold text-[#004C8F]">
                        ₹
                      </span>
                      <input
                        id="loanAmount"
                        type="number"
                        min={50000}
                        max={4000000}
                        step={10000}
                        {...register("loanAmount")}
                        className="w-28 bg-transparent pl-1 text-right text-base font-bold text-[#004C8F] outline-none"
                      />
                    </div>
                  </div>

                  <input
                    type="range"
                    aria-label="Loan Amount Slider"
                    min={50000}
                    max={4000000}
                    step={10000}
                    value={Math.min(4000000, Math.max(50000, loanAmount))}
                    onChange={(e) =>
                      setValue("loanAmount", Number(e.target.value), {
                        shouldValidate: true,
                      })
                    }
                    style={{
                      background: `linear-gradient(to right, #004C8F ${loanAmountSliderPct}%, #CBD5E1 ${loanAmountSliderPct}%)`,
                    }}
                    className="hdfc-slider mt-4 w-full"
                  />

                  <div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-400">
                    <span>₹50,000</span>
                    <span>₹40,00,000</span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {AMOUNT_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setValue("loanAmount", preset, {
                            shouldValidate: true,
                          })
                        }
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          loanAmount === preset
                            ? "bg-[#004C8F] text-white"
                            : "border border-slate-200 bg-white text-slate-600 hover:border-[#004C8F] hover:text-[#004C8F]"
                        }`}
                      >
                        {formatCompactINR(preset)}
                      </button>
                    ))}
                  </div>

                  {errors.loanAmount && (
                    <p className="mt-2 text-xs font-medium text-red-600">
                      {errors.loanAmount.message}
                    </p>
                  )}
                </div>

                {/* Tenure Control */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="tenureMonths"
                      className="text-xs font-semibold uppercase tracking-wide text-slate-600"
                    >
                      Loan Tenure (Months)
                    </label>
                    <div className="flex items-center rounded-lg border border-blue-200 bg-white px-3 py-1.5 shadow-sm">
                      <input
                        id="tenureMonths"
                        type="number"
                        min={12}
                        max={60}
                        step={1}
                        {...register("tenureMonths")}
                        className="w-16 bg-transparent text-right text-base font-bold text-[#004C8F] outline-none"
                      />
                      <span className="pl-1.5 text-xs font-semibold text-slate-500">
                        Months
                      </span>
                    </div>
                  </div>

                  <input
                    type="range"
                    aria-label="Tenure Slider"
                    min={12}
                    max={60}
                    step={6}
                    value={Math.min(60, Math.max(12, tenureMonths))}
                    onChange={(e) =>
                      setValue("tenureMonths", Number(e.target.value), {
                        shouldValidate: true,
                      })
                    }
                    style={{
                      background: `linear-gradient(to right, #004C8F ${tenureSliderPct}%, #CBD5E1 ${tenureSliderPct}%)`,
                    }}
                    className="hdfc-slider mt-4 w-full"
                  />

                  <div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-400">
                    <span>12 Months</span>
                    <span>60 Months</span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {TENURE_PRESETS.map((months) => (
                      <button
                        key={months}
                        type="button"
                        onClick={() =>
                          setValue("tenureMonths", months, {
                            shouldValidate: true,
                          })
                        }
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          tenureMonths === months
                            ? "bg-[#004C8F] text-white"
                            : "border border-slate-200 bg-white text-slate-600 hover:border-[#004C8F] hover:text-[#004C8F]"
                        }`}
                      >
                        {months}m
                      </button>
                    ))}
                  </div>

                  {errors.tenureMonths && (
                    <p className="mt-2 text-xs font-medium text-red-600">
                      {errors.tenureMonths.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Live EMI Preview Card */}
              <div className="lg:col-span-5">
                <div className="flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-[#004C8F] via-[#003F78] to-[#002E59] p-6 text-white shadow-lg">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                        Your Monthly EMI
                      </span>
                      <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-blue-100">
                        10.50% p.a.
                      </span>
                    </div>

                    <p className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                      {formatINR(liveEmi, true)}
                    </p>
                    <p className="mt-1 text-xs text-blue-200">
                      per month for {tenureMonths} months
                    </p>

                    {/* Principal vs Interest visual bar */}
                    <div className="mt-6">
                      <div className="flex justify-between text-[11px] font-medium text-blue-100">
                        <span>Principal ({principalPercentage}%)</span>
                        <span>Interest ({100 - principalPercentage}%)</span>
                      </div>
                      <div className="mt-1.5 flex h-2.5 overflow-hidden rounded-full bg-white/20">
                        <div
                          className="bg-emerald-400 transition-all duration-300"
                          style={{ width: `${principalPercentage}%` }}
                        />
                        <div
                          className="bg-[#ED232A] transition-all duration-300"
                          style={{ width: `${100 - principalPercentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-5 space-y-2.5 border-t border-white/15 pt-4 text-xs">
                      <div className="flex justify-between">
                        <span className="text-blue-200">Principal Amount</span>
                        <span className="font-semibold">
                          {formatINR(loanAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-200">
                          Total Interest Payable
                        </span>
                        <span className="font-semibold">
                          {formatINR(totalInterest)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-white/15 pt-2 text-sm font-bold">
                        <span>Total Repayment</span>
                        <span>{formatINR(totalPayable)}</span>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`mt-5 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                      isEligibleForPreApproval
                        ? "bg-emerald-400/20 text-emerald-200"
                        : "bg-amber-400/20 text-amber-200"
                    }`}
                  >
                    {isEligibleForPreApproval
                      ? "Likely Outcome: Instant Pre-Approval"
                      : "Likely Outcome: Under Credit Review"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Review & Submit */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#004C8F]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Step 4 &bull; Final Verification
              </span>
              <h2 className="mt-2 text-xl font-bold text-slate-900">
                Review your XpressWay application
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Confirm your details below before submitting for instant
                decisioning.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* KYC Summary */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">
                    KYC &amp; Identity
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#004C8F] hover:underline"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Full Name</dt>
                    <dd className="font-semibold text-slate-900 text-right">
                      {watchedValues.fullName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">PAN Number</dt>
                    <dd className="font-mono font-semibold text-slate-900 uppercase">
                      {watchedValues.panNumber}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Mobile</dt>
                    <dd className="font-semibold text-slate-900">
                      +91 {watchedValues.mobile}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Email</dt>
                    <dd className="font-semibold text-slate-900 truncate">
                      {watchedValues.email}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Employment Summary */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">
                    Employment &amp; Income
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#004C8F] hover:underline"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Employment Type</dt>
                    <dd className="font-semibold text-slate-900">
                      {watchedValues.employmentType === "SALARIED"
                        ? "Salaried"
                        : "Self-Employed"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Company / Firm</dt>
                    <dd className="font-semibold text-slate-900 text-right">
                      {watchedValues.companyName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Monthly Net Income</dt>
                    <dd className="font-semibold text-slate-900">
                      {formatINR(monthlyIncome)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Loan Offer Summary */}
            <div className="rounded-xl border-2 border-[#004C8F]/20 bg-blue-50/50 p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">
                  Selected Loan Offer
                </h3>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#004C8F] hover:underline"
                >
                  <Pencil className="h-3 w-3" />
                  Adjust Offer
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-slate-500">Loan Amount</p>
                  <p className="mt-0.5 text-lg font-bold text-slate-900">
                    {formatINR(loanAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Tenure</p>
                  <p className="mt-0.5 text-lg font-bold text-slate-900">
                    {tenureMonths} Months
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Interest Rate</p>
                  <p className="mt-0.5 text-lg font-bold text-slate-900">
                    {ANNUAL_INTEREST_RATE}% p.a.
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Estimated EMI</p>
                  <p className="mt-0.5 text-lg font-extrabold text-[#004C8F]">
                    {formatINR(liveEmi, true)}
                  </p>
                </div>
              </div>
            </div>

            <p className="rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-500">
              By clicking <strong>Submit XpressWay Application</strong>, you
              confirm that the KYC and income details provided are accurate and
              authorize automated credit eligibility verification.
            </p>

            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
              >
                Unable to submit application: {submitError.message}
              </div>
            )}
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handlePrevStep}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>
          ) : (
            <div />
          )}

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex items-center gap-2 rounded-lg bg-[#004C8F] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#003A6E]"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#ED232A] px-7 py-2.5 text-sm font-bold text-white shadow-md shadow-red-600/20 transition hover:bg-[#D11920] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing Offer...</span>
                </>
              ) : (
                <>
                  <span>Submit XpressWay Application</span>
                  <CheckCircle2 className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
