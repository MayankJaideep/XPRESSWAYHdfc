"use client";

import Link from "next/link";
import { useQuery } from "@apollo/client";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  LogOut,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useCustomer } from "@/components/CustomerProvider";
import { usePortal } from "@/components/PortalProvider";
import { CustomerAuthForm } from "@/components/customer/CustomerAuthForm";
import {
  MY_LOAN_APPLICATIONS,
  MY_SERVICE_JOURNEYS,
  MY_SERVICE_REQUESTS,
  type MyLoanApplication,
  type MyServiceRequest,
} from "@/lib/graphql/customerOperations";
import type { ServiceJourney } from "@/lib/graphql/journeyOperations";
import { getServiceLabel } from "@/lib/serviceCatalog";
import { formatINR } from "@/lib/finance";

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

export default function AccountPage() {
  const { customer, ready, logout } = useCustomer();
  const { openTrack } = usePortal();

  const { data: loanData, loading: loansLoading } = useQuery<{
    myLoanApplications: MyLoanApplication[];
  }>(MY_LOAN_APPLICATIONS, { skip: !customer });

  const { data: serviceData, loading: servicesLoading } = useQuery<{
    myServiceRequests: MyServiceRequest[];
  }>(MY_SERVICE_REQUESTS, { skip: !customer });

  const { data: journeyData, loading: journeysLoading } = useQuery<{
    myServiceJourneys: ServiceJourney[];
  }>(MY_SERVICE_JOURNEYS, { skip: !customer });

  const loans = loanData?.myLoanApplications ?? [];
  const services = serviceData?.myServiceRequests ?? [];
  const journeys = journeyData?.myServiceJourneys ?? [];

  if (!ready) {
    return (
      <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-20 text-sm text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading your account...
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#004C8F]">
              <ShieldCheck className="h-3.5 w-3.5" /> Customer Account
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              All your requests,
              <span className="text-[#004C8F]"> in one place.</span>
            </h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
              Sign in to your demo account to see every XpressWay loan application
              and Insta Service request you have submitted — even after you come
              back later.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> No need to
                remember reference numbers
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Live status
                updated by bank staff
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Works across
                browser sessions on this device
              </li>
            </ul>
            <p className="mt-5 max-w-md rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              Customer net-banking login is not enabled in this demo. You can still
              use Insta Services or apply for an XpressWay personal loan as a guest.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">
              Sign in or create your account
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Use any email and an 8+ character password for this demo.
            </p>
            <div className="mt-4">
              <CustomerAuthForm />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const loading = loansLoading || servicesLoading || journeysLoading;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#004C8F] to-[#00396D] px-6 py-6 text-white shadow-xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-lg font-extrabold">
            {customer.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200">
              My Account
            </p>
            <h1 className="mt-1 text-2xl font-extrabold">{customer.fullName}</h1>
            <p className="mt-0.5 text-sm text-blue-100">
              {customer.email} • +91 {customer.mobile}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center justify-center gap-1.5 self-start rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 sm:self-auto"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Loan applications</p>
          <p className="mt-1 text-2xl font-extrabold text-[#004C8F]">{loans.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Service requests / journeys</p>
          <p className="mt-1 text-2xl font-extrabold text-[#004C8F]">{services.length + journeys.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Saved in account</p>
          <p className="mt-1 text-sm font-semibold text-slate-700">Available after you sign out and return</p>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-6 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading your requests...
        </div>
      ) : null}

      <section className="mt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <Briefcase className="h-5 w-5 text-[#004C8F]" /> Loan Applications
          </h2>
          <Link
            href="/apply"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#004C8F] hover:underline"
          >
            Apply new <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loans.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center">
            <FileText className="mx-auto h-7 w-7 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-700">
              No loan applications yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Submit an XpressWay personal loan while signed in and it will appear
              here.
            </p>
          </div>
        ) : (
          <div className="mt-3 grid gap-3">
            {loans.map((loan) => (
              <article
                key={loan.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#004C8F]">
                      {loan.id.slice(0, 8).toUpperCase()}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-slate-900">
                      XpressWay Personal Loan
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {loan.fullName} • {loan.tenureMonths} months •{" "}
                      {loan.journeyMode}
                      {loan.rmCode ? ` (${loan.rmCode})` : ""}
                    </p>
                  </div>
                  <span
                    className={`self-start rounded-full px-2.5 py-1 text-[11px] font-bold ${statusTone(
                      loan.status
                    )}`}
                  >
                    {loan.status}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs sm:grid-cols-4">
                  <div>
                    <p className="text-slate-500">Amount</p>
                    <p className="font-bold text-slate-900">
                      {formatINR(loan.loanAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Monthly EMI</p>
                    <p className="font-bold text-[#004C8F]">
                      {formatINR(loan.emi, true)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Submitted</p>
                    <p className="font-semibold text-slate-700">
                      {formatDate(loan.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => openTrack(loan.id)}
                      className="rounded-lg bg-[#004C8F] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#003A6E]"
                    >
                      View status
                    </button>
                  </div>
                </div>
                {loan.adminRemarks ? (
                  <p className="mt-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-slate-700">
                    <span className="font-bold text-[#004C8F]">Bank remarks:</span>{" "}
                    {loan.adminRemarks}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <Sparkles className="h-5 w-5 text-[#004C8F]" /> Insta Service Requests & Journeys
          </h2>
          <Link href="/#digital-services" className="inline-flex items-center gap-1 text-xs font-bold text-[#004C8F] hover:underline">
            New request <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {services.length === 0 && journeys.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center">
            <FileText className="mx-auto h-7 w-7 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-700">
              No service requests yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Submit any Insta Service while signed in and it will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-3 grid gap-3">
            {journeys.map((j) => (
              <article key={j.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#004C8F]">{j.srnNumber}</p>
                    <h3 className="mt-1 text-base font-bold text-slate-900">{getServiceLabel(j.serviceType)}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">{j.userName} • +91 {j.mobile}{j.panMasked ? ` • PAN ${j.panMasked}` : ""}</p>
                  </div>
                  <span className={`self-start rounded-full px-2.5 py-1 text-[11px] font-bold ${statusTone(j.status)}`}>{j.status}</span>
                </div>
                <div className="mt-3 flex flex-col gap-3 rounded-lg bg-slate-50 p-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-slate-600">
                    <div className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-slate-400" />Updated {j.updatedAt ? formatDate(j.updatedAt) : "—"}</div>
                    {j.expiresAt ? <div className="mt-1 text-[11px] text-slate-500">Expires {formatDate(j.expiresAt)}</div> : null}
                  </div>
                  <div className="flex gap-2">
                    {j.resumeToken && !j.tokenUsed && !["SUBMITTED","UNDER_REVIEW","APPROVED","REJECTED","LINK_DISABLED"].includes(j.status) ? (
                      <Link href={`/resume/${j.resumeToken}`} className="rounded-lg bg-[#ED232A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#D11920]">Resume</Link>
                    ) : null}
                    <button type="button" onClick={() => openTrack(j.srnNumber)} className="rounded-lg bg-[#004C8F] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#003A6E]">View status</button>
                  </div>
                </div>
                {j.adminRemarks ? <p className="mt-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-slate-700"><span className="font-bold text-[#004C8F]">Bank remarks:</span> {j.adminRemarks}</p> : null}
              </article>
            ))}
            {services.map((request) => (
              <article key={request.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#004C8F]">{request.referenceNumber}</p>
                    <h3 className="mt-1 text-base font-bold text-slate-900">{getServiceLabel(request.serviceType)}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">{request.customerName} • +91 {request.mobile}</p>
                  </div>
                  <span className={`self-start rounded-full px-2.5 py-1 text-[11px] font-bold ${statusTone(request.status)}`}>{request.status}</span>
                </div>
                <div className="mt-3 flex flex-col gap-3 rounded-lg bg-slate-50 p-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-1.5 text-slate-600"><Clock className="h-3.5 w-3.5 text-slate-400" />Submitted {formatDate(request.createdAt)}</div>
                  <button type="button" onClick={() => openTrack(request.referenceNumber)} className="self-start rounded-lg bg-[#004C8F] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#003A6E] sm:self-auto">View status</button>
                </div>
                {request.adminRemarks ? <p className="mt-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-slate-700"><span className="font-bold text-[#004C8F]">Bank remarks:</span> {request.adminRemarks}</p> : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
