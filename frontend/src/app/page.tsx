"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, BadgeCheck, CheckCircle2, ChevronRight, Clock, CreditCard, FileText, Headset,
  IndianRupee, MapPin, Percent, Phone, Search, ShieldCheck, Sparkles, UserRound, Zap,
} from "lucide-react";
import { HdfcBankLogo } from "@/components/HdfcBankLogo";
import { CustomerAuthForm } from "@/components/customer/CustomerAuthForm";
import { usePortal } from "@/components/PortalProvider";
import { useCustomer } from "@/components/CustomerProvider";
import { formatINR } from "@/lib/finance";

type HubCategory = "CARDS" | "ACCOUNTS" | "PROFILE" | "LOANS";
type CategoryFilter = "ALL" | HubCategory;
type HubLink = { label: string; href?: string; track?: boolean; keywords: string[] };
type HubCard = { category: HubCategory; title: string; description: string; links: HubLink[] };

const CATEGORY_OPTIONS: { id: CategoryFilter; label: string }[] = [
  { id: "ALL", label: "All categories" },
  { id: "CARDS", label: "Card Services" },
  { id: "ACCOUNTS", label: "Account Services" },
  { id: "PROFILE", label: "Profile & KYC" },
  { id: "LOANS", label: "Loans & Tracking" },
];

const HUB_CARDS: HubCard[] = [
  { category: "CARDS", title: "Card Services", description: "Manage your debit card securely.", links: [
    { label: "Debit Card PIN", href: "/services/debit-card-pin", keywords: ["pin","debit","card","regenerate"] },
    { label: "Hotlist / Re-issue Card", href: "/services/debit-card-hotlist", keywords: ["hotlist","block","lost","reissue"] },
  ]},
  { category: "ACCOUNTS", title: "Account Services", description: "Everyday banking, without the branch visit.", links: [
    { label: "Cheque Book Request", href: "/services/cheque-book", keywords: ["cheque","book","leaves"] },
    { label: "AePS Enable / Disable", href: "/services/aeps-control", keywords: ["aeps","aadhaar","biometric"] },
  ]},
  { category: "PROFILE", title: "Profile & KYC", description: "Keep your banking profile up to date.", links: [
    { label: "Address Change", href: "/services/address-change", keywords: ["address","change","kyc"] },
    { label: "Update PAN", href: "/services/update-pan", keywords: ["pan","update","tax","kyc"] },
  ]},
  { category: "LOANS", title: "Loans & Tracking", description: "Apply, calculate and track in one place.", links: [
    { label: "XpressWay Personal Loan", href: "/apply", keywords: ["loan","personal","apply"] },
    { label: "Track Application", track: true, keywords: ["track","status","loan"] },
    { label: "Track Service Request", track: true, keywords: ["track","status","srn"] },
    { label: "EMI Calculator", href: "/#emi-calculator", keywords: ["emi","calculator"] },
  ]},
];

function calculateEmi(principal: number, months: number, annualRate: number) {
  const monthlyRate = annualRate / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, months);
  return Math.round((principal * monthlyRate * factor) / (factor - 1));
}

