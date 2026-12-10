/**
 * Kontaktní formulář (1.18.4) — validace, odeslání na backend
 * a koncept v localStorage, podle vzoru podnětů (lib/feedback.ts).
 *
 * Na rozdíl od podnětu je kontakt soukromý: nikdy se nezveřejňuje
 * a e-mail se po vyřízení zprávy na serveru smaže. Odeslání
 * nevyžaduje souhlas se zveřejněním — e-mail je povinný, jinak
 * nejde odpovědět. Když backend není dostupný, zpráva se uloží
 * jako koncept do localStorage a rodič ji může odeslat znovu.
 *
 * Endpoint: POST /api/tickets, body {name?, email, category, message} → 201 {ok:true, id}
 */

import { STATS_TIMEOUT_MS, apiBase } from "./stats";

export const CONTACT_DRAFT_KEY = "mz_contact_draft";
export const CONTACT_NAME_MAX_LENGTH = 100;
export const CONTACT_MESSAGE_MIN_LENGTH = 10;
export const CONTACT_MESSAGE_MAX_LENGTH = 1000;

export const CONTACT_CATEGORIES = [
  { id: "bug", label: "Nahlásit chybu" },
  { id: "question", label: "Dotaz" },
  { id: "idea", label: "Nápad na zlepšení" },
  { id: "other", label: "Jiné" },
] as const;

export type ContactCategoryId = (typeof CONTACT_CATEGORIES)[number]["id"];

export function isContactCategory(value: string): value is ContactCategoryId {
  return (CONTACT_CATEGORIES as readonly { id: string }[]).some((c) => c.id === value);
}

export interface ContactDraft {
  name: string;
  email: string;
  category: ContactCategoryId;
  message: string;
}

export interface ContactValidation {
  ok: boolean;
  errors: string[];
}

/** Jednoduchá kontrola formátu e-mailu (stejná jako u registrace rodiče). */
export function isValidContactEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/** Validace formuláře: e-mail povinný a ve správném formátu, zpráva 10–1000 znaků, jméno max. 100. */
export function validateContact(draft: ContactDraft): ContactValidation {
  const errors: string[] = [];
  if (draft.name.trim().length > CONTACT_NAME_MAX_LENGTH) {
    errors.push(`Jméno je moc dlouhé — nejvíc ${CONTACT_NAME_MAX_LENGTH} znaků.`);
  }
  if (draft.email.trim().length === 0) {
    errors.push("E-mail je povinný — jinak ti nemůžeme odpovědět.");
  } else if (!isValidContactEmail(draft.email)) {
    errors.push("E-mail nevypadá správně — zkontroluj ho, prosím.");
  }
  if (!isContactCategory(draft.category)) {
    errors.push("Vyber kategorii zprávy.");
  }
  const message = draft.message.trim();
  if (message.length < CONTACT_MESSAGE_MIN_LENGTH) {
    errors.push(`Zpráva je moc krátká — napiš aspoň ${CONTACT_MESSAGE_MIN_LENGTH} znaků.`);
  }
  if (message.length > CONTACT_MESSAGE_MAX_LENGTH) {
    errors.push(`Zpráva je moc dlouhá — nejvíc ${CONTACT_MESSAGE_MAX_LENGTH} znaků.`);
  }
  return { ok: errors.length === 0, errors };
}

/** Uloží rozepsaný kontakt jako koncept (odeslání odložené). */
export function saveContactDraft(draft: ContactDraft): void {
  try {
    localStorage.setItem(CONTACT_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    /* úložiště nedostupné — koncept se prostě neuloží */
  }
}

/** Načte uložený koncept, nebo null. */
export function loadContactDraft(): ContactDraft | null {
  try {
    const raw = localStorage.getItem(CONTACT_DRAFT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const d = parsed as Record<string, unknown>;
    if (
      typeof d.name !== "string" ||
      typeof d.email !== "string" ||
      typeof d.category !== "string" ||
      typeof d.message !== "string"
    ) {
      return null;
    }
    return {
      name: d.name,
      email: d.email,
      category: isContactCategory(d.category) ? d.category : "other",
      message: d.message,
    };
  } catch {
    return null;
  }
}

/** Smaže uložený koncept (po úspěšném odeslání). */
export function clearContactDraft(): void {
  try {
    localStorage.removeItem(CONTACT_DRAFT_KEY);
  } catch {
    /* úložiště nedostupné — nic se neděje */
  }
}

export type SubmitContactResult =
  | { ok: true; id?: number }
  | { ok: false; error: "backend" | "invalid" };

type FetchFn = typeof fetch;

/**
 * Odešle kontakt na backend. Při nedostupnosti backendu vrátí
 * { ok: false, error: "backend" } — volající zprávu uloží jako koncept
 * a nabídne odeslání znovu. Nikdy nehází.
 */
export async function submitContact(
  draft: ContactDraft,
  fetchImpl: FetchFn | undefined = typeof fetch === "function" ? fetch : undefined,
): Promise<SubmitContactResult> {
  if (!validateContact(draft).ok) {
    return { ok: false, error: "invalid" };
  }
  if (typeof fetchImpl !== "function") return { ok: false, error: "backend" };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), STATS_TIMEOUT_MS);
  try {
    const res = await fetchImpl(`${apiBase()}/api/tickets`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: draft.name.trim() || undefined,
        email: draft.email.trim(),
        category: draft.category,
        message: draft.message.trim(),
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
