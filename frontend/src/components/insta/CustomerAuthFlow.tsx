"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, ChevronDown, Smartphone } from "lucide-react";

export interface ChecklistItem { text: string; }
export interface InstaAuthData {
  mobile: string;
  idType: "DOB" | "CUSTOMER_ID";
  dob: string;
  customerId: string;
}

const DEMO_OTP = "123456";

function formatDob(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

function isValidDob(v: string) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(v)) return false;
  const [dd, mm, yyyy] = v.split("/").map(Number);
  const dt = new Date(yyyy, mm - 1, dd);
  return dt.getFullYear() === yyyy && dt.getMonth() === mm - 1 && dt.getDate() === dd && yyyy >= 1900 && yyyy <= 2010;
}

export function CustomerAuthFlow({
  checklist,
  onVerified,
}: {
  checklist: ChecklistItem[];
  onVerified: (data: InstaAuthData) => void;
}) {
  const [stage, setStage] = useState<1 | 2>(1);
  const [mobile, setMobile] = useState("");
  const [idType, setIdType] = useState<"DOB" | "CUSTOMER_ID">("DOB");
  const [dob, setDob] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);

  const mobileValid = /^[6-9]\d{9}$/.test(mobile);
  const idValid = idType === "DOB" ? isValidDob(dob) : /^\d{8,10}$/.test(customerId.trim());
  const canGetOtp = mobileValid && idValid;

  useMemo(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  function sendOtp() {
    if (!canGetOtp) return;
    setOtpSent(true);
    setOtpError(null);
    setResendIn(30);
  }

  function verifyOtp() {
    if (otp !== DEMO_OTP) { setOtpError("Incorrect OTP. Use 123456 for this demo."); return; }
    onVerified({ mobile, idType, dob, customerId: customerId.trim() });
  }

  if (stage === 1) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-xl border border-slate-200 p-6 sm:p-7">
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            If &apos;Yes&apos; is your answer to the points below, you&apos;re ready to begin:
          </h2>
          <ul className="mt-5 space-y-4">
            {checklist.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E8F1FB] text-[#18478C]">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <span className="leading-relaxed">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setStage(2)}
            className="rounded-xl bg-[#1D4ED8] px-12 py-3.5 text-sm font-semibold text-white hover:bg-[#18478C] transition-colors"
          >
            Let&apos;s Begin &gt;
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md py-2">
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-800">Your Registered Mobile Number</label>
          <div className="mt-2 flex overflow-hidden rounded-lg border border-slate-300 focus-within:border-[#1D4ED8] focus-within:ring-1 focus-within:ring-[#1D4ED8]">
            <div className="flex items-center gap-1 border-r border-slate-300 bg-slate-50 px-3 text-sm text-slate-700">
              +91 <ChevronDown className="h-4 w-4 text-slate-400" />
            </div>
            <input
              inputMode="numeric"
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="Enter 10 digit mobile number"
              className="w-full px-3 py-3 text-sm outline-none"
            />
          </div>
          {mobile && !mobileValid ? <p className="mt-1 text-xs text-red-600">Enter a valid 10-digit Indian mobile number starting with 6-9.</p> : null}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800">Identify Using</label>
          <div className="mt-2 flex gap-6">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input type="radio" name="idType" checked={idType === "DOB"} onChange={() => setIdType("DOB")} className="h-4 w-4 accent-[#1D4ED8]" />
              Date of Birth
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input type="radio" name="idType" checked={idType === "CUSTOMER_ID"} onChange={() => setIdType("CUSTOMER_ID")} className="h-4 w-4 accent-[#1D4ED8]" />
              Customer ID
            </label>
          </div>
          <div className="mt-3">
            {idType === "DOB" ? (
              <input
                value={dob}
                onChange={(e) => setDob(formatDob(e.target.value))}
                placeholder="DD/MM/YYYY"
                maxLength={10}
                className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
              />
            ) : (
              <input
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="Enter 8-10 digit Customer ID"
                inputMode="numeric"
                maxLength={10}
                className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
              />
            )}
            {idType === "DOB" && dob && !isValidDob(dob) ? <p className="mt-1 text-xs text-red-600">Enter a valid date of birth (DD/MM/YYYY).</p> : null}
            {idType === "CUSTOMER_ID" && customerId && !/^\d{8,10}$/.test(customerId) ? <p className="mt-1 text-xs text-red-600">Enter a valid 8-10 digit Customer ID.</p> : null}
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-600">
          By clicking on &apos;Get OTP&apos;, I confirm that I have read and agreed to HDFC Bank&apos;s{" "}
          <a href="https://www.hdfcbank.com/personal/useful-links/privacy" target="_blank" rel="noreferrer" className="underline">Privacy Policy</a>{" "}
          and agree to receive calls, SMS and Whatsapp messages from HDFC Bank.
        </p>

        {!otpSent ? (
          <button
            type="button"
            onClick={sendOtp}
            disabled={!canGetOtp}
            className={`w-full rounded-xl py-3.5 text-sm font-semibold transition-colors ${canGetOtp ? "bg-[#1D4ED8] text-white hover:bg-[#18478C]" : "bg-[#C4D0F7] text-white cursor-not-allowed"}`}
          >
            Get OTP &gt;
          </button>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-4">
            <div className="flex items-start gap-2 text-sm text-emerald-700">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0" />
              <span>OTP sent to +91 XXXXXX{mobile.slice(-4)} <span className="text-slate-500">(Use demo OTP: {DEMO_OTP})</span></span>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800">Enter OTP</label>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-mono text-sm tracking-[0.3em] outline-none focus:border-[#1D4ED8]"
              />
              {otpError ? <p className="mt-1 text-xs text-red-600">{otpError}</p> : null}
            </div>
            <div className="flex items-center justify-between text-xs">
              <button type="button" onClick={sendOtp} disabled={resendIn > 0} className="font-semibold text-[#1D4ED8] disabled:text-slate-400">
                {resendIn > 0 ? `Resend OTP in ${resendIn}s` : "Resend OTP"}
              </button>
              <span className="text-slate-500">Demo: {DEMO_OTP}</span>
            </div>
            <button
              type="button"
              onClick={verifyOtp}
              disabled={otp.length !== 6}
              className={`w-full rounded-xl py-3.5 text-sm font-semibold transition-colors ${otp.length === 6 ? "bg-[#1D4ED8] text-white hover:bg-[#18478C]" : "bg-[#C4D0F7] text-white cursor-not-allowed"}`}
            >
              Verify &amp; Proceed &gt;
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
