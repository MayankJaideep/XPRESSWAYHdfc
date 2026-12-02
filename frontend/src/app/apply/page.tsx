import { Suspense } from "react";
import { XpressForm } from "@/components/XpressForm";

export default function ApplyPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-500">Loading application...</div>}>
      <XpressForm />
    </Suspense>
  );
}
