"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Globe2,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Search,
} from "lucide-react";
import { clearAdminSession } from "@/lib/adminSession";
import { usePortal } from "@/components/PortalProvider";
import { useCustomer } from "@/components/CustomerProvider";
import { HdfcBankLogo } from "@/components/HdfcBankLogo";

function Brand() { return <HdfcBankLogo size="sm" href="/" className="rounded-sm" />; }

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { serviceQuery, setServiceQuery, openTrack } = usePortal();
  const { customer, logout } = useCustomer();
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
    <header className="sticky top-0 z-40 shadow-md">
      <div className="bg-[#003D83] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <Brand />
          <div className="hidden items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold text-blue-50 lg:flex">
            You are in Personal Banking
            <ChevronDown className="h-3.5 w-3.5 text-blue-200" />
          </div>
          <div className="flex items-center gap-2 text-[11px] font-semibold sm:gap-4">
            <Link href="/#help" className="hidden text-blue-100 transition hover:text-white sm:inline">About Us</Link>
            <button
              type="button"
              onClick={() => (customer ? openTrack() : router.push("/login"))}
              className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-blue-50 transition hover:bg-white/20"
            >
              Track Request
            </button>
            <button
              type="button"
              className="hidden items-center gap-1 text-blue-100 transition hover:text-white sm:flex"
            >
              <Globe2 className="h-3.5 w-3.5" />
              English
              <ChevronDown className="h-3 w-3" />
            </button>
            {customer ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/account"
                  className="flex items-center gap-2 rounded-full border border-white/25 bg-white/10 py-1 pl-1 pr-3 text-blue-50 transition hover:bg-white/20"
                  title={customer.email}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#004C8F]">
                    {customer.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[110px] truncate text-[11px] font-bold sm:inline">
                    {customer.fullName.split(" ")[0]}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => { logout(); router.push("/"); }}
                  className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-blue-50 transition hover:bg-white/20"
                  aria-label="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Sign out</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded bg-[#ED232A] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-[#C0151B]"
              >
                <Lock className="h-3.5 w-3.5" /> Login
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-700">
            {customer ? (<>
              <Link href="/#digital-services" className="hover:text-[#004C8F]">Discover Products</Link>
              <Link href="/#help" className="hover:text-[#004C8F]">Need Help</Link>
              <Link href="/#emi-calculator" className="hover:text-[#004C8F]">Better Money Choices</Link>
              <Link href="/account" className="hover:text-[#004C8F]">My Requests</Link>
              <Link href="/#digital-services" className="hover:text-[#004C8F]">Offers</Link>
            </>) : <span className="text-slate-500">Sign in to access services</span>}
          </nav>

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
        </div>
      </div>
    </header>
  );
}
