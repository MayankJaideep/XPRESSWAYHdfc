"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, type Path, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@apollo/client";
import type { ZodTypeAny } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Lock,
  Phone,
  ShieldCheck,
  Smartphone,
  UserRound,
} from "lucide-react";
import {
  SUBMIT_SERVICE_REQUEST,
  type ServiceRequestRecord,
  type ServiceType,
} from "@/lib/graphql/serviceOperations";
import { getServiceByType } from "@/lib/serviceCatalog";
import type { ServiceFieldDef } from "./types";
import {
  DEMO_OTP,
  verificationSchema,
  type VerificationData,
} from "./verificationSchema";

interface ServiceRequestFlowProps {
  serviceType: ServiceType;
  title: string;
  description: string;
  schema: ZodTypeAny;
  fields: ServiceFieldDef[];
  defaultValues: Record<string, unknown>;
}

const STEPS = ["Verify", "Details", "Receipt"] as const;

export function ServiceRequestFlow({
  serviceType,
  title,
  description,
  schema,
  fields,
  defaultValues,
}: ServiceRequestFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [verification, setVerification] = useState<VerificationData | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [receipt, setReceipt] = useState<ServiceRequestRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const verificationForm = useForm<VerificationData>({
    resolver: zodResolver(verificationSchema),
    mode: "onTouched",
    defaultValues: { customerName: "", mobile: "", customerId: "", otp: "" },
  });

  const detailForm = useForm<Record<string, unknown>>({
    resolver: zodResolver(schema) as unknown as Resolver<Record<string, unknown>>,
    mode: "onTouched",
    defaultValues,
  });

  const [submitRequest, { loading: submitting, error: submitError }] = useMutation<{
    submitServiceRequest: ServiceRequestRecord;
  }>(SUBMIT_SERVICE_REQUEST);

  const service = getServiceByType(serviceType);

  async function handleSendOtp() {
    const valid = await verificationForm.trigger(["mobile"]);
    if (valid) setOtpSent(true);
  }

  function handleVerified(data: VerificationData) {
    setVerification(data);
    setStep(2);
  }

  async function handleDetailsSubmit(values: Record<string, unknown>) {
    if (!verification) return;
    const result = await submitRequest({
      variables: {
        input: {
          serviceType,
          customerName: verification.customerName,
          mobile: verification.mobile,
          customerId: verification.customerId,
          payloadJson: JSON.stringify(values),
        },
      },
    });
    const submitted = result.data?.submitServiceRequest;
    if (submitted) {
      setReceipt(submitted);
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function resetFlow() {
    verificationForm.reset();
    detailForm.reset(defaultValues);
    setVerification(null);
    setOtpSent(false);
    setReceipt(null);
    setCopied(false);
    setStep(1);
  }

  function copyReference() {
    if (!receipt) return;
    navigator.clipboard
      .writeText(receipt.referenceNumber)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  }

  function renderField(field: ServiceFieldDef) {
    const name = field.name as Path<Record<string, unknown>>;
    const registration = detailForm.register(name);
    const error = (
      detailForm.formState.errors as unknown as Record<
        string,
        { message?: string } | undefined
      >
    )[field.name];
    const inputClass = `w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition ${
      error ? "border-red-500" : "border-slate-300 focus:border-[#004C8F]"
    } ${field.uppercase ? "uppercase" : ""}`;

    if (field.type === "checkbox") {
      return (
        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-sm text-slate-700">
          <input
            type="checkbox"
            {...registration}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#004C8F]"
          />
          <span>
            {field.label}
            {field.helper ? (
              <span className="mt-0.5 block text-[11px] text-slate-500">{field.helper}</span>
            ) : null}
          </span>
        </label>
      );
    }

    if (field.type === "radio") {
      return (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            {field.label}
          </label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {field.options?.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 hover:border-[#004C8F]/50"
              >
                <input
                  type="radio"
                  value={option.value}
                  {...registration}
                  className="h-4 w-4 accent-[#004C8F]"
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          {field.helper ? (
            <p className="mt-1 text-[11px] text-slate-500">{field.helper}</p>
          ) : null}
          {error?.message ? <p className="mt-1 text-xs text-red-600">{error.message}</p> : null}
        </div>
      );
    }

    return (
      <div>
        <label
          htmlFor={`field-${field.name}`}
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          {field.label}
        </label>
        <div className="mt-1.5">
          {field.type === "select" ? (
            <select id={`field-${field.name}`} {...registration} className={inputClass}>
              {field.placeholder ? <option value="">{field.placeholder}</option> : null}
              {field.options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ) : field.type === "textarea" ? (
            <textarea
              id={`field-${field.name}`}
              rows={field.rows ?? 3}
              placeholder={field.placeholder}
              maxLength={field.maxLength}
              {...registration}
              className={inputClass}
            />
          ) : field.prefix ? (
            <div className="flex">
              <span className="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-600">
                {field.prefix}
              </span>
              <input
                id={`field-${field.name}`}
                type={field.type}
                inputMode={field.inputMode}
                placeholder={field.placeholder}
                maxLength={field.maxLength}
                {...registration}
                className={`${inputClass} rounded-l-none`}
              />
            </div>
          ) : (
            <input
              id={`field-${field.name}`}
              type={field.type}
              inputMode={field.inputMode}
              placeholder={field.placeholder}
              maxLength={field.maxLength}
              {...registration}
              className={inputClass}
            />
          )}
        </div>
        {field.helper ? (
          <p className="mt-1 text-[11px] text-slate-500">{field.helper}</p>
        ) : null}
        {error?.message ? <p className="mt-1 text-xs text-red-600">{error.message}</p> : null}
      </div>
    );
  }

  function formatValue(field: ServiceFieldDef, value: unknown) {
    if (field.type === "password") return "••••";
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (value === null || value === undefined || value === "") return "—";
    if (field.type === "select" || field.type === "radio") {
      return field.options?.find((option) => option.value === value)?.label ?? String(value);
    }
    return String(value);
  }

  const payload = receipt
    ? (() => {
        try {
          return JSON.parse(receipt.payloadJson) as Record<string, unknown>;
        } catch {
          return {} as Record<string, unknown>;
        }
      })()
    : {};

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
                href="/#digital-services"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#004C8F] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Insta Services
      </Link>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="bg-gradient-to-r from-[#004C8F] via-[#00569E] to-[#0066B2] px-6 py-6 text-white sm:px-8">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
              {service ? <service.icon className="h-6 w-6 text-white" /> : <ShieldCheck className="h-6 w-6" />}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200">
                HDFC Bank Insta Services
              </p>
              <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">{title}</h1>
              <p className="mt-1 text-sm text-blue-100">{description}</p>
            </div>
          </div>
        </div>

        <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-4 sm:px-8">
          <div className="flex items-center">
            {STEPS.map((label, index) => {
              const stepNumber = (index + 1) as 1 | 2 | 3;
              const done = step > stepNumber;
              const active = step === stepNumber;
              return (
                <div key={label} className="flex flex-1 items-center last:flex-none">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold ${
                        done
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : active
                            ? "border-[#004C8F] bg-[#004C8F] text-white"
                            : "border-slate-300 bg-white text-slate-400"
                      }`}
                    >
                      {done ? <Check className="h-4 w-4" /> : stepNumber}
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        active ? "text-[#004C8F]" : done ? "text-emerald-700" : "text-slate-400"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                  {index < STEPS.length - 1 ? (
                    <div className="mx-2 h-0.5 flex-1 rounded bg-slate-200 sm:mx-4">
                      <div className={`h-full rounded ${done ? "w-full bg-emerald-600" : "w-0"}`} />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {step === 1 ? (
          <form
            onSubmit={verificationForm.handleSubmit(handleVerified)}
            className="p-6 sm:p-8"
            noValidate
          >
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#004C8F]">
                <Lock className="h-3.5 w-3.5" /> Step 1 • Customer Verification
              </span>
            </div>
            <h2 className="mt-3 text-lg font-bold text-slate-900">
              Verify your registered details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              We&apos;ll send a one-time password to your registered mobile number.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Full Name (as per bank records)
                </label>
                <div className="relative mt-1.5">
                  <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    {...verificationForm.register("customerName")}
                    className={`w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm outline-none ${
                      verificationForm.formState.errors.customerName
                        ? "border-red-500"
                        : "border-slate-300 focus:border-[#004C8F]"
                    }`}
                    placeholder="Aarav Rajesh Sharma"
                  />
                </div>
                {verificationForm.formState.errors.customerName ? (
                  <p className="mt-1 text-xs text-red-600">
                    {verificationForm.formState.errors.customerName.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Registered Mobile Number
                </label>
                <div className="mt-1.5 flex">
                  <span className="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-600">
                    +91
                  </span>
                  <div className="relative flex-1">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      {...verificationForm.register("mobile")}
                      inputMode="numeric"
                      maxLength={10}
                      className={`w-full rounded-r-lg border py-2.5 pl-9 pr-3 text-sm outline-none ${
                        verificationForm.formState.errors.mobile
                          ? "border-red-500"
                          : "border-slate-300 focus:border-[#004C8F]"
                      }`}
                      placeholder="9876543210"
                    />
                  </div>
                </div>
                {verificationForm.formState.errors.mobile ? (
                  <p className="mt-1 text-xs text-red-600">
                    {verificationForm.formState.errors.mobile.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Customer ID
                </label>
                <div className="relative mt-1.5">
                  <BadgeCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    {...verificationForm.register("customerId")}
                    className={`w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm outline-none ${
                      verificationForm.formState.errors.customerId
                        ? "border-red-500"
                        : "border-slate-300 focus:border-[#004C8F]"
                    }`}
                    placeholder="HDFC00012345"
                  />
                </div>
                {verificationForm.formState.errors.customerId ? (
                  <p className="mt-1 text-xs text-red-600">
                    {verificationForm.formState.errors.customerId.message}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      One-Time Password
                    </label>
                    <div className="relative mt-1.5">
                      <Smartphone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        {...verificationForm.register("otp")}
                        inputMode="numeric"
                        maxLength={6}
                        disabled={!otpSent}
                        className={`w-full rounded-lg border py-2.5 pl-9 pr-3 font-mono text-sm tracking-[0.3em] outline-none disabled:bg-slate-100 ${
                          verificationForm.formState.errors.otp
                            ? "border-red-500"
                            : "border-slate-300 focus:border-[#004C8F]"
                        }`}
                        placeholder="••••••"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#004C8F] bg-white px-4 py-2.5 text-xs font-bold text-[#004C8F] hover:bg-blue-50"
                  >
                    {otpSent ? "Resend OTP" : "Send OTP"}
                  </button>
                </div>
                {otpSent ? (
                  <p className="mt-2 text-[11px] font-medium text-emerald-700">
                    OTP sent to +91 {verificationForm.getValues("mobile")}. Demo OTP: {DEMO_OTP}
                  </p>
                ) : (
                  <p className="mt-2 text-[11px] text-slate-500">
                    Click Send OTP to receive the verification code.
                  </p>
                )}
                {verificationForm.formState.errors.otp ? (
                  <p className="mt-1 text-xs text-red-600">
                    {verificationForm.formState.errors.otp.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-slate-200 pt-5">
              <p className="hidden items-center gap-1.5 text-[11px] text-slate-500 sm:flex">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Secured with 256-bit encryption
              </p>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#004C8F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#003A6E]"
              >
                Verify & Continue <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        ) : null}

        {step === 2 ? (
          <form
            onSubmit={detailForm.handleSubmit(handleDetailsSubmit)}
            className="p-6 sm:p-8"
            noValidate
          >
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#004C8F]">
                <ShieldCheck className="h-3.5 w-3.5" /> Step 2 • Service Details
              </span>
            </div>
            <h2 className="mt-3 text-lg font-bold text-slate-900">Enter your request details</h2>
            <p className="mt-1 text-sm text-slate-500">
              Verified for +91 {verification?.mobile} • Customer ID {verification?.customerId}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {fields.map((field) => (
                <div key={field.name} className={field.colSpan === 2 ? "sm:col-span-2" : ""}>
                  {renderField(field)}
                </div>
              ))}
            </div>

            {submitError ? (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
              >
                Unable to submit request: {submitError.message}
              </div>
            ) : null}

            <div className="mt-7 flex flex-col-reverse items-center justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:w-auto"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#ED232A] px-7 py-2.5 text-sm font-bold text-white hover:bg-[#D11920] disabled:opacity-70 sm:w-auto"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                  </>
                ) : (
                  <>
                    Submit Request <CheckCircle2 className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : null}

        {step === 3 && receipt ? (
          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                    Request Submitted
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold text-slate-900">{title}</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Your request has been received and is queued for processing.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 self-start rounded-full bg-[#004C8F] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white sm:self-auto">
                <Clock className="h-3.5 w-3.5" /> {receipt.status}
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-500">
                  Service Request Reference Number
                </p>
                <p className="font-mono text-lg font-extrabold text-[#004C8F]">
                  {receipt.referenceNumber}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {new Date(receipt.createdAt).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={copyReference}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#004C8F] hover:bg-blue-50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy SRN
                  </>
                )}
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">
                  Submitted Details
                </p>
              </div>
              <dl className="divide-y divide-slate-100">
                <div className="flex items-start justify-between gap-4 px-4 py-2.5 text-sm">
                  <dt className="text-slate-500">Customer Name</dt>
                  <dd className="text-right font-semibold text-slate-800">
                    {receipt.customerName}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-2.5 text-sm">
                  <dt className="text-slate-500">Registered Mobile</dt>
                  <dd className="text-right font-semibold text-slate-800">+91 {receipt.mobile}</dd>
                </div>
                {fields.map((field) => (
                  <div
                    key={field.name}
                    className="flex items-start justify-between gap-4 px-4 py-2.5 text-sm"
                  >
                    <dt className="text-slate-500">{field.label}</dt>
                    <dd className="max-w-[60%] text-right font-semibold text-slate-800">
                      {formatValue(field, payload[field.name])}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={resetFlow}
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Submit Another Request
              </button>
              <Link
        href="/#digital-services"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#004C8F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#003A6E]"
              >
                Explore Insta Services <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
