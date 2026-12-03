import type { Metadata } from "next";
import { DebitCardPinForm } from "@/components/forms/debit-card-pin";

export const metadata: Metadata = {
  title: "Debit Card PIN Regeneration | HDFC Bank Insta Services",
};

export default function DebitCardPinPage() {
  return <DebitCardPinForm />;
}