export default function HomePage() {
  const { serviceQuery, setServiceQuery, openTrack } = usePortal();
  const { customer } = useCustomer();
  const [category, setCategory] = useState<CategoryFilter>("ALL");
  const [loanAmount, setLoanAmount] = useState(500000);
  const [tenure, setTenure] = useState(36);
  const [rate, setRate] = useState(10.5);

  const emi = useMemo(() => calculateEmi(loanAmount, tenure, rate), [loanAmount, tenure, rate]);
  const totalPayable = emi * tenure;
  const totalInterest = Math.max(0, totalPayable - loanAmount);

  const visibleCards = useMemo(() => {
    const term = serviceQuery.trim().toLowerCase();
    return HUB_CARDS.map((card) => {
      if (category !== "ALL" && card.category !== category) return { ...card, links: [] };
      const links = card.links.filter((link) => {
        if (!term) return true;
        return [card.title, card.description, link.label, ...link.keywords].join(" ").toLowerCase().includes(term);
      });
      return { ...card, links };
    }).filter((card) => card.links.length > 0);
  }, [serviceQuery, category]);

  const visibleLinkCount = visibleCards.reduce((t, c) => t + c.links.length, 0);

  return (
    <div className="bg-[#F4F7FB]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#003B75]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,102,178,0.55),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(246,200,76,0.12),transparent_45%)]" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full border border-white/5" />
        <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full border border-white/5" />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
          <div className="lg:col-span-7 text-white">
            <div className="mb-5"><HdfcBankLogo size="md" href="/" className="shadow-lg" /></div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100 ring-1 ring-white/15">
              <Sparkles className="h-3.5 w-3.5 text-[#F6C84C]" /> Insta Services • XpressWay Personal Loan
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[3.2rem]">
              Banking made simple,
              <span className="block text-[#F6C84C]">secure &amp; instant.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              Manage cards, update KYC, request account services, apply for XpressWay Personal Loan and track every request — all in one secure digital portal.
            </p>
            <div className="mt-7 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: ShieldCheck, label: "Secure OTP", sub: "Verified access" },
                { icon: Clock, label: "Quick Requests", sub: "Paperless flow" },
                { icon: BadgeCheck, label: "Track SRN", sub: "Real-time status" },
                { icon: Headset, label: "RM Support", sub: "Assisted journey" },
              ].map((i) => (
                <div key={i.label} className="rounded-xl border border-white/10 bg-white/8 p-3 backdrop-blur-sm">
                  <i.icon className="h-5 w-5 text-[#F6C84C]" />
                  <p className="mt-2 text-xs font-bold text-white">{i.label}</p>
                  <p className="text-[11px] text-blue-200">{i.sub}</p>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-4 text-xs text-blue-100">
              <span className="inline-flex items-center gap-1.5"><Phone className="h-4 w-4 text-[#F6C84C]" /> 1800 202 6161</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[#F6C84C]" /> Locate Branch / ATM</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-[#F6C84C]" /> 256-bit secure</span>
            </div>
          </div>

          {/* LOGIN CARD */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white p-6 shadow-2xl shadow-blue-950/30">
              {customer ? (
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#004B8D] text-lg font-bold text-white">{customer.fullName.charAt(0).toUpperCase()}</div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#004B8D]">Welcome back</p>
                      <h2 className="text-xl font-extrabold text-slate-900">{customer.fullName.split(" ")[0]}</h2>
                      <p className="text-xs text-slate-500">{customer.email}</p>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-2">
                    <Link href="/account" className="flex items-center justify-between rounded-xl bg-[#004B8D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#003A70]">My Requests &amp; Journeys <ArrowRight className="h-4 w-4" /></Link>
                    <Link href="/apply" className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 hover:border-[#004B8D]/30 hover:bg-blue-50">Apply for Personal Loan <ArrowRight className="h-4 w-4 text-[#004B8D]" /></Link>
                    <a href="#digital-services" className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 hover:border-[#004B8D]/30 hover:bg-blue-50">Explore Insta Services <ArrowRight className="h-4 w-4 text-[#004B8D]" /></a>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#004B8D]"><UserRound className="h-4 w-4 text-white" /></span>
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">Login to NetBanking</h2>
                      <p className="text-xs text-slate-500">Access services, forms &amp; journey status</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <CustomerAuthForm />
                  </div>
                  <p className="mt-4 text-center text-[11px] text-slate-400">By logging in, you agree to HDFC Bank&apos;s terms &amp; privacy policy.</p>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* QUICK SERVICES STRIP */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-0 sm:grid-cols-4">
          {[
            { icon: CreditCard, label: "Card Services", href: "#digital-services", color: "text-[#004B8D]" },
            { icon: FileText, label: "Account Services", href: "#digital-services", color: "text-[#004B8D]" },
            { icon: UserRound, label: "Profile & KYC", href: "#digital-services", color: "text-[#004B8D]" },
            { icon: IndianRupee, label: "Personal Loan", href: "/apply", color: "text-[#ED232A]" },
          ].map((s, i) => (
            <Link key={s.label} href={s.href} className={`flex items-center gap-3 px-5 py-4 hover:bg-slate-50 ${i < 3 ? "sm:border-r border-slate-200" : ""} ${i < 2 ? "border-b sm:border-b-0 border-slate-200" : ""}`}>
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 ${s.color}`}><s.icon className="h-5 w-5" /></span>
              <span className="text-sm font-semibold text-slate-800">{s.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* EMI + SERVICES - only when logged in */}
      {customer ? (
        <>
          <section id="emi-calculator" className="scroll-mt-28 bg-white py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#ED232A]">Better Money Choices</p>
                  <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">Plan your EMI before you apply.</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">Adjust loan amount, tenure and rate to see an indicative monthly repayment. Final offer is confirmed after bank review.</p>
                  <Link href={`/apply?amount=${loanAmount}&tenure=${tenure}`} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#ED232A] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#D11920]">Apply for this amount <ArrowRight className="h-4 w-4" /></Link>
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
                          <div className="flex items-center justify-between"><label className="text-xs font-bold uppercase tracking-wide text-slate-600">{c.label}</label><span className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-bold text-[#004C8F]">{c.value}</span></div>
                          <input type="range" min={c.min} max={c.max} step={c.step} value={c.v} onChange={(e) => c.set(Number(e.target.value))} className="mt-4 w-full accent-[#004C8F]" />
                          <div className="mt-1 flex justify-between text-[10px] text-slate-400"><span>{c.minL}</span><span>{c.maxL}</span></div>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-2xl bg-gradient-to-br from-[#004C8F] to-[#002E59] p-5 text-white shadow-lg">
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

          <section id="digital-services" className="scroll-mt-28 bg-gradient-to-r from-[#F8D05E] via-[#F6C84C] to-[#F3BC32] py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <p className="text-xs font-bold uppercase tracking-widest text-[#7A4A00]">Digital Services</p>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">Explore All Digital Services</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-800">Choose a service, complete OTP verification, submit and track progress using your SRN.</p>
              <div className="mt-6 flex flex-col gap-3 rounded-xl border border-white/50 bg-white/35 p-3 backdrop-blur-sm sm:flex-row sm:items-center">
                <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input value={serviceQuery} onChange={(e) => setServiceQuery(e.target.value)} placeholder="Search digital services, loans or forms..." className="w-full rounded-lg border border-white/70 bg-white px-9 py-2.5 text-sm outline-none focus:border-[#004C8F]" /></div>
                <select value={category} onChange={(e) => setCategory(e.target.value as CategoryFilter)} className="rounded-lg border border-white/70 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800">{CATEGORY_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>
                <span className="shrink-0 rounded-lg bg-slate-950/10 px-3 py-2 text-xs font-semibold text-slate-800">{visibleLinkCount} service{visibleLinkCount === 1 ? "" : "s"}</span>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {visibleCards.map((card) => (
                  <article key={card.title} className="flex flex-col rounded-xl border border-[#E8D9A8] bg-[#FFFDF5] p-5 shadow-sm">
                    <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#004C8F]">{card.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-slate-600">{card.description}</p>
                    <ul className="mt-4 flex-1 space-y-1.5">
                      {card.links.map((link) => link.track ? (
                        <li key={link.label}><button type="button" onClick={() => openTrack()} className="group flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-slate-700 hover:bg-[#F6C84C]/25 hover:text-[#004C8F]">{link.label}<ChevronRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#004C8F]" /></button></li>
                      ) : (
                        <li key={link.label}><Link href={link.href ?? "/"} className="group flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-slate-700 hover:bg-[#F6C84C]/25 hover:text-[#004C8F]">{link.label}<ChevronRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#004C8F]" /></Link></li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="rounded-2xl border border-blue-100 bg-white p-8 text-center shadow-sm">
            <ShieldCheck className="mx-auto h-10 w-10 text-[#004B8D]" />
            <h2 className="mt-3 text-2xl font-extrabold text-slate-900">Sign in to access all services</h2>
            <p className="mt-2 text-sm text-slate-600">Login to submit Insta Service requests, apply for XpressWay Personal Loan, save drafts, and track your journey status.</p>
            <a href="#" onClick={(e)=>{e.preventDefault(); window.scrollTo({top:0,behavior:"smooth"});}} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#004B8D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#003A70]">Login Now <ArrowRight className="h-4 w-4" /></a>
          </div>
        </section>
      )}
    </div>
  );
}
