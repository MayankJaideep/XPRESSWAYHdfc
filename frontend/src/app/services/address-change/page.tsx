import type { Metadata } from "next";
import { AddressChangeForm } from "@/components/forms/address-change";

export const metadata: Metadata = {
  title: "Address Change | HDFC Bank Insta Services",
};

export default function AddressChangePage() {
  return <AddressChangeForm />;
}
