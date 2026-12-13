/**
 * Administrace (RBAC, 1.18.15) — klient pro účty s rolí admin.
 * Server ověřuje roli ze session; běžný uživatel dostane 403 a
 * admin sekci v účtu vůbec nevidí. ADMIN_TOKEN se v aplikaci
 * nepoužívá — ten zůstává pro správu z Termuxu.
 */
import { fetchOrNetworkError, getSessionToken } from "./serverAi";

export type Role = "user" | "admin";

export interface AdminUser {
  id: number;
  email: string;
  role: Role;
  createdAt: string;
}

export interface PendingFeedback {
  id: number;
  text: string;
  contact: string | null;
  /** Souhlas se zveřejněním (UCET-019) — admin ho vidí před rozhodnutím. */
  publishConsent: boolean;
  createdAt: string;
}

export interface PendingTicket {
  id: number;
  name: string | null;
  email: string | null;
  category: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface AdminStats {
  visits: number;
  trainingsStarted: number;
  trainingsCompleted: number;
  uniqueToday: number | null;
}

async function adminFetch<T>(
  apiBase: string,
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejdřív se přihlaste.");
  const res = await fetchOrNetworkError(`${apiBase}${path}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = (await res.json().catch(() => ({ ok: false, error: "Neplatná odpověď serveru." }))) as T & {
    ok?: boolean;
    error?: string;
  };
  if (!res.ok || data.ok === false) {
    throw new Error(data.error ?? "Požadavek se nezdařil.");
  }
  return data;
}

export async function fetchAdminUsers(apiBase: string): Promise<AdminUser[]> {
  const data = await adminFetch<{ users: AdminUser[] }>(apiBase, "/api/admin/users");
  return data.users;
}

export async function setUserRole(apiBase: string, userId: number, role: Role): Promise<void> {
  await adminFetch(apiBase, `/api/admin/users/${userId}/role`, {
    method: "POST",
    body: { role },
  });
}

export async function fetchPendingFeedback(apiBase: string): Promise<PendingFeedback[]> {
  const data = await adminFetch<{ feedback: PendingFeedback[] }>(apiBase, "/api/feedback/pending");
  return data.feedback;
}

export async function decideFeedback(
  apiBase: string,
  id: number,
  decision: "approve" | "reject",
): Promise<void> {
  await adminFetch(apiBase, `/api/feedback/${id}/${decision}`, { method: "POST", body: {} });
}

export async function fetchPendingTickets(apiBase: string): Promise<PendingTicket[]> {
  const data = await adminFetch<{ tickets: PendingTicket[] }>(apiBase, "/api/tickets/pending");
  return data.tickets;
}

export async function setTicketStatus(
  apiBase: string,
  id: number,
  status: "in_progress" | "resolved",
): Promise<void> {
  await adminFetch(apiBase, `/api/tickets/${id}/status`, {
    method: "POST",
    body: { status },
  });
}

export async function fetchAdminStats(apiBase: string): Promise<AdminStats> {
  const res = await fetchOrNetworkError(`${apiBase}/api/stats/summary`);
  const data = (await res.json().catch(() => null)) as AdminStats | null;
  if (!res.ok || !data) throw new Error("Statistiky se nepodařilo načíst.");
  return data;
}

export interface CallLogReportSummary {
  id: number;
  appVersion: string;
  language: string;
  logCount: number;
  createdAt: string;
}

export async function fetchCallLogReports(apiBase: string): Promise<CallLogReportSummary[]> {
  const data = await adminFetch<{ reports: CallLogReportSummary[] }>(apiBase, "/api/admin/call-log-reports");
  return data.reports;
}

export async function fetchCallLogReport(apiBase: string, id: number): Promise<unknown> {
  const data = await adminFetch<{ report: unknown }>(apiBase, `/api/admin/call-log-reports/${id}`);
  return data.report;
}

export async function deleteCallLogReport(apiBase: string, id: number): Promise<void> {
  await adminFetch(apiBase, `/api/admin/call-log-reports/${id}`, { method: "DELETE" });
}
