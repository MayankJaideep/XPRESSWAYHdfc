const TOKEN_KEY = "hdfc_xpressway_admin_token";
const USER_KEY = "hdfc_xpressway_admin_user";

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(TOKEN_KEY);
}

export function getAdminUsername(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(USER_KEY);
}

export function saveAdminSession(token: string, username: string): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(TOKEN_KEY, token);
  window.sessionStorage.setItem(USER_KEY, username);
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(TOKEN_KEY);
  window.sessionStorage.removeItem(USER_KEY);
}

