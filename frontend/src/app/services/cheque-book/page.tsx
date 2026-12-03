import type { Metadata } from "next";
import { ChequeBookForm } from "@/components/forms/cheque-book";

export const metadata: Metadata = {
  title: "Cheque Book Request | HDFC Bank Insta Services",
};

export default function ChequeBookPage() {
  return <ChequeBookForm />;
}
