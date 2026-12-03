import type { Metadata } from "next";
import { DebitCardHotlistForm } from "@/components/forms/debit-card-hotlist";

export const metadata: Metadata = {
  title: "Debit Card Hot-listing | HDFC Bank Insta Services",
};

export default function DebitCardHotlistPage() {
  return <DebitCardHotlistForm />;
}
