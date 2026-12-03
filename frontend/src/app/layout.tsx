import type { Metadata } from "next";
import "./globals.css";
import { ApolloWrapper } from "@/components/ApolloWrapper";
import { CustomerProvider } from "@/components/CustomerProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PortalProvider } from "@/components/PortalProvider";

export const metadata: Metadata = {
  title: "HDFC Bank Insta Services | Quick Banking Requests",
  description:
    "HDFC Bank Insta Services portal for debit card, cheque book, address, PAN and AePS requests — plus the XpressWay personal loan journey.",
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
          <CustomerProvider>
            <PortalProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </PortalProvider>
          </CustomerProvider>
        </ApolloWrapper>
      </body>
    </html>
  );
}
