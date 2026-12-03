"use client";

import Link from "next/link";
import { ArrowRight, Mail, Phone, ShieldCheck } from "lucide-react";
import { usePortal } from "@/components/PortalProvider";

const FOOTER_COLUMNS = [
  {
    title: "Products",
    links: [
      { label: "XpressWay Personal Loan", href: "/apply" },
      { label: "Debit Card Services", href: "/services/debit-card-pin" },
      { label: "Cheque Book", href: "/services/cheque-book" },
      { label: "AePS Control", href: "/services/aeps-control" },
    ],
  },
  {
    title: "Insta Services",
    links: [
      { label: "Debit Card PIN", href: "/services/debit-card-pin" },
      { label: "Hotlist / Re-issue Card", href: "/services/debit-card-hotlist" },
      { label: "Address Change", href: "/services/address-change" },
      { label: "Update PAN", href: "/services/update-pan" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Track Request", action: "track" as const },
      { label: "Apply for Loan", href: "/apply" },
      { label: "Explore Services", href: "/#digital-services" },
      { label: "EMI Calculator", href: "/#emi-calculator" },
    ],
  },
];

export function Footer() {
  const { openTrack } = usePortal();

  return (
    <footer id="help" className="scroll-mt-28 bg-[#111827] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#ED232A] text-[9px] font-black tracking-tight text-white">
                HDFC
              </span>
              <span className="text-base font-extrabold tracking-wide text-white">
                HDFC BANK
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
              Insta Services for everyday banking — debit card, cheque book,
              address, PAN and AePS requests, plus the XpressWay personal loan
              journey.
            </p>
            <div className="mt-5 space-y-2 text-xs text-slate-400">
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#F6C84C]" />
                Personal Banking: 1800 202 6161
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#F6C84C]" />
                support@hdfcbank.example
              </p>
            </div>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className="lg:col-span-2">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#F6C84C]">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {column.links.map((link) =>
                  "action" in link && link.action === "track" ? (
                    <li key={link.label}>
                      <button
                        type="button"
                        onClick={() => openTrack()}
                        className="text-left text-slate-400 transition hover:text-white"
                      >
                        {link.label}
                      </button>
                    </li>
                  ) : (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-slate-400 transition hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#F6C84C]">
              Need Help?
            </h3>
            <p className="mt-4 text-sm text-slate-400">
              Every submission gets a reference ID you can track online.
            </p>
            <button
              type="button"
              onClick={() => openTrack()}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#F6C84C] px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-[#F3BC32]"
            >
              Track a request <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6">
          <div className="flex flex-col gap-4 text-[11px] leading-5 text-slate-500 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-2 lg:max-w-3xl">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <p>
                Security note: HDFC Bank never asks for your PIN, OTP, password or
                card CVV over phone, email or SMS. This is a demonstration portal
                for digital service requests and loan review workflows; do not enter
                real banking credentials.
              </p>
            </div>
            <p className="shrink-0">
              &copy; {new Date().getFullYear()} HDFC Bank Insta Services Demo
            </p>
          </div>
          <p className="mt-4 text-[11px] text-slate-600">
            Personal loans at 10.50% p.a. reducing balance, maximum tenure 60 months.
            All loan applications are subject to bank review and approval.
          </p>
        </div>
      </div>
    </footer>
  );
}
