"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2, Lock, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCustomer } from "@/components/CustomerProvider";

type Tab = "personal" | "rm";
type Mode = "login" | "register";

const loginSchema = z.object({
  email: z.string().trim().min(1, "Customer ID / User ID is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password / IPIN is required"),
});

const registerSchema = z.object({
  fullName: z.string().trim().min(3, "Enter your full name"),
  email: z.string().trim().email("Enter a valid email address"),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

interface Props {
  onSuccess?: () => void;
  defaultMode?: Mode;
}

export function CustomerAuthForm({ onSuccess, defaultMode = "login" }: Props) {
  const router = useRouter();
  const { login, register: registerCustomer } = useCustomer();
  const [tab, setTab] = useState<Tab>("personal");
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  const registerForm = useForm<RegisterForm>({ resolver: zodResolver(registerSchema), defaultValues: { fullName: "", email: "", mobile: "", password: "" } });

  function switchTab(next: Tab) {
    setTab(next);
    setFormError(null);
    setMode("login");
  }

  async function handleLogin(values: LoginForm) {
    setSubmitting(true);
    setFormError(null);
    try {
      await login(values.email, values.password);
      onSuccess?.();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegister(values: RegisterForm) {
    setSubmitting(true);
    setFormError(null);
    try {
      await registerCustomer(values);
      onSuccess?.();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to create account.");
    } finally {
      setSubmitting(false);
    }
  }

  const input = "w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#004B8D] focus:ring-2 focus:ring-[#004B8D]/10";
  const label = "mb-1.5 block text-[13px] font-medium text-slate-700";

  return (
    <div>
      <div className="mb-5 flex border-b border-slate-200">
        <button
          type="button"
          onClick={() => switchTab("personal")}
          className={`relative px-4 py-2.5 text-sm font-semibold transition ${tab === "personal" ? "text-[#004B8D]" : "text-slate-500 hover:text-slate-700"}`}
        >
          Personal Banking
          {tab === "personal" ? <span className="absolute inset-x-0 -bottom-px h-0.5 bg-[#004B8D]" /> : null}
        </button>
        <button
          type="button"
          onClick={() => switchTab("rm")}
          className={`relative px-4 py-2.5 text-sm font-semibold transition ${tab === "rm" ? "text-[#004B8D]" : "text-slate-500 hover:text-slate-700"}`}
        >
          Relationship Manager
          {tab === "rm" ? <span className="absolute inset-x-0 -bottom-px h-0.5 bg-[#004B8D]" /> : null}
        </button>
      </div>

      {tab === "rm" ? (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Staff / Relationship Manager access for reviewing applications and service requests.</p>
          <button
            type="button"
            onClick={() => { onSuccess?.(); router.push("/admin/login"); }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#004B8D] px-4 py-3 text-sm font-bold text-white hover:bg-[#003A70]"
          >
            <Lock className="h-4 w-4" /> Continue to Staff Login
          </button>
          <p className="text-center text-[11px] text-slate-400">Authorized HDFC Bank staff only.</p>
        </div>
      ) : mode === "login" ? (
        <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4" noValidate>
          <div>
            <label className={label}>Customer ID / User ID (Email)</label>
            <input {...loginForm.register("email")} type="email" autoComplete="username" placeholder="Enter your registered email" className={input} />
            {loginForm.formState.errors.email ? <p className="mt-1 text-xs text-red-600">{loginForm.formState.errors.email.message}</p> : null}
          </div>

          <div>
            <label className={label}>Password / IPIN</label>
            <div className="relative">
              <input
                {...loginForm.register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                className={`${input} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {loginForm.formState.errors.password ? <p className="mt-1 text-xs text-red-600">{loginForm.formState.errors.password.message}</p> : null}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" className="h-3.5 w-3.5 rounded border-slate-300 text-[#004B8D] focus:ring-[#004B8D]" />
            Remember me (for this demo)
          </label>

          {formError ? <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{formError}</div> : null}

          <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#004B8D] px-4 py-3 text-sm font-bold tracking-wide text-white hover:bg-[#003A70] disabled:opacity-70">
            {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> SIGNING IN...</> : "LOGIN"}
          </button>

          <div className="flex items-center justify-between gap-3 text-xs">
            <button type="button" onClick={() => { setMode("register"); setFormError(null); }} className="font-semibold text-[#004B8D] hover:underline">
              Register for NetBanking
            </button>
            <span className="text-slate-400">Forgot Password / IPIN?</span>
          </div>

          <div className="flex items-center gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Secure Login • Your credentials are protected</span>
          </div>
        </form>
      ) : (
        <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-3.5" noValidate>
          <div>
            <label className={label}>Full Name</label>
            <input {...registerForm.register("fullName")} autoComplete="name" placeholder="As per bank records" className={input} />
            {registerForm.formState.errors.fullName ? <p className="mt-1 text-xs text-red-600">{registerForm.formState.errors.fullName.message}</p> : null}
          </div>
          <div>
            <label className={label}>Email (Customer ID)</label>
            <input {...registerForm.register("email")} type="email" autoComplete="email" placeholder="you@example.com" className={input} />
            {registerForm.formState.errors.email ? <p className="mt-1 text-xs text-red-600">{registerForm.formState.errors.email.message}</p> : null}
          </div>
          <div>
            <label className={label}>Mobile Number</label>
            <input {...registerForm.register("mobile")} autoComplete="tel" placeholder="10-digit mobile number" className={input} />
            {registerForm.formState.errors.mobile ? <p className="mt-1 text-xs text-red-600">{registerForm.formState.errors.mobile.message}</p> : null}
          </div>
          <div>
            <label className={label}>Set Password / IPIN</label>
            <div className="relative">
              <input {...registerForm.register("password")} type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Minimum 8 characters" className={`${input} pr-10`} />
              <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {registerForm.formState.errors.password ? <p className="mt-1 text-xs text-red-600">{registerForm.formState.errors.password.message}</p> : null}
          </div>

          {formError ? <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{formError}</div> : null}

          <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#004B8D] px-4 py-3 text-sm font-bold tracking-wide text-white hover:bg-[#003A70] disabled:opacity-70">
            {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> CREATING ACCOUNT...</> : "REGISTER & LOGIN"}
          </button>
          <p className="text-center text-xs text-slate-500">
            Already registered?{" "}
            <button type="button" onClick={() => { setMode("login"); setFormError(null); }} className="font-semibold text-[#004B8D] hover:underline">Sign in</button>
          </p>
        </form>
      )}
    </div>
  );
}
