"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isInstaShell = pathname?.startsWith("/services") || pathname?.startsWith("/resume");
  if (isInstaShell) return <>{children}</>;
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
