import type { Metadata } from "next";
import "./globals.css";
import { ApolloWrapper } from "@/components/ApolloWrapper";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "HDFC XpressWay | Instant Personal Loan",
  description:
    "100% digital instant personal loan journey inspired by HDFC XpressWay with live EMI calculation and instant eligibility decisioning.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#F4F7FB] text-slate-900 antialiased">
        <ApolloWrapper>
          <Header />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
            <div className="mx-auto max-w-6xl px-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span>
                HDFC XpressWay Personal Loan Portal — Demo Full-Stack Application
              </span>
              <span>
                Interest Rate: 10.50% p.a. (Reducing Balance) &bull; Max Tenure: 60 Months
              </span>
            </div>
          </footer>
        </ApolloWrapper>
      </body>
    </html>
  );
}
