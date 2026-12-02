"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock, LayoutDashboard, FileText } from "lucide-react";

export function Header() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <header className="sticky top-0 z-40 border-b border-[#003B70] bg-[#004C8F] text-white shadow-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          {/* HDFC-inspired geometric emblem */}
          <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-white p-1 shadow-sm">
            <div className="relative h-full w-full bg-[#ED232A] flex items-center justify-center">
              <div className="h-3 w-3 bg-white" />
              <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-white" />
              <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white" />
              <div className="relative z-10 h-2.5 w-2.5 bg-[#004C8F]" />
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-wide sm:text-lg">
                HDFC BANK
              </span>
              <span className="hidden h-4 w-px bg-white/30 sm:inline-block" />
              <span className="rounded bg-[#ED232A] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                XpressWay
              </span>
            </div>
            <span className="text-[11px] text-blue-100">
              Instant Digital Personal Loan
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-blue-100 md:flex">
            <Lock className="h-3.5 w-3.5 text-emerald-300" />
            <span>256-bit SSL Encrypted</span>
          </div>

          <nav className="flex items-center gap-1.5 rounded-lg bg-[#00396D] p-1">
            <Link
              href="/"
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                !isAdmin
                  ? "bg-white text-[#004C8F] shadow-sm"
                  : "text-blue-100 hover:bg-white/10 hover:text-white"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Apply</span>
            </Link>
            <Link
              href="/admin"
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                isAdmin
                  ? "bg-white text-[#004C8F] shadow-sm"
                  : "text-blue-100 hover:bg-white/10 hover:text-white"
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
