"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Headset,
  IndianRupee,
  Percent,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { usePortal } from "@/components/PortalProvider";
import { formatINR } from "@/lib/finance";

type HubCategory = "CARDS" | "ACCOUNTS" | "PROFILE" | "LOANS";
type CategoryFilter = "ALL" | HubCategory;

type HubLink = {
  label: string;
  href?: string;
  track?: boolean;
  keywords: string[];
};

type HubCard = {
  category: HubCategory;
  title: string;
  description: string;
  links: HubLink[];
};

const CATEGORY_OPTIONS: { id: CategoryFilter; label: string }[] = [
  { id: "ALL", label: "All categories" },
  { id: "CARDS", label: "Card Services" },
  { id: "ACCOUNTS", label: "Account Services" },
  { id: "PROFILE", label: "Profile & KYC" },
  { id: "LOANS", label: "Loans & Tracking" },
];

const HUB_CARDS: HubCard[] = [
  {
    category: "CARDS",
    title: "Card Services",
    description: "Manage your debit card securely.",
    links: [
      {
        label: "Debit Card PIN",
        href: "/services/debit-card-pin",
        keywords: ["pin", "debit", "card", "regenerate", "reset", "atm"],
      },
      {
        label: "Hotlist / Re-issue Card",
        href: "/services/debit-card-hotlist",
        keywords: ["hotlist", "block", "lost", "stolen", "reissue", "card"],
      },
    ],
  },
  {
    category: "ACCOUNTS",
    title: "Account Services",
    description: "Everyday banking, without the branch visit.",
    links: [
      {
        label: "Cheque Book Request",
        href: "/services/cheque-book",
        keywords: ["cheque", "chequebook", "book", "leaves", "delivery"],
      },
      {
        label: "AePS Enable / Disable",
        href: "/services/aeps-control",
        keywords: ["aeps", "aadhaar", "payment", "biometric", "enable", "disable"],
      },
    ],
  },
  {
    category: "PROFILE",
    title: "Profile & KYC",
    description: "Keep your banking profile up to date.",
    links: [
      {
        label: "Address Change",
        href: "/services/address-change",
        keywords: ["address", "change", "kyc", "aadhaar", "passport", "voter"],
      },
      {
        label: "Update PAN",
        href: "/services/update-pan",
        keywords: ["pan", "update", "tax", "kyc", "identity"],
      },
    ],
  },
  {
    category: "LOANS",
    title: "Loans & Tracking",
    description: "Apply, calculate and track in one place.",
    links: [
      {
        label: "XpressWay Personal Loan",
        href: "/apply",
        keywords: ["loan", "personal loan", "apply", "xpressway", "finance"],
      },
      {
        label: "Track Application",
        track: true,
        keywords: ["track", "status", "application", "loan", "reference"],
      },
      {
        label: "Track Service Request",
        track: true,
        keywords: ["track", "status", "srn", "service", "request"],
      },
      {
        label: "EMI Calculator",
        href: "/#emi-calculator",
        keywords: ["emi", "calculator", "interest", "repayment", "monthly"],
      },
    ],
  },
];

function calculateEmi(principal: number, months: number, annualRate: number) {
  const monthlyRate = annualRate / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, months);
  return Math.round((principal * monthlyRate * factor) / (factor - 1));
}

