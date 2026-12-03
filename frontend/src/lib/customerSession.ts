export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  createdAt: string;
}

const TOKEN_KEY = "hdfc_xpressway_customer_token";
const CUSTOMER_KEY = "hdfc_xpressway_customer";

export function getCustomerToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredCustomer(): CustomerProfile | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(CUSTOMER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CustomerProfile;
  } catch {
    return null;
  }
}

export function saveCustomerSession(
  token: string,
  customer: CustomerProfile
): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
}

export function clearCustomerSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(CUSTOMER_KEY);
}
