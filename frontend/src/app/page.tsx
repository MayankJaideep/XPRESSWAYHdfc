import { CheckCircle2, Clock, FileCheck2, Shield, Zap } from "lucide-react";
import { XpressForm } from "@/components/XpressForm";

export default function HomePage() {
  return (
    <div>
      {/* HDFC XpressWay Hero Strip */}
      <section className="bg-gradient-to-r from-[#00396D] via-[#004C8F] to-[#0066B2] text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100">
                <Zap className="h-3.5 w-3.5 text-amber-300" />
                <span>XpressWay Instant Digital Disbursal</span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                Personal Loan up to{" "}
                <span className="text-amber-300">₹40,00,000</span> in 4 Easy
                Steps
              </h1>
              <p className="mt-2 text-sm text-blue-100 sm:text-base">
                Zero physical paperwork, transparent 10.50% p.a. reducing
                interest rate, and instant pre-approval eligibility decision.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
                <Clock className="h-5 w-5 text-amber-300" />
                <p className="mt-1.5 text-xs font-bold">10-Sec Check</p>
                <p className="text-[11px] text-blue-100">Instant status</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
                <FileCheck2 className="h-5 w-5 text-emerald-300" />
                <p className="mt-1.5 text-xs font-bold">100% Digital</p>
                <p className="text-[11px] text-blue-100">No branch visit</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
                <Shield className="h-5 w-5 text-sky-300" />
                <p className="mt-1.5 text-xs font-bold">10.50% p.a.</p>
                <p className="text-[11px] text-blue-100">Fixed reducing</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Wizard + Trust Highlights */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <XpressForm />
          </div>

          <aside className="space-y-4 lg:col-span-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-bold text-[#004C8F]">
                XpressWay Eligibility Rules
              </h2>
              <ul className="mt-3 space-y-3 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Minimum net monthly income of{" "}
                    <strong className="text-slate-900">₹15,000</strong> to apply
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong className="text-slate-900">PRE_APPROVED</strong> if
                    income &ge; ₹25,000 and loan &le; 20x income
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Flexible tenure from{" "}
                    <strong className="text-slate-900">12 to 60 months</strong>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Loan amount from{" "}
                    <strong className="text-slate-900">
                      ₹50,000 to ₹40,00,000
                    </strong>
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">
                Need Help?
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Keep your PAN card and employer details handy for seamless KYC
                verification.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
