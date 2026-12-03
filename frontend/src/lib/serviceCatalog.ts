import {
  BookOpen,
  CreditCard,
  Fingerprint,
  MapPin,
  ShieldAlert,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { ServiceType } from "@/lib/graphql/serviceOperations";

export type ServiceCategory = "CARDS" | "ACCOUNT_SERVICES" | "PROFILE_KYC";

export interface ServiceMeta {
  slug: string;
  serviceType: ServiceType;
  title: string;
  shortTitle: string;
  description: string;
  category: ServiceCategory;
  icon: LucideIcon;
  keywords: string[];
}

export const SERVICE_CATEGORIES: { id: "ALL" | ServiceCategory; label: string }[] = [
  { id: "ALL", label: "All Services" },
  { id: "CARDS", label: "Cards" },
  { id: "ACCOUNT_SERVICES", label: "Account Services" },
  { id: "PROFILE_KYC", label: "Profile & KYC" },
];

export const SERVICE_CATALOG: ServiceMeta[] = [
  {
    slug: "debit-card-pin",
    serviceType: "DEBIT_CARD_PIN",
    title: "Debit Card Insta Pin Regeneration",
    shortTitle: "Debit Card PIN",
    description: "Set a new 4-digit PIN for your HDFC Bank debit card instantly.",
    category: "CARDS",
    icon: CreditCard,
    keywords: ["pin", "debit card", "atm", "regenerate", "reset"],
  },
  {
    slug: "debit-card-hotlist",
    serviceType: "DEBIT_CARD_HOTLIST",
    title: "Debit Card Hot-listing & Re-issuance",
    shortTitle: "Hotlist / Re-issue Card",
    description: "Block a lost, stolen or damaged card and request a replacement.",
    category: "CARDS",
    icon: ShieldAlert,
    keywords: ["hotlist", "block", "lost", "stolen", "reissue", "debit card"],
  },
  {
    slug: "cheque-book",
    serviceType: "CHEQUE_BOOK",
    title: "Cheque Book Request",
    shortTitle: "Cheque Book",
    description: "Order a cheque book with your preferred leaves and delivery mode.",
    category: "ACCOUNT_SERVICES",
    icon: BookOpen,
    keywords: ["cheque", "chequebook", "leaves", "book", "delivery"],
  },
  {
    slug: "aeps-control",
    serviceType: "AEPS_CONTROL",
    title: "Enable / Disable AePS",
    shortTitle: "AePS Control",
    description: "Turn Aadhaar-enabled payment services on or off for your account.",
    category: "ACCOUNT_SERVICES",
    icon: Fingerprint,
    keywords: ["aeps", "aadhaar", "payment", "enable", "disable", "biometric"],
  },
  {
    slug: "address-change",
    serviceType: "ADDRESS_CHANGE",
    title: "Address Change",
    shortTitle: "Address Change",
    description: "Update your registered address with a valid KYC document.",
    category: "PROFILE_KYC",
    icon: MapPin,
    keywords: ["address", "change", "kyc", "aadhaar", "passport", "voter"],
  },
  {
    slug: "update-pan",
    serviceType: "UPDATE_PAN",
    title: "Update PAN",
    shortTitle: "Update PAN",
    description: "Link or update your PAN details in your HDFC Bank records.",
    category: "PROFILE_KYC",
    icon: UserRound,
    keywords: ["pan", "update", "tax", "kyc", "identity"],
  },
];

export function getServiceBySlug(slug: string): ServiceMeta | undefined {
  return SERVICE_CATALOG.find((service) => service.slug === slug);
}

export function getServiceByType(serviceType: ServiceType): ServiceMeta | undefined {
  return SERVICE_CATALOG.find((service) => service.serviceType === serviceType);
}

export function getServiceLabel(serviceType: ServiceType): string {
  return getServiceByType(serviceType)?.shortTitle ?? serviceType;
}

export function getCategoryLabel(category: ServiceCategory): string {
  return SERVICE_CATEGORIES.find((c) => c.id === category)?.label ?? category;
}
