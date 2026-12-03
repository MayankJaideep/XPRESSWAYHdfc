"use client";

import { Suspense } from "react";
import Link from "next/link";
import { Loader2, Lock } from "lucide-react";
import { XpressForm } from "@/components/XpressForm";
import { useCustomer } from "@/components/CustomerProvider";
import { CustomerAuthForm } from "@/components/customer/CustomerAuthForm";

function ApplyGate() {
  const { customer, ready } = useCustomer();

  if (!ready) {
    return (
      <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-20 text-sm text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#004C8F]">
              <Lock className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#004C8F]">Login required</p>
              <h1 className="text-xl font-extrabold text-slate-900">Sign in to apply for a loan</h1>
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-600">
            Please sign in (or create an account) to start or continue your XpressWay personal loan application. Your
            requests will be saved under your account.
          </p>
          <div className="mt-5">
            <CustomerAuthForm />
          </div>
          <p className="mt-4 text-center text-xs text-slate-500">
            <Link href="/#digital-services" className="font-semibold text-[#004C8F] hover:underline">
              Back to services
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return <XpressForm />;
}

export default function ApplyPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-500">Loading application...</div>
      }
    >
      <ApplyGate />
    </Suspense>
  );
}
