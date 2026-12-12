/**
 * Podněty od rodičů (1.15.0) — validace, odeslání na backend
 * a načtení schválených podnětů.
 *
 * Souhlas se zveřejněním je nepovinný (1.18.17, P1-5): bez něj
 * se podnět odešle jako soukromý (publishConsent=false) a veřejně
 * se nikdy neukáže; se souhlasem (true) se může ukázat až po
 * schválení. Kontakt je nepovinný a ukládá se odděleně od textu —
 * nikdy se veřejně nezobrazuje. Když backend není dostupný, podnět
 * se uloží jako koncept do localStorage a rodič ho může odeslat znovu.
 * Text se na stránce vypisuje Reactem (escapovaný), nikdy přes
 * dangerouslySetInnerHTML.
 *
 * Endpointy: POST /api/feedback, GET /api/feedback.
 */

import { STATS_TIMEOUT_MS, apiBase } from "./stats";

export const FEEDBACK_DRAFT_KEY = "mz_feedback_draft";
export const FEEDBACK_MIN_LENGTH = 10;
export const FEEDBACK_MAX_LENGTH = 1000;
export const FEEDBACK_CONTACT_MAX_LENGTH = 120;

export interface FeedbackDraft {
  text: string;
  contact: string;
  publishConsent: boolean;
}

export interface FeedbackItem {
  id: number;
  text: string;
  createdAt: string;
}

export interface FeedbackValidation {
  ok: boolean;
  errors: string[];
}

/** Validace formuláře: text 10–1000 znaků, kontakt max. 120; souhlas se zveřejněním je nepovinný. */
export function validateFeedback(
  text: string,
  contact: string,
  publishConsent: boolean,
): FeedbackValidation {
  const errors: string[] = [];
  const trimmed = text.trim();
  if (trimmed.length < FEEDBACK_MIN_LENGTH) {
    errors.push(`Podnět je moc krátký — napiš aspoň ${FEEDBACK_MIN_LENGTH} znaků.`);
  }
  if (trimmed.length > FEEDBACK_MAX_LENGTH) {
    errors.push(`Podnět je moc dlouhý — nejvíc ${FEEDBACK_MAX_LENGTH} znaků.`);
  }
  if (contact.trim().length > FEEDBACK_CONTACT_MAX_LENGTH) {
    errors.push(`Kontakt je moc dlouhý — nejvíc ${FEEDBACK_CONTACT_MAX_LENGTH} znaků.`);
  }
  // Souhlas se zveřejněním je nepovinný (1.18.8): bez něj podnět
  // zůstane soukromý a veřejně se nikdy neukáže; se souhlasem se
  // ukáže až po schválení Jiřím.
  void publishConsent;
  return { ok: errors.length === 0, errors };
}

type FetchFn = typeof fetch;

/** Uloží rozepsaný podnět jako koncept (odeslání odložené). */
export function saveFeedbackDraft(draft: FeedbackDraft): void {
  try {
    localStorage.setItem(FEEDBACK_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    /* úložiště nedostupné — koncept se prostě neuloží */
  }
}

/** Načte uložený koncept, nebo null. */
export function loadFeedbackDraft(): FeedbackDraft | null {
  try {
    const raw = localStorage.getItem(FEEDBACK_DRAFT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const d = parsed as Record<string, unknown>;
    if (typeof d.text !== "string" || typeof d.contact !== "string") return null;
    return {
      text: d.text,
      contact: d.contact,
      publishConsent: d.publishConsent === true,
    };
  } catch {
    return null;
  }
}

/** Smaže uložený koncept (po úspěšném odeslání). */
export function clearFeedbackDraft(): void {
  try {
    localStorage.removeItem(FEEDBACK_DRAFT_KEY);
  } catch {
    /* úložiště nedostupné — nic se neděje */
  }
}

export type SubmitFeedbackResult =
  | { ok: true; id?: number }
  | { ok: false; error: "backend" | "invalid" };

/**
 * Odešle podnět na backend. Při nedostupnosti backendu vrátí
 * { ok: false, error: "backend" } — volající podnět uloží jako koncept
 * a nabídne odeslání znovu. Nikdy nehází.
 */
export async function submitFeedback(
  draft: FeedbackDraft,
  fetchImpl: FetchFn | undefined = typeof fetch === "function" ? fetch : undefined,
): Promise<SubmitFeedbackResult> {
  if (!validateFeedback(draft.text, draft.contact, draft.publishConsent).ok) {
    return { ok: false, error: "invalid" };
  }
  if (typeof fetchImpl !== "function") return { ok: false, error: "backend" };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), STATS_TIMEOUT_MS);
  try {
    const res = await fetchImpl(`${apiBase()}/api/feedback`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        text: draft.text.trim(),
        contact: draft.contact.trim() || undefined,
        publishConsent: draft.publishConsent,
      }),
      signal: controller.signal,
    });
    if (!res || !res.ok) return { ok: false, error: "backend" };
    try {
      const parsed: unknown = await res.json();
      const id =
        typeof parsed === "object" && parsed !== null && typeof (parsed as Record<string, unknown>).id === "number"
          ? (parsed as Record<string, unknown>).id as number
          : undefined;
      return { ok: true, id };
    } catch {
      return { ok: true };
    }
  } catch {
    return { ok: false, error: "backend" };
  } finally {
    clearTimeout(timer);
  }
}

function isFeedbackItem(value: unknown): value is FeedbackItem {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "number" && typeof v.text === "string" && typeof v.createdAt === "string"
  );
}

/**
 * Schválené podněty z backendu (jen ty, které Jiří schválil).
 * Při nedostupnosti backendu vrátí null. Nikdy nehází.
 */
export async function loadApprovedFeedback(
  fetchImpl: FetchFn | undefined = typeof fetch === "function" ? fetch : undefined,
): Promise<FeedbackItem[] | null> {
  if (typeof fetchImpl !== "function") return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), STATS_TIMEOUT_MS);
  try {
    const res = await fetchImpl(`${apiBase()}/api/feedback`, {
      method: "GET",
      signal: controller.signal,
    });
    if (!res || !res.ok) return null;
    const parsed: unknown = await res.json();
    if (typeof parsed !== "object" || parsed === null) return null;
    const list = (parsed as Record<string, unknown>).feedback;
    if (!Array.isArray(list)) return null;
    return list.filter(isFeedbackItem);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
