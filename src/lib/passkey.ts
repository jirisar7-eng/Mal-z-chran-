/**
 * Passkey (WebAuthn) a přihlášení přes Google pro rodičovský účet.
 *
 * Passkey: přidání k přihlášenému účtu (Přidat passkey) a
 * přihlášení passkey (discoverable credential, bez e-mailu).
 * Soukromý klíč nikdy neopouští zařízení; server ověřuje podpis
 * a ukládá jen veřejný klíč. E-mail + heslo zůstává jako záloha.
 *
 * Google: tlačítko se ukáže, jen když server hlásí
 * enabled (GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET v env).
 * Po callbacku přijde v hash jednorázový kód, ten se vymění
 * za session token a z adresy se hned smaže.
 */
import {
  fetchOrNetworkError,
  getSessionToken,
  setKnownAccountEmail,
  setSessionToken,
  TERMS_VERSION,
} from "./serverAi";

async function postJson<T>(
  apiBase: string,
  path: string,
  body: unknown,
  token?: string | null,
): Promise<{ status: number; data: T }> {
  const res = await fetchOrNetworkError(`${apiBase}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({ ok: false, error: "Neplatná odpověď serveru." }))) as T;
  return { status: res.status, data };
}

export function isPasskeySupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "PublicKeyCredential" in window &&
    !!navigator.credentials?.create &&
    !!navigator.credentials?.get
  );
}

export function b64urlToBuffer(value: string): ArrayBuffer {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

export function bufferToB64url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

interface CredentialDescriptorJson {
  type: "public-key";
  id: string;
  transports?: string[];
}

function toDescriptors(list?: CredentialDescriptorJson[]): PublicKeyCredentialDescriptor[] {
  return (list ?? []).map((c) => ({
    type: "public-key" as const,
    id: b64urlToBuffer(c.id),
    transports: c.transports as AuthenticatorTransport[] | undefined,
  }));
}

function passkeyError(e: unknown): Error {
  if (e instanceof DOMException && e.name === "NotAllowedError") {
    return new Error("Passkey byla zrušena nebo vypršela. Zkuste to znovu, nebo se přihlaste e-mailem.");
  }
  return e instanceof Error ? e : new Error("Passkey se nezdařila.");
}

/** Přidá passkey k přihlášenému rodičovskému účtu. */
export async function addPasskey(apiBase: string): Promise<void> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejdřív se přihlaste e-mailem, pak přidejte passkey.");
  if (!isPasskeySupported()) throw new Error("Toto zařízení passkey nepodporuje.");
  const { status, data } = await postJson<{
    ok: boolean;
    error?: string;
    challenge?: string;
    rp?: { id: string; name: string };
    user?: { id: string; name: string; displayName: string };
    pubKeyCredParams?: { type: "public-key"; alg: number }[];
    authenticatorSelection?: AuthenticatorSelectionCriteria;
    attestation?: AttestationConveyancePreference;
    excludeCredentials?: CredentialDescriptorJson[];
    timeout?: number;
  }>(apiBase, "/api/auth/passkey/register/options", {}, token);
  if (status !== 200 || !data.ok || !data.challenge || !data.rp || !data.user) {
    throw new Error(data.error ?? "Přidání passkey se nezdařilo.");
  }
  let credential: PublicKeyCredential | null;
  try {
    credential = (await navigator.credentials.create({
      publicKey: {
        challenge: b64urlToBuffer(data.challenge),
        rp: data.rp,
        user: {
          id: b64urlToBuffer(data.user.id),
          name: data.user.name,
          displayName: data.user.displayName,
        },
        pubKeyCredParams: data.pubKeyCredParams ?? [{ type: "public-key", alg: -7 }],
        authenticatorSelection: data.authenticatorSelection,
        attestation: data.attestation ?? "none",
        excludeCredentials: toDescriptors(data.excludeCredentials),
        timeout: data.timeout,
      },
    })) as PublicKeyCredential | null;
  } catch (e) {
    throw passkeyError(e);
  }
  if (!credential) throw new Error("Passkey se nepodařilo vytvořit.");
  const response = credential.response as AuthenticatorAttestationResponse;
  const verify = await postJson<{ ok: boolean; error?: string }>(
    apiBase,
    "/api/auth/passkey/register/verify",
    {
      id: credential.id,
      type: credential.type,
      response: {
        clientDataJSON: bufferToB64url(response.clientDataJSON),
        attestationObject: bufferToB64url(response.attestationObject),
        transports: response.getTransports?.() ?? [],
      },
    },
    token,
  );
  if (verify.status !== 201 || !verify.data.ok) {
    throw new Error(verify.data.error ?? "Uložení passkey se nezdařilo.");
  }
}

/** Přihlášení passkey. E-mail je nepovinný (discoverable credential). */
export async function loginWithPasskey(
  apiBase: string,
  email?: string,
): Promise<{ token: string; email: string }> {
  if (!isPasskeySupported()) throw new Error("Toto zařízení passkey nepodporuje.");
  const { status, data } = await postJson<{
    ok: boolean;
    error?: string;
    challenge?: string;
    rpId?: string;
    allowCredentials?: CredentialDescriptorJson[];
    userVerification?: UserVerificationRequirement;
    timeout?: number;
  }>(apiBase, "/api/auth/passkey/login/options", email?.trim() ? { email: email.trim() } : {});
  if (status !== 200 || !data.ok || !data.challenge) {
    throw new Error(data.error ?? "Přihlášení passkey se nezdařilo.");
  }
  let credential: PublicKeyCredential | null;
  try {
    credential = (await navigator.credentials.get({
      publicKey: {
        challenge: b64urlToBuffer(data.challenge),
        rpId: data.rpId,
        allowCredentials: toDescriptors(data.allowCredentials),
        userVerification: data.userVerification ?? "preferred",
        timeout: data.timeout,
      },
    })) as PublicKeyCredential | null;
  } catch (e) {
    throw passkeyError(e);
  }
  if (!credential) throw new Error("Passkey se nepodařilo použít.");
  const response = credential.response as AuthenticatorAssertionResponse;
  const verify = await postJson<{ ok: boolean; error?: string; token?: string; email?: string }>(
    apiBase,
    "/api/auth/passkey/login/verify",
    {
      id: credential.id,
      type: credential.type,
      response: {
        clientDataJSON: bufferToB64url(response.clientDataJSON),
        authenticatorData: bufferToB64url(response.authenticatorData),
        signature: bufferToB64url(response.signature),
        userHandle: response.userHandle ? bufferToB64url(response.userHandle) : null,
      },
    },
  );
  if (verify.status !== 200 || !verify.data.ok || !verify.data.token) {
    throw new Error(verify.data.error ?? "Přihlášení passkey se nezdařilo.");
  }
  setSessionToken(verify.data.token);
  if (verify.data.email) setKnownAccountEmail(verify.data.email);
  return { token: verify.data.token, email: verify.data.email ?? email ?? "" };
}

export interface PasskeyInfo {
  id: string;
  createdAt: string;
  lastUsedAt: string | null;
}

export async function listPasskeys(apiBase: string): Promise<PasskeyInfo[]> {
  const token = getSessionToken();
  if (!token) return [];
  try {
    const res = await fetch(`${apiBase}/api/auth/passkey/list`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; passkeys?: PasskeyInfo[] } | null;
    return data?.ok && Array.isArray(data.passkeys) ? data.passkeys : [];
  } catch {
    return [];
  }
}

export async function deletePasskey(apiBase: string, id: string): Promise<void> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejdřív se přihlaste.");
  const { status, data } = await postJson<{ ok: boolean; error?: string }>(
    apiBase,
    "/api/auth/passkey/delete",
    { id },
    token,
  );
  if (status !== 200 || !data.ok) throw new Error(data.error ?? "Smazání passkey se nezdařilo.");
}

// ── Google ──────────────────────────────────────────────────────────

/** Je přihlášení přes Google na serveru nastavené? */
export async function fetchGoogleEnabled(apiBase: string): Promise<boolean> {
  try {
    const res = await fetch(`${apiBase}/api/auth/google/status`);
    const data = (await res.json().catch(() => null)) as { enabled?: boolean } | null;
    return data?.enabled === true;
  } catch {
    return false;
  }
}

/**
 * Přesměruje na Google přihlášení (celá stránka). S termsAccepted
 * (registrace, UCET-027) se serveru předá verze podmínek, se
 * kterou rodič souhlasil — bez ní Google nový účet nezaloží,
 * jen přihlásí existující.
 */
export function startGoogleLogin(apiBase: string, termsAccepted = false): void {
  const query = termsAccepted
    ? `?termsVersion=${encodeURIComponent(TERMS_VERSION)}`
    : "";
  window.location.href = `${apiBase}/api/auth/google/start${query}`;
}

/**
 * Po návratu z Google callbacku: v hash je jednorázový kód (nebo
 * chyba). Kód vymění za session a hash z adresy smaže.
 * Vrací e-mail, chybu, nebo null (žádný návrat z Google).
 */
export async function exchangeGoogleCodeFromHash(
  apiBase: string,
): Promise<{ email: string } | { error: string } | null> {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const code = params.get("google_code");
  const error = params.get("google_error");
  if (!code && !error) return null;
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  if (error) return { error };
  const { status, data } = await postJson<{ ok: boolean; error?: string; token?: string; email?: string }>(
    apiBase,
    "/api/auth/google/exchange",
    { code },
  );
  if (status !== 200 || !data.ok || !data.token) {
    return { error: data.error ?? "Přihlášení přes Google se nezdařilo." };
  }
  setSessionToken(data.token);
  if (data.email) setKnownAccountEmail(data.email);
  return { email: data.email ?? "" };
}
