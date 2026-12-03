import type { Metadata } from "next";
import { AepsControlForm } from "@/components/forms/aeps-control";

export const metadata: Metadata = {
  title: "Enable / Disable AePS | HDFC Bank Insta Services",
};

export default function AepsControlPage() {
  return <AepsControlForm />;
}
