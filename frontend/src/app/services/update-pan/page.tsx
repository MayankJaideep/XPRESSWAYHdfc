import type { Metadata } from "next";
import { UpdatePanForm } from "@/components/forms/update-pan";

export const metadata: Metadata = {
  title: "Update PAN | HDFC Bank Insta Services",
};

export default function UpdatePanPage() {
  return <UpdatePanForm />;
}
