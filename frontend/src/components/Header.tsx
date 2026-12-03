"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  FileText,
  Globe2,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { clearAdminSession } from "@/lib/adminSession";
import { usePortal } from "@/components/PortalProvider";
import { useCustomer } from "@/components/CustomerProvider";
import { CustomerAuthForm } from "@/components/customer/CustomerAuthForm";

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#ED232A] text-[9px] font-black tracking-tight text-white">
        HDFC
      </span>
      <span className="text-base font-extrabold tracking-wide text-white">
        HDFC BANK
      </span>
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { serviceQuery, setServiceQuery, openTrack } = usePortal();
  const { customer, logout } = useCustomer();
  const [loginOpen, setLoginOpen] = useState(false);
  const isAdmin = pathname?.startsWith("/admin");
  const isAdminLogin = pathname === "/admin/login";

  function handleLogout() {
    clearAdminSession();
    router.replace("/admin/login");
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pathname !== "/") {
      router.push("/#digital-services");
      return;
    }
    document
      .getElementById("digital-services")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (isAdmin) {
    return (
      <header className="sticky top-0 z-40 border-b border-[#003B70] bg-[#004C8F] text-white shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Brand />
            <span className="hidden h-4 w-px bg-white/30 sm:inline-block" />
            <span className="hidden rounded bg-[#ED232A] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider sm:inline-block">
              Staff Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <nav className="flex items-center gap-1 rounded-lg bg-[#00396D] p-1">
              <Link
                href="/admin/dashboard"
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  pathname === "/admin/dashboard"
                    ? "bg-white text-[#004C8F] shadow-sm"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              <Link
                href="/"
                className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold text-blue-100 transition hover:bg-white/10 hover:text-white"
              >
                <Home className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Portal</span>
              </Link>
            </nav>
            {!isAdminLogin ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            ) : null}
          </div>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-40 shadow-md">
        <div className="bg-[#004C8F] text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <Brand />
            <div className="hidden items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold text-blue-50 lg:flex">
              You are in Personal Banking
              <ChevronDown className="h-3.5 w-3.5 text-blue-200" />
            </div>
            <div className="flex items-center gap-2 text-[11px] font-semibold sm:gap-4">
              <Link
                href="/#help"
                className="hidden text-blue-100 transition hover:text-white sm:inline"
              >
                About Us
              </Link>
              <button
                type="button"
                onClick={() => openTrack()}
                className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-blue-50 transition hover:bg-white/20"
              >
                Track Request
              </button>
              {customer ? (
                <Link
                  href="/account"
                  className="hidden rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-blue-50 transition hover:bg-white/20 sm:inline"
                >
                  My Requests
                </Link>
              ) : null}
              <button
                type="button"
                className="hidden items-center gap-1 text-blue-100 transition hover:text-white sm:flex"
              >
                <Globe2 className="h-3.5 w-3.5" />
                English
                <ChevronDown className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        <div className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-700">
              <Link href="/#digital-services" className="hover:text-[#004C8F]">
                Discover Products
              </Link>
              <Link href="/#help" className="hover:text-[#004C8F]">
                Need Help
              </Link>
              <Link href="/#emi-calculator" className="hover:text-[#004C8F]">
                Better Money Choices
              </Link>
              <Link href="/#digital-services" className="hover:text-[#004C8F]">
                Offers
              </Link>
            </nav>

            <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
              <form
                onSubmit={handleSearch}
                className="hidden w-52 items-center gap-2 rounded-full border border-slate-300 bg-slate-50 px-3 py-1.5 lg:flex xl:w-72"
              >
                <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <input
                  value={serviceQuery}
                  onChange={(event) => setServiceQuery(event.target.value)}
                  placeholder="Search services, loans, forms..."
                  aria-label="Search services, loans and forms"
                  className="min-w-0 flex-1 bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400"
                />
              </form>
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="inline-flex items-center gap-1.5 rounded bg-[#ED232A] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-[#D11920]"
              >
                <Lock className="h-3.5 w-3.5" />
                {customer ? "Account" : "Login"}
              </button>
            </div>
          </div>
        </div>
      </header>

      {loginOpen ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#004C8F]">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {customer
                      ? `Welcome, ${customer.fullName.split(" ")[0]}`
                      : "Personal Banking Login"}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {customer
                      ? customer.email
                      : "Sign in to save and track your requests."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLoginOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close login"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {customer ? (
              <div className="mt-5">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                  Your loan applications and Insta Service requests are linked to
                  this account and stay available when you return.
                </div>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <Link
                    href="/account"
                    onClick={() => setLoginOpen(false)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#004C8F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#003A6E]"
                  >
                    <FileText className="h-4 w-4" /> My Requests
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setLoginOpen(false);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <Link
                    href="/#digital-services"
                    onClick={() => setLoginOpen(false)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Explore services
                  </Link>
                  <Link
                    href="/apply"
                    onClick={() => setLoginOpen(false)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <FileText className="h-3.5 w-3.5" /> Apply for loan
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                  Customer net-banking login is not enabled in this demo. You can
                  still use Insta Services or apply for an XpressWay personal loan.
                  Sign in below to keep track of everything you submit.
                </div>

                <div className="mt-5">
                  <CustomerAuthForm onSuccess={() => setLoginOpen(false)} />
                </div>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <Link
                    href="/#digital-services"
                    onClick={() => setLoginOpen(false)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Explore services
                  </Link>
                  <Link
                    href="/apply"
                    onClick={() => setLoginOpen(false)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <FileText className="h-3.5 w-3.5" /> Apply for loan
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
