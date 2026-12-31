"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Clock,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { HdfcBankLogo } from "@/components/HdfcBankLogo";
import { CustomerAuthForm } from "@/components/customer/CustomerAuthForm";
import { useCustomer } from "@/components/CustomerProvider";

export default function LoginPage() {
  const router = useRouter();
  const { customer, ready, logout } = useCustomer();

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-[#0C2D70] text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,102,178,0.55),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(246,200,76,0.14),transparent_45%)]" />
        <div className="absolute -right-28 -top-28 h-[420px] w-[420px] rounded-full border border-white/10" />
        <div className="absolute -right-12 -top-12 h-[280px] w-[280px] rounded-full border border-white/10" />
        <div className="absolute -bottom-32 -left-20 h-[360px] w-[360px] rounded-full bg-[#F6C84C]/10 blur-3xl" />

        <div className="relative px-10 pt-10 xl:px-16">
          <div className="inline-flex rounded-md bg-white/10 p-1.5 ring-1 ring-white/15">
            <HdfcBankLogo size="md" href="/" />
          </div>
        </div>

        <div className="relative max-w-lg px-10 xl:px-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100">
            <ShieldCheck className="h-3.5 w-3.5 text-[#F6C84C]" /> Secure NetBanking Access
          </div>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            Your banking,
            <span className="block text-[#F6C84C]">one login away.</span>
          </h1>
          <p className="mt-5 text-sm leading-7 text-blue-100 xl:text-base">
            Sign in to manage Insta Services, apply for XpressWay Personal Loan,
            save your journeys and track every request in real time.
          </p>

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {[
              { icon: ShieldCheck, title: "256-bit Encryption", sub: "Protected sessions" },
              { icon: BadgeCheck, title: "Instant Tracking", sub: "SRN & status updates" },
              { icon: Clock, title: "Paperless Requests", sub: "Submit in minutes" },
              { icon: Lock, title: "OTP Verified", sub: "Secure access" },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm">
                <item.icon className="h-5 w-5 text-[#F6C84C]" />
                <p className="mt-3 text-sm font-bold text-white">{item.title}</p>
                <p className="text-xs text-blue-200">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative border-t border-white/10 px-10 py-6 text-xs text-blue-200 xl:px-16">
          HDFC Bank never asks for your PIN, OTP, password or CVV.
        </div>
      </section>

      <section className="flex flex-col bg-white px-4 py-8 sm:px-8 lg:px-12 xl:px-20">
        <div className="flex items-center justify-between lg:justify-end">
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-md bg-white/10 p-1.5 lg:hidden">
            <HdfcBankLogo size="sm" href={null} />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#004C8F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-8">
          {!ready ? (
            <div className="text-center text-sm text-slate-500">Loading...</div>
          ) : customer ? (
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#004C8F] text-lg font-extrabold text-white">
                  {customer.fullName.charAt(0).toUpperCase()}
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">Welcome back</p>
                  <h2 className="text-2xl font-extrabold text-slate-900">{customer.fullName}</h2>
                  <p className="text-xs text-slate-500">{customer.email}</p>
                </div>
              </div>
              <div className="mt-8 grid gap-3">
                <button
                  type="button"
                  onClick={() => router.push("/account")}
                  className="flex items-center justify-between rounded-md bg-[#004C8F] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#003A70]"
                >
                  Go to My Account <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => { logout(); router.push("/"); }}
                  className="rounded-md border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-1 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-md bg-blue-50 text-[#004C8F]">
                  <Lock className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2A44]">
                    NetBanking Login
                  </h2>
                  <p className="text-xs text-slate-500">
                    Sign in to access your HDFC Bank Insta Services
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <CustomerAuthForm onSuccess={() => router.push("/account")} />
              </div>

              <div className="mt-8 rounded-lg border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs leading-5 text-blue-900">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#004C8F]" />
                  <p>
                    This is a demonstration portal. Do not enter real banking
                    credentials; use any email and an 8+ character password to
                    create a demo account.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="text-center text-[11px] text-slate-400">
          &copy; {new Date().getFullYear()} HDFC Bank Insta Services Demo
        </div>
      </section>
    </div>
  );
}
