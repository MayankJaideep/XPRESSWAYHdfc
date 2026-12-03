"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@apollo/client";
import { z } from "zod";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { ADMIN_LOGIN, type AdminAuthPayload } from "@/lib/graphql/serviceOperations";
import { getAdminToken, saveAdminSession } from "@/lib/adminSession";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const [adminLogin, { loading, error }] = useMutation<{ adminLogin: AdminAuthPayload }>(
    ADMIN_LOGIN
  );

  useEffect(() => {
    if (getAdminToken()) {
      router.replace("/admin/dashboard");
    }
  }, [router]);

  async function onSubmit(values: LoginForm) {
    try {
      const result = await adminLogin({ variables: values });
      const payload = result.data?.adminLogin;
      if (payload) {
        saveAdminSession(payload.token, payload.username);
        router.replace("/admin/dashboard");
      }
    } catch {
      // Apollo surfaces the error through the `error` value below.
    }
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:py-16">
      <div className="flex-1">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#004C8F] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to customer portal
        </Link>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#004C8F]">
          <ShieldCheck className="h-3.5 w-3.5" /> Staff Access Only
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          HDFC Bank
          <span className="text-[#004C8F]"> Admin Console</span>
        </h1>
        <p className="mt-3 max-w-md text-sm text-slate-500">
          Sign in to review Insta Service requests, approve or reject submissions,
          and manage XpressWay loan applications.
        </p>
        <div className="mt-6 max-w-md rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 shadow-sm">
          <p className="font-bold uppercase tracking-wider text-slate-500">Demo credentials</p>
          <p className="mt-2 font-mono text-sm text-slate-900">admin@hdfc.bank.in</p>
          <p className="font-mono text-sm text-slate-900">Admin@123</p>
        </div>
      </div>

      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#004C8F] text-white">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Admin Login</h2>
            <p className="text-xs text-slate-500">Authorised bank staff only</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                {...register("email")}
                type="email"
                autoComplete="username"
                className={`w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm outline-none ${
                  errors.email ? "border-red-500" : "border-slate-300 focus:border-[#004C8F]"
                }`}
                placeholder="admin@hdfc.bank.in"
              />
            </div>
            {errors.email ? (
              <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
            ) : null}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                className={`w-full rounded-lg border py-2.5 pl-9 pr-10 text-sm outline-none ${
                  errors.password ? "border-red-500" : "border-slate-300 focus:border-[#004C8F]"
                }`}
                placeholder="Enter password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password ? (
              <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
            ) : null}
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700"
            >
              {error.message || "Invalid admin credentials"}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#004C8F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#003A6E] disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Signing in...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" /> Sign in securely
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] text-slate-400">
          Sessions are signed stateless tokens stored in this browser session.
        </p>
      </div>
    </div>
  );
}