export default function HomePage() {
  const { serviceQuery, setServiceQuery, openTrack } = usePortal();
  const [category, setCategory] = useState<CategoryFilter>("ALL");
  const [loanAmount, setLoanAmount] = useState(500000);
  const [tenure, setTenure] = useState(36);
  const [rate, setRate] = useState(10.5);

  const emi = useMemo(
    () => calculateEmi(loanAmount, tenure, rate),
    [loanAmount, tenure, rate]
  );
  const totalPayable = emi * tenure;
  const totalInterest = Math.max(0, totalPayable - loanAmount);

  const visibleCards = useMemo(() => {
    const term = serviceQuery.trim().toLowerCase();
    return HUB_CARDS.map((card) => {
      if (category !== "ALL" && card.category !== category) {
        return { ...card, links: [] };
      }
      const links = card.links.filter((link) => {
        if (!term) return true;
        return [card.title, card.description, link.label, ...link.keywords]
          .join(" ")
          .toLowerCase()
          .includes(term);
      });
      return { ...card, links };
    }).filter((card) => card.links.length > 0);
  }, [serviceQuery, category]);

  const visibleLinkCount = visibleCards.reduce(
    (total, card) => total + card.links.length,
    0
  );

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#00396D] via-[#004C8F] to-[#0066B2] text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-[#F6C84C]/10 blur-2xl" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100">
              <Sparkles className="h-3.5 w-3.5 text-[#F6C84C]" />
              Insta Services • XpressWay Personal Loan
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Banking made simple,
              <span className="text-[#F6C84C]"> for every you.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
              Raise everyday banking requests, plan your personal loan EMI and
              track every submission online. All loan decisions are made after a
              bank review — no automatic approvals.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/apply"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#ED232A] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/20 hover:bg-[#D11920]"
              >
                <FileText className="h-4 w-4" /> Apply for XpressWay Loan
              </Link>
              <Link
                href="#digital-services"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/5 px-5 py-3 text-sm font-bold text-white hover:bg-white/15"
              >
                Explore All Services <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-7 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: "Paperless KYC", subtitle: "Secure OTP flow" },
                { icon: BadgeCheck, title: "Track with SRN", subtitle: "Status anytime" },
                { icon: Clock, title: "Bank-reviewed", subtitle: "Manual decisions" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-sm"
                >
                  <item.icon className="h-5 w-5 text-[#F6C84C]" />
                  <p className="mt-2 text-xs font-bold">{item.title}</p>
                  <p className="text-[11px] text-blue-100">{item.subtitle}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl">
              <div className="border-b border-slate-100 bg-[#F8FAFD] px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#004C8F]">
                    <Zap className="h-3.5 w-3.5" /> XpressWay
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Personal Loan
                  </span>
                </div>
              </div>
              <div className="p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Quick eligibility
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                  From ₹50,000 to ₹40,00,000
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  10.50% p.a. reducing balance • up to 60 months
                </p>

                <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#004C8F]">
                    <CheckCircle2 className="h-4 w-4" />
                    Check your EMI before applying
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">
                    Use the calculator below to plan a comfortable monthly
                    repayment. Final approval depends on income and credit checks.
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <a
                    href="#emi-calculator"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#004C8F] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#003A6E]"
                  >
                    Check EMI <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => openTrack()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Track Status
                  </button>
                </div>

                <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                  <Headset className="h-3.5 w-3.5" /> RM assistance available
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="emi-calculator"
        className="scroll-mt-28 bg-white py-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#ED232A]">
                Better Money Choices
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Plan your EMI before you apply.
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Adjust the loan amount, tenure and rate to see an indicative
                monthly repayment. Your final offer is confirmed only after bank
                review.
              </p>
              <Link
                href={`/apply?amount=${loanAmount}&tenure=${tenure}`}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#ED232A] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#D11920]"
              >
                Apply for this amount <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Indicative calculation only • subject to bank approval
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 shadow-sm sm:p-6 lg:col-span-8">
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-5">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                        Loan amount
                      </label>
                      <span className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-bold text-[#004C8F]">
                        {formatINR(loanAmount)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={50000}
                      max={4000000}
                      step={10000}
                      value={loanAmount}
                      onChange={(event) => setLoanAmount(Number(event.target.value))}
                      className="mt-4 w-full accent-[#004C8F]"
                      aria-label="Loan amount"
                    />
                    <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                      <span>₹50,000</span>
                      <span>₹40,00,000</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                        Tenure
                      </label>
                      <span className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-bold text-[#004C8F]">
                        {tenure} months
                      </span>
                    </div>
                    <input
                      type="range"
                      min={12}
                      max={60}
                      step={6}
                      value={tenure}
                      onChange={(event) => setTenure(Number(event.target.value))}
                      className="mt-4 w-full accent-[#004C8F]"
                      aria-label="Loan tenure"
                    />
                    <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                      <span>12 months</span>
                      <span>60 months</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                        Interest rate
                      </label>
                      <span className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-bold text-[#004C8F]">
                        {rate.toFixed(1)}% p.a.
                      </span>
                    </div>
                    <input
                      type="range"
                      min={8.5}
                      max={15}
                      step={0.1}
                      value={rate}
                      onChange={(event) => setRate(Number(event.target.value))}
                      className="mt-4 w-full accent-[#004C8F]"
                      aria-label="Interest rate"
                    />
                    <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                      <span>8.5%</span>
                      <span>15.0%</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-[#004C8F] to-[#002E59] p-5 text-white shadow-lg">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                      Indicative EMI
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px]">
                      <Percent className="h-3 w-3" /> {rate.toFixed(1)}%
                    </span>
                  </div>
                  <p className="mt-2 text-3xl font-extrabold">
                    {formatINR(emi, true)}
                  </p>
                  <p className="mt-1 text-xs text-blue-200">
                    for {tenure} months
                  </p>

                  <div className="mt-6 space-y-2 border-t border-white/15 pt-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-blue-200">
                        <IndianRupee className="h-3.5 w-3.5" /> Principal
                      </span>
                      <span className="font-semibold">{formatINR(loanAmount)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-blue-200">Total interest</span>
                      <span className="font-semibold">{formatINR(totalInterest)}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/15 pt-2 font-bold">
                      <span>Total repayment</span>
                      <span>{formatINR(totalPayable)}</span>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl bg-amber-400/20 px-3.5 py-2.5 text-[11px] font-semibold text-amber-100">
                    All loan applications go through a manual bank review before a
                    final decision.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="digital-services"
        className="scroll-mt-28 bg-gradient-to-r from-[#F8D05E] via-[#F6C84C] to-[#F3BC32] py-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#7A4A00]">
              Digital Services
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
              Explore All Digital Services
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-800">
              Choose a service, submit with OTP verification and track progress
              using your reference number. Personal loans are reviewed by the bank.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-xl border border-white/50 bg-white/35 p-3 backdrop-blur-sm sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={serviceQuery}
                onChange={(event) => setServiceQuery(event.target.value)}
                placeholder="Search digital services, loans or forms..."
                aria-label="Search digital services"
                className="w-full rounded-lg border border-white/70 bg-white px-9 py-2.5 text-sm text-slate-900 outline-none focus:border-[#004C8F]"
              />
            </div>
            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as CategoryFilter)
              }
              aria-label="Filter by service category"
              className="rounded-lg border border-white/70 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-[#004C8F]"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            <span className="shrink-0 rounded-lg bg-slate-950/10 px-3 py-2 text-xs font-semibold text-slate-800">
              {visibleLinkCount} service{visibleLinkCount === 1 ? "" : "s"}
            </span>
          </div>

          {visibleCards.length === 0 ? (
            <div className="mt-6 rounded-xl border border-white/60 bg-[#FFFDF5] px-6 py-12 text-center shadow-sm">
              <Search className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                No services found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try a different keyword or category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setServiceQuery("");
                  setCategory("ALL");
                }}
                className="mt-4 rounded-lg bg-[#004C8F] px-4 py-2 text-xs font-bold text-white hover:bg-[#003A6E]"
              >
                Show all services
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {visibleCards.map((card) => (
                <article
                  key={card.title}
                  className="flex flex-col rounded-xl border border-[#E8D9A8] bg-[#FFFDF5] p-5 shadow-sm"
                >
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#004C8F]">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-slate-600">
                    {card.description}
                  </p>
                  <ul className="mt-4 flex-1 space-y-1.5">
                    {card.links.map((link) =>
                      link.track ? (
                        <li key={link.label}>
                          <button
                            type="button"
                            onClick={() => openTrack()}
                            className="group flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-slate-700 hover:bg-[#F6C84C]/25 hover:text-[#004C8F]"
                          >
                            {link.label}
                            <ChevronRight className="h-3.5 w-3.5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#004C8F]" />
                          </button>
                        </li>
                      ) : (
                        <li key={link.label}>
                          <Link
                            href={link.href ?? "/"}
                            className="group flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-slate-700 hover:bg-[#F6C84C]/25 hover:text-[#004C8F]"
                          >
                            {link.label}
                            <ChevronRight className="h-3.5 w-3.5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#004C8F]" />
                          </Link>
                        </li>
                      )
                    )}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
