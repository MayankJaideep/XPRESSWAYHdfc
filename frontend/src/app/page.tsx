"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight, BadgeCheck, Calculator, ChevronRight, Clock, CreditCard, FileText,
  Headset, IndianRupee, Lock, MapPin, Percent, Phone, Search,
  ShieldCheck, UserRound, type LucideIcon,
} from "lucide-react";
import { HdfcBankLogo } from "@/components/HdfcBankLogo";
import { usePortal } from "@/components/PortalProvider";
import { useCustomer } from "@/components/CustomerProvider";
import { formatINR } from "@/lib/finance";

type HubCategory = "CARDS" | "ACCOUNTS" | "PROFILE" | "LOANS";
type CategoryFilter = "ALL" | HubCategory;
type Tile = {
  label: string;
  subtitle: string;
  href?: string;
  track?: boolean;
  icon: LucideIcon;
  category: HubCategory;
  accent: string;
  keywords: string[];
};

const CATEGORY_OPTIONS: { id: CategoryFilter; label: string }[] = [
  { id: "ALL", label: "All services" },
  { id: "CARDS", label: "Cards" },
  { id: "ACCOUNTS", label: "Account Services" },
  { id: "PROFILE", label: "Profile & KYC" },
  { id: "LOANS", label: "Loans" },
];

const SERVICE_TILES: Tile[] = [
  { label: "Debit Card PIN", subtitle: "Regenerate instantly", href: "/services/debit-card-pin", icon: CreditCard, category: "CARDS", accent: "bg-blue-50 text-[#004C8F]", keywords: ["pin", "atm", "card"] },
  { label: "Hotlist / Re-issue", subtitle: "Block a lost card", href: "/services/debit-card-hotlist", icon: ShieldCheck, category: "CARDS", accent: "bg-red-50 text-[#D71920]", keywords: ["block", "lost", "reissue"] },
  { label: "Cheque Book", subtitle: "Request new leaves", href: "/services/cheque-book", icon: FileText, category: "ACCOUNTS", accent: "bg-sky-50 text-[#0369A1]", keywords: ["cheque", "leaves"] },
  { label: "AePS Control", subtitle: "Enable or disable", href: "/services/aeps-control", icon: ShieldCheck, category: "ACCOUNTS", accent: "bg-indigo-50 text-[#4338CA]", keywords: ["aadhaar", "biometric"] },
  { label: "Address Change", subtitle: "Update KYC address", href: "/services/address-change", icon: MapPin, category: "PROFILE", accent: "bg-emerald-50 text-[#047857]", keywords: ["kyc", "address"] },
  { label: "Update PAN", subtitle: "Link PAN records", href: "/services/update-pan", icon: UserRound, category: "PROFILE", accent: "bg-amber-50 text-[#B45309]", keywords: ["pan", "tax"] },
  { label: "Personal Loan", subtitle: "XpressWay instant apply", href: "/apply", icon: IndianRupee, category: "LOANS", accent: "bg-red-50 text-[#D71920]", keywords: ["loan", "apply", "emi"] },
  { label: "Track Request", subtitle: "Check live status", track: true, icon: Search, category: "LOANS", accent: "bg-blue-50 text-[#004C8F]", keywords: ["track", "status", "srn"] },
];

function calculateEmi(principal: number, months: number, annualRate: number) {
  const monthlyRate = annualRate / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, months);
  return Math.round((principal * monthlyRate * factor) / (factor - 1));
}

