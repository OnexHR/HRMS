export const SYSTEM_ADMIN_TOKEN_KEY = "onexhr.systemAdmin.accessToken";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:4000/api/v1"
).replace(/\/$/, "");

export function systemAdminApiUrl(path: string) {
  return `${API_BASE_URL}/system-admin/${path.replace(/^\/+/, "")}`;
}

export function systemAdminAuthHeaders(): HeadersInit {
  const token = localStorage.getItem(SYSTEM_ADMIN_TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
}
