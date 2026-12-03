"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { useCustomer } from "@/components/CustomerProvider";

type Mode = "login" | "register";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  fullName: z.string().trim().min(3, "Enter your full name"),
  email: z.string().trim().email("Enter a valid email address"),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

interface CustomerAuthFormProps {
  onSuccess?: () => void;
  defaultMode?: Mode;
}

export function CustomerAuthForm({
  onSuccess,
  defaultMode = "login",
}: CustomerAuthFormProps) {
  const { login, register: registerCustomer } = useCustomer();
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", mobile: "", password: "" },
  });

  function switchMode(next: Mode) {
    setMode(next);
    setFormError(null);
  }

  async function handleLogin(values: LoginForm) {
    setSubmitting(true);
    setFormError(null);
    try {
      await login(values.email, values.password);
      onSuccess?.();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Unable to sign in."
      );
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
      setFormError(
        error instanceof Error ? error.message : "Unable to create account."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = (hasError: boolean) =>
    `w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm outline-none ${
      hasError ? "border-red-500" : "border-slate-300 focus:border-[#004C8F]"
    }`;

  return (
    <div>
      <div className="flex rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => switchMode("login")}
          className={`flex-1 rounded-md px-3 py-1.5 text-xs font-bold transition ${
            mode === "login"
              ? "bg-white text-[#004C8F] shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => switchMode("register")}
          className={`flex-1 rounded-md px-3 py-1.5 text-xs font-bold transition ${
            mode === "register"
              ? "bg-white text-[#004C8F] shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Create Account
        </button>
      </div>

      {mode === "login" ? (
        <form
          onSubmit={loginForm.handleSubmit(handleLogin)}
          className="mt-4 space-y-3.5"
          noValidate
        >
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-600">
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                {...loginForm.register("email")}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={inputClass(Boolean(loginForm.formState.errors.email))}
              />
            </div>
            {loginForm.formState.errors.email ? (
              <p className="mt-1 text-xs text-red-600">
                {loginForm.formState.errors.email.message}
              </p>
            ) : null}
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-600">
              Password
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                {...loginForm.register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter password"
                className={`${inputClass(
                  Boolean(loginForm.formState.errors.password)
                )} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {loginForm.formState.errors.password ? (
              <p className="mt-1 text-xs text-red-600">
                {loginForm.formState.errors.password.message}
              </p>
            ) : null}
          </div>

          {formError ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              {formError}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#004C8F] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#003A6E] disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Signing in...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" /> Sign In
              </>
            )}
          </button>
        </form>
      ) : (
        <form
          onSubmit={registerForm.handleSubmit(handleRegister)}
          className="mt-4 space-y-3.5"
          noValidate
        >
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-600">
              Full Name
            </label>
            <div className="relative mt-1">
              <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                {...registerForm.register("fullName")}
                autoComplete="name"
                placeholder="Aarav Rajesh Sharma"
                className={inputClass(
                  Boolean(registerForm.formState.errors.fullName)
                )}
              />
            </div>
            {registerForm.formState.errors.fullName ? (
              <p className="mt-1 text-xs text-red-600">
                {registerForm.formState.errors.fullName.message}
              </p>
            ) : null}
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-600">
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                {...registerForm.register("email")}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={inputClass(
                  Boolean(registerForm.formState.errors.email)
                )}
              />
            </div>
            {registerForm.formState.errors.email ? (
              <p className="mt-1 text-xs text-red-600">
                {registerForm.formState.errors.email.message}
              </p>
            ) : null}
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-600">
              Mobile Number
            </label>
            <div className="relative mt-1 flex">
              <span className="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-600">
                +91
              </span>
              <div className="relative flex-1">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  {...registerForm.register("mobile")}
                  inputMode="numeric"
                  maxLength={10}
                  autoComplete="tel"
                  placeholder="9876543210"
                  className={`${inputClass(
                    Boolean(registerForm.formState.errors.mobile)
                  )} rounded-l-none`}
                />
              </div>
            </div>
            {registerForm.formState.errors.mobile ? (
              <p className="mt-1 text-xs text-red-600">
                {registerForm.formState.errors.mobile.message}
              </p>
            ) : null}
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-600">
              Password
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                {...registerForm.register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className={`${inputClass(
                  Boolean(registerForm.formState.errors.password)
                )} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {registerForm.formState.errors.password ? (
              <p className="mt-1 text-xs text-red-600">
                {registerForm.formState.errors.password.message}
              </p>
            ) : null}
          </div>

          {formError ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              {formError}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#ED232A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#D11920] disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Creating account...
              </>
            ) : (
              <>
                <UserRound className="h-4 w-4" /> Create Account
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