export default function HomePage() {
  const router = useRouter();
  const { serviceQuery, setServiceQuery } = usePortal();
  const { customer } = useCustomer();
  const [category, setCategory] = useState<CategoryFilter>("ALL");
  const [loanAmount, setLoanAmount] = useState(500000);
  const [tenure, setTenure] = useState(36);
  const [rate, setRate] = useState(10.5);

  const emi = useMemo(() => calculateEmi(loanAmount, tenure, rate), [loanAmount, tenure, rate]);
  const totalPayable = emi * tenure;
  const totalInterest = Math.max(0, totalPayable - loanAmount);

  const visibleTiles = useMemo(() => {
    const term = serviceQuery.trim().toLowerCase();
    return SERVICE_TILES.filter((tile) => {
      if (category !== "ALL" && tile.category !== category) return false;
      if (!term) return true;
      return [tile.label, tile.subtitle, ...tile.keywords].join(" ").toLowerCase().includes(term);
    });
  }, [serviceQuery, category]);

  function handleTile(tile: Tile) {
    if (tile.track) {
      if (customer) router.push("/account");
      else router.push("/login");
      return;
    }
    if (tile.href) router.push(tile.href);
  }

  function jumpToSection(next: CategoryFilter) {
    setServiceQuery("");
    setCategory(next);
    document.getElementById("digital-services")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="bg-[#F2F6FB]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#003B75]">
        <div
          aria-hidden
          className="absolute inset-0 bg-[url('/imagehdfc1.png')] bg-cover bg-center"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#002A57]/92 via-[#003B75]/80 to-[#003B75]/35" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-3xl text-white">
            <div className="mb-5 inline-flex rounded-md bg-white/10 p-1.5 ring-1 ring-white/20">
              <HdfcBankLogo size="md" href="/" />
            </div>
            <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[3.4rem]">
              Banking made simple,
              <span className="block text-[#F6C84C]">secure &amp; instant.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              Manage cards, update KYC, request account services, apply for XpressWay
              Personal Loan and track every request — all in one secure digital portal.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={customer ? "/account" : "/login"}
                className="inline-flex items-center gap-2 rounded-md bg-[#ED232A] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/25 transition hover:bg-[#C0151B]"
              >
                <Lock className="h-4 w-4" /> {customer ? "My Account" : "Login to NetBanking"}
              </Link>
              <Link
                href="/apply"
                className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Apply for Personal Loan <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-4 text-xs text-blue-100">
              <span className="inline-flex items-center gap-1.5"><Phone className="h-4 w-4 text-[#F6C84C]" /> 1800 202 6161</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[#F6C84C]" /> Locate Branch / ATM</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-[#F6C84C]" /> 256-bit secure</span>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY STRIP */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-0 sm:grid-cols-4">
          {[
            { id: "CARDS" as const, icon: CreditCard, label: "Card Services" },
            { id: "ACCOUNTS" as const, icon: FileText, label: "Account Services" },
            { id: "PROFILE" as const, icon: UserRound, label: "Profile & KYC" },
            { id: "LOANS" as const, icon: IndianRupee, label: "Personal Loan" },
          ].map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => jumpToSection(s.id)}
              className={`flex items-center gap-3 px-5 py-4 text-left transition hover:bg-slate-50 ${i < 3 ? "border-slate-200 sm:border-r" : ""} ${i < 2 ? "border-b border-slate-200 sm:border-b-0" : ""}`}
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 ${s.id === "LOANS" ? "text-[#D71920]" : "text-[#004C8F]"}`}>
                <s.icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold text-slate-800">{s.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* EMI CALCULATOR - only when logged in */}
      {customer ? (
        <section id="emi-calculator" className="scroll-mt-28 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-xs font-bold uppercase tracking-widest text-[#D71920]">Better Money Choices</p>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">Plan your EMI before you apply.</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">Adjust loan amount, tenure and rate to see an indicative monthly repayment. Final offer is confirmed after bank review.</p>
                <Link href={`/apply?amount=${loanAmount}&tenure=${tenure}`} className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#D71920] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#C0151B]">Apply for this amount <ArrowRight className="h-4 w-4" /></Link>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 lg:col-span-8">
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="space-y-5">
                    {[
                      { label: "Loan amount", value: formatINR(loanAmount), min: 50000, max: 4000000, step: 10000, v: loanAmount, set: setLoanAmount, minL: "₹50,000", maxL: "₹40,00,000" },
                      { label: "Tenure", value: `${tenure} months`, min: 12, max: 60, step: 6, v: tenure, set: setTenure, minL: "12 months", maxL: "60 months" },
                      { label: "Interest rate", value: `${rate.toFixed(1)}% p.a.`, min: 8.5, max: 15, step: 0.1, v: rate, set: setRate, minL: "8.5%", maxL: "15.0%" },
                    ].map((c) => (
                      <div key={c.label}>
                        <div className="flex items-center justify-between"><label className="text-xs font-bold uppercase tracking-wide text-slate-600">{c.label}</label><span className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-bold text-[#004B8D]">{c.value}</span></div>
                        <input type="range" min={c.min} max={c.max} step={c.step} value={c.v} onChange={(e) => c.set(Number(e.target.value))} className="mt-4 w-full accent-[#004B8D]" />
                        <div className="mt-1 flex justify-between text-[10px] text-slate-400"><span>{c.minL}</span><span>{c.maxL}</span></div>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-2xl bg-gradient-to-br from-[#004B8D] to-[#002E59] p-5 text-white shadow-lg">
                    <div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-wider text-blue-200">Indicative EMI</span><span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px]"><Percent className="h-3 w-3" /> {rate.toFixed(1)}%</span></div>
                    <p className="mt-2 text-3xl font-extrabold">{formatINR(emi, true)}</p>
                    <p className="mt-1 text-xs text-blue-200">for {tenure} months</p>
                    <div className="mt-6 space-y-2 border-t border-white/15 pt-4 text-xs">
                      <div className="flex justify-between"><span className="text-blue-200">Principal</span><span className="font-semibold">{formatINR(loanAmount)}</span></div>
                      <div className="flex justify-between"><span className="text-blue-200">Total interest</span><span className="font-semibold">{formatINR(totalInterest)}</span></div>
                      <div className="flex justify-between border-t border-white/15 pt-2 font-bold"><span>Total repayment</span><span>{formatINR(totalPayable)}</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* DIGITAL SERVICES */}
      <section id="digital-services" className="relative scroll-mt-28 overflow-hidden bg-gradient-to-br from-[#FFE07A] via-[#F8C946] to-[#F2B92E] py-12">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[url('/imagehdfc2.png')] bg-cover bg-center opacity-[0.10] mix-blend-multiply" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#7A4A00]">Digital Services</p>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">Explore All Insta Services</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-800">
                Pick a card to start a request, complete OTP verification, and track progress with your SRN.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/40 px-4 py-2 text-xs font-bold text-slate-900 backdrop-blur-sm">
              <ShieldCheck className="h-4 w-4 text-[#004C8F]" /> {visibleTiles.length} services available
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-xl border border-white/50 bg-white/40 p-3 backdrop-blur-sm sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input value={serviceQuery} onChange={(e) => setServiceQuery(e.target.value)} placeholder="Search services, loans or forms..." className="w-full rounded-lg border border-white/70 bg-white px-9 py-2.5 text-sm outline-none focus:border-[#004C8F]" />
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {CATEGORY_OPTIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setCategory(o.id)}
                  className={`shrink-0 rounded-lg px-3.5 py-2.5 text-xs font-bold transition ${category === o.id ? "bg-[#004C8F] text-white shadow-sm" : "border border-white/70 bg-white text-slate-800 hover:bg-blue-50"}`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {visibleTiles.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {visibleTiles.map((tile) => (
                <button
                  key={tile.label}
                  type="button"
                  onClick={() => handleTile(tile)}
                  className="group flex flex-col rounded-xl border border-[#E8D9A8] bg-[#FFFDF5] p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#004C8F]/30 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#004C8F]"
                >
                  <span className={`flex h-12 w-12 items-center justify-center rounded-xl shadow-sm transition group-hover:scale-105 ${tile.accent}`}>
                    <tile.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 text-sm font-extrabold text-[#0F2A44] group-hover:text-[#004C8F]">{tile.label}</h3>
                  <p className="mt-1 flex-1 text-xs leading-5 text-slate-600">{tile.subtitle}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#004C8F]">
                    Open service <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-white/60 bg-white/50 px-4 py-10 text-center text-sm font-semibold text-slate-700">
              No services match your search.
            </div>
          )}
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-8 sm:px-6 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, title: "Secure OTP", sub: "Verified access" },
            { icon: Clock, title: "Quick Requests", sub: "Paperless flow" },
            { icon: BadgeCheck, title: "Track SRN", sub: "Real-time status" },
            { icon: Headset, title: "RM Support", sub: "Assisted journey" },
          ].map((i) => (
            <div key={i.title} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#004C8F]"><i.icon className="h-5 w-5" /></span>
              <div>
                <p className="text-xs font-extrabold text-slate-900">{i.title}</p>
                <p className="text-[11px] text-slate-500">{i.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {!customer ? (
        <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-white p-8 shadow-sm md:flex-row">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#004C8F]"><Calculator className="h-6 w-6" /></span>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Ready to get started?</h2>
                <p className="mt-1 text-sm text-slate-600">Sign in to save drafts, plan your EMI and track every request in one place.</p>
              </div>
            </div>
            <Link href="/login" className="inline-flex shrink-0 items-center gap-2 rounded-md bg-[#004C8F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#003A70]">
              Login Now <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}
