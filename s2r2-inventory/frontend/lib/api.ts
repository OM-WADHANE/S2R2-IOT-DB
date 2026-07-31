// lib/api.ts — Centralised API client
// All fetch calls go through here so the auth header is always set.

const BASE = "/api"; // proxied by next.config.js → Express :4000

function getToken(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("s2r2_token") || "";
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 401) {
    localStorage.removeItem("s2r2_token");
    window.location.href = "/login";
    throw new Error("Unauthorised");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

// ── Auth ──────────────────────────────────────────────────────
export async function login(username: string, password: string) {
  const data = await request<{ token: string; username: string; role: string }>(
    "/auth/login",
    { method: "POST", body: JSON.stringify({ username, password }) }
  );
  localStorage.setItem("s2r2_token",    data.token);
  localStorage.setItem("s2r2_username", data.username);
  localStorage.setItem("s2r2_role",     data.role);
  return data;
}

export function logout() {
  localStorage.removeItem("s2r2_token");
  localStorage.removeItem("s2r2_username");
  localStorage.removeItem("s2r2_role");
}

export function isLoggedIn(): boolean {
  return !!getToken();
}

// ── Dashboard ─────────────────────────────────────────────────
export const getDashboardStats = () =>
  request<import("../types").DashboardStats>("/dashboard/stats");

// ── Raw Materials ─────────────────────────────────────────────
export const getRawMaterials = (params = "") =>
  request<{ items: import("../types").RawMaterial[] }>(`/raw-materials${params ? "?" + params : ""}`);

export const createRawMaterial = (data: Partial<import("../types").RawMaterial>) =>
  request("/raw-materials", { method: "POST", body: JSON.stringify(data) });

export const updateRawMaterial = (id: number, data: Partial<import("../types").RawMaterial>) =>
  request(`/raw-materials/${id}`, { method: "PUT", body: JSON.stringify(data) });

export const deleteRawMaterial = (id: number) =>
  request(`/raw-materials/${id}`, { method: "DELETE" });

// ── Finished Products ─────────────────────────────────────────
export const getFinishedProducts = (params = "") =>
  request<{ products: import("../types").FinishedProduct[] }>(`/finished-products${params ? "?" + params : ""}`);

export const createFinishedProduct = (data: Partial<import("../types").FinishedProduct>) =>
  request("/finished-products", { method: "POST", body: JSON.stringify(data) });

export const updateFinishedProduct = (id: number, data: Partial<import("../types").FinishedProduct>) =>
  request(`/finished-products/${id}`, { method: "PUT", body: JSON.stringify(data) });

export const deleteFinishedProduct = (id: number) =>
  request(`/finished-products/${id}`, { method: "DELETE" });

// ── Clients ───────────────────────────────────────────────────
export const getClients = (params = "") =>
  request<{ clients: import("../types").Client[] }>(`/clients${params ? "?" + params : ""}`);

export const createClient = (data: Partial<import("../types").Client>) =>
  request("/clients", { method: "POST", body: JSON.stringify(data) });

export const updateClient = (id: number, data: Partial<import("../types").Client>) =>
  request(`/clients/${id}`, { method: "PUT", body: JSON.stringify(data) });

export const deleteClient = (id: number) =>
  request(`/clients/${id}`, { method: "DELETE" });
