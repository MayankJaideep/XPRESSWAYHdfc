"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BadgeCheck, Calculator, CheckCircle2, Clock, Headset, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { ANNUAL_INTEREST_RATE, calculateMonthlyEmi, formatCompactINR, formatINR } from "@/lib/finance";

export default function HomePage() {
  const router = useRouter();
  const [mobile, setMobile] = useState("");
  const [pan, setPan] = useState("");
  const [dob, setDob] = useState("");
  const [showRmModal, setShowRmModal] = useState(false);
  const [rmCode, setRmCode] = useState("");
  const [amount, setAmount] = useState(500000);
  const [tenure, setTenure] = useState(36);
  const emi = useMemo(() => calculateMonthlyEmi(amount, tenure), [amount, tenure]);

  function startUnassisted() {
    const params = new URLSearchParams({ mode: "unassisted", mobile, pan, dob });
    router.push(`/apply?${params.toString()}`);
  }
  function startAssisted() {
    const code = rmCode.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,15}$/.test(code)) return;
    router.push(`/apply?mode=assisted&rmCode=${encodeURIComponent(code)}`);
  }
  function lockOffer() {
    router.push(`/apply?mode=unassisted&amount=${amount}&tenure=${tenure}`);
  }

  return (
    <div>
      <section className="bg-gradient-to-r from-[#00396D] via-[#004C8F] to-[#0066B2] text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100">
              <Zap className="h-3.5 w-3.5 text-amber-300" /> Instant Personal Loan up to ₹40 Lakhs in 10 Seconds
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Fast, paperless loans with <span className="text-amber-300">XpressWay</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-blue-100 sm:text-base">
              100% digital journey, instant eligibility, transparent {ANNUAL_INTEREST_RATE}% p.a. reducing rate, and expert RM assistance when you need it.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3 max-w-xl">
              {[{ icon: Clock, t: "10-Sec Check", s: "Instant decision" }, { icon: ShieldCheck, t: "100% Digital", s: "Paperless flow" }, { icon: Headset, t: "RM Support", s: "Assisted journey" }].map((c) => (
                <div key={c.t} className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
                  <c.icon className="h-5 w-5 text-amber-300" />
                  <p className="mt-1.5 text-xs font-bold">{c.t}</p><p className="text-[11px] text-blue-100">{c.s}</p>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/apply?mode=unassisted" className="inline-flex items-center gap-2 rounded-lg bg-[#ED232A] px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-[#D11920]">Apply Now (Self-Service)<ArrowRight className="h-4 w-4" /></Link>
              <button onClick={() => setShowRmModal(true)} className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/20">Apply with RM Assistance</button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-white p-5 text-slate-900 shadow-xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">Quick Eligibility Teaser</p>
            <h2 className="mt-1 text-lg font-bold">Start in seconds</h2>
            <div className="mt-4 space-y-3">
              <input value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="Mobile Number" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#004C8F]" />
              <input value={pan} onChange={(e) => setPan(e.target.value.toUpperCase().slice(0, 10))} placeholder="PAN (ABCDE1234F)" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm uppercase outline-none focus:border-[#004C8F]" />
              <input value={dob} onChange={(e) => setDob(e.target.value)} placeholder="DOB (DD/MM/YYYY)" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#004C8F]" />
              <button onClick={startUnassisted} className="w-full rounded-lg bg-[#004C8F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#003A6E]">Continue to Apply (Prefill Step 1)</button>
              <p className="text-[11px] text-slate-500">Teaser details prefill your application. Final KYC validation happens in the form.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="flex items-center gap-2 text-[#004C8F]"><Calculator className="h-4 w-4" /><span className="text-xs font-bold uppercase tracking-wider">Interactive EMI & Eligibility Estimator</span></div>
            <h3 className="mt-2 text-xl font-bold text-slate-900">Preview your offer</h3>
            <div className="mt-5 space-y-5">
              <div>
                <div className="flex justify-between text-sm"><span className="font-medium text-slate-600">Loan Amount</span><span className="font-bold text-[#004C8F]">{formatINR(amount)}</span></div>
                <input type="range" min={50000} max={4000000} step={10000} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="hdfc-slider mt-2 w-full" style={{ background: `linear-gradient(to right,#004C8F ${((amount-50000)/(3950000))*100}%,#CBD5E1 ${((amount-50000)/(3950000))*100}%)` }} />
                <div className="mt-1 flex justify-between text-[11px] text-slate-400"><span>₹50,000</span><span>₹40,00,000</span></div>
              </div>
              <div>
                <div className="flex justify-between text-sm"><span className="font-medium text-slate-600">Tenure</span><span className="font-bold text-[#004C8F]">{tenure} months</span></div>
                <input type="range" min={12} max={60} step={6} value={tenure} onChange={(e) => setTenure(Number(e.target.value))} className="hdfc-slider mt-2 w-full" style={{ background: `linear-gradient(to right,#004C8F ${((tenure-12)/(48))*100}%,#CBD5E1 ${((tenure-12)/(48))*100}%)` }} />
                <div className="mt-1 flex justify-between text-[11px] text-slate-400"><span>12m</span><span>60m</span></div>
              </div>
              <div className="rounded-xl bg-[#004C8F] p-4 text-white">
                <p className="text-xs text-blue-200">Estimated EMI @ {ANNUAL_INTEREST_RATE}% p.a.</p>
                <p className="mt-1 text-3xl font-extrabold">{formatINR(emi, true)}</p>
                <p className="mt-1 text-xs text-blue-100">Total payable {formatINR(Math.round(emi * tenure))}</p>
              </div>
              <button onClick={lockOffer} className="inline-flex items-center gap-2 rounded-lg bg-[#ED232A] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#D11920]">Lock This Offer <ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">Journey Comparison</p>
              <div className="mt-3 space-y-3 text-sm">
                <div className="rounded-lg border border-slate-200 p-3"><p className="font-bold text-slate-900">Unassisted (Self-Service)</p><p className="text-slate-600 text-xs mt-1">Apply end-to-end digitally. Instant PRE_APPROVED or UNDER_REVIEW decision.</p></div>
                <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3"><p className="font-bold text-[#004C8F]">Assisted (RM Support)</p><p className="text-slate-600 text-xs mt-1">RM can create draft, share resume link, and customer submits final consent. Non-preapproved cases go to ASSISTED_REVIEW.</p></div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">XpressWay Features</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {["100% digital paperless flow","Instant disbursal for pre-approved customers","Dedicated Relationship Manager support","Live EMI transparency and draft resume"].map((f) => (
                  <li key={f} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" /><span>{f}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {showRmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-2 text-[#004C8F]"><Headset className="h-4 w-4" /><h3 className="font-bold">Apply with RM Assistance</h3></div>
            <p className="mt-1 text-sm text-slate-500">Enter RM code to start an assisted journey.</p>
            <input value={rmCode} onChange={(e) => setRmCode(e.target.value.toUpperCase())} placeholder="e.g. HDFC-RM-1042" className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm uppercase outline-none focus:border-[#004C8F]" />
            <p className="mt-1 text-[11px] text-slate-500">Format: 4-15 chars (A-Z, 0-9, -)</p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setShowRmModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
              <button onClick={startAssisted} className="rounded-lg bg-[#004C8F] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={!/^[A-Z0-9-]{4,15}$/.test(rmCode.trim().toUpperCase())}>Continue</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
