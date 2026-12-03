"use client";

import type { ReactNode } from "react";
import { HelpCircle, MapPin } from "lucide-react";
import { HdfcBankLogo } from "@/components/HdfcBankLogo";

export function InstaServiceShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F3F6FA] flex flex-col">
      <header className="bg-[#18478C] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <HdfcBankLogo size="sm" href="/" />
          <nav className="flex items-center text-sm font-medium">
            <a href="https://near-me.hdfcbank.com/branch-atm-locator/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-1 hover:text-blue-100">
              <MapPin className="h-4 w-4" /> Locate us
            </a>
            <span className="h-5 w-px bg-white/25" />
            <a href="https://www.hdfcbank.com/personal/need-help/contact-us" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-1 hover:text-blue-100">
              <HelpCircle className="h-4 w-4" /> Help
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-200/60">
          <div className="bg-gradient-to-r from-[#B8DFF5] via-[#D6ECF8] to-[#C2E4F6] px-6 py-7 sm:px-8 sm:py-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">{title}</h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">{subtitle}</p>
              </div>
              <div className="hidden shrink-0 md:block" aria-hidden>
                <svg width="210" height="120" viewBox="0 0 210 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="86" y="18" width="72" height="48" rx="4" fill="white" stroke="#18478C" strokeWidth="2.5"/>
                  <rect x="92" y="24" width="60" height="32" rx="2" fill="#E8F3FC"/>
                  <path d="M78 72h88l8 14H70l8-14Z" fill="#18478C"/>
                  <circle cx="46" cy="46" r="12" fill="#FCD5B5"/>
                  <path d="M34 108c0-13.255 10.745-24 24-24s24 10.745 24 24" fill="#1D4ED8"/>
                  <path d="M46 34c7 0 12 5 12 12h-24c0-7 5-12 12-12Z" fill="#2B3A67"/>
                  <rect x="98" y="30" width="18" height="10" rx="1.5" fill="#1D4ED8" opacity="0.8"/>
                  <rect x="120" y="30" width="26" height="2.5" rx="1" fill="#94B8D8"/>
                  <rect x="120" y="36" width="20" height="2.5" rx="1" fill="#94B8D8"/>
                  <rect x="120" y="42" width="24" height="2.5" rx="1" fill="#94B8D8"/>
                </svg>
              </div>
            </div>
          </div>

          <div className="px-4 py-6 sm:px-8 sm:py-8">{children}</div>
        </div>
      </main>

      <footer className="bg-[#18478C] text-white text-xs sm:text-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <span>© Copyright HDFC Bank Ltd.</span>
          <a href="https://www.hdfcbank.com/personal/need-help/contact-us" target="_blank" rel="noreferrer" className="hover:underline">
            Contact Support
          </a>
        </div>
      </footer>
    </div>
  );
}
