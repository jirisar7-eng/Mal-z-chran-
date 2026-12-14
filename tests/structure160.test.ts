import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Struktura 1.16.0 — Groq/OpenRouter + serverová cesta AI: statické
 * kontroly nad zdroji. Živé chování (dispatcher, redakce, chyby)
 * ověřuje tests/aiProviders160.test.ts, serverovou cestu
 * backend/test-ai160.mjs.
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root, p), "utf8");

test("1.16.0: dispatcher aiProviders existuje a zná správné modely a endpointy", () => {
  assert.ok(existsSync(join(root, "src", "lib", "aiProviders.ts")), "chybí src/lib/aiProviders.ts");
  const providers = read("src/lib/aiProviders.ts");
  assert.ok(providers.includes("export async function askAi"), "aiProviders: chybí askAi");
  assert.ok(providers.includes("openai/gpt-oss-20b"), "aiProviders: chybí primární model Groq");
  assert.ok(providers.includes("openai/gpt-oss-120b"), "aiProviders: chybí náhradní model Groq");
  assert.ok(providers.includes("openrouter/free"), "aiProviders: chybí model OpenRouter");
  assert.ok(
    providers.includes("https://api.groq.com/openai/v1/chat/completions"),
    "aiProviders: chybí endpoint Groq",
  );
  assert.ok(
    providers.includes("https://openrouter.ai/api/v1/chat/completions"),
    "aiProviders: chybí endpoint OpenRouter",
  );
  assert.ok(providers.includes("Authorization: `Bearer"), "aiProviders: klíč není v Bearer hlavičce");
  assert.ok(providers.includes("HTTP-Referer"), "aiProviders: chybí HTTP-Referer pro OpenRouter");
  assert.ok(providers.includes("X-Title"), "aiProviders: chybí X-Title pro OpenRouter");
  // Model, který v oficiálním katalogu není, se nesmí použít.
  assert.ok(!providers.includes("qwen/qwen3-32b"), "aiProviders: používá neexistující model qwen/qwen3-32b");
  assert.ok(!providers.includes("qwen/qwen3.8-27b"), "aiProviders: používá Preview model qwen3.8-27b");
});

test("1.16.0: hovory jdou přes askAiSmart, ne přímo přes askGemini", () => {
  for (const p of ["src/components/CallScreen.tsx", "src/components/FreeCallScreen.tsx"]) {
    const screen = read(p);
    assert.ok(screen.includes("askAiSmart"), `${p}: nepoužívá askAiSmart`);
    assert.ok(!screen.includes("askGemini("), `${p}: pořád volá askGemini přímo`);
  }
  const serverAi = read("src/lib/serverAi.ts");
  assert.ok(serverAi.includes("export async function askServerAi"), "serverAi: chybí askServerAi");
  assert.ok(serverAi.includes("/api/ai/chat"), "serverAi: chybí endpoint /api/ai/chat");
  assert.ok(serverAi.includes("isServerAiReady"), "serverAi: chybí brána isServerAiReady");
});

test("1.16.0: nápověda má návody Groq/OpenRouter s poctivými limity a serverovou cestu", () => {
  const help = read("src/components/help/HelpAi.tsx");
  assert.ok(help.includes("groq-key-guide"), "HelpAi: chybí návod Groq");
  assert.ok(help.includes("openrouter-key-guide"), "HelpAi: chybí návod OpenRouter");
  assert.ok(help.includes("server-ai-guide"), "HelpAi: chybí serverová cesta");
  assert.ok(help.includes("30 dotazů za minutu"), "HelpAi: chybí limit Groq 30/min");
  assert.ok(help.includes("1 000 za den"), "HelpAi: chybí limit Groq 1 000/den");
  assert.ok(help.includes("50 za den"), "HelpAi: chybí limit OpenRouter 50/den");
  assert.ok(help.includes("14. 12. 2026"), "HelpAi: chybí poctivá poznámka o změně limitů Groq");
  assert.ok(!help.includes("100 dotazů za den"), "HelpAi: tvrdí neověřený limit Groq 100/den");
  assert.ok(help.includes("Claude přes účet nejde"), "HelpAi: chybí verdikt o Claude");
  assert.ok(!help.includes("limited trial"), "HelpAi: limited trial už neplatí (1.18.23)");
  assert.ok(help.includes("připojení zatím není dostupné"), "HelpAi: chybí poctivý stav ChatGPT");
  assert.ok(help.includes("Reset hesla e-mailem"), "HelpAi: chybí reset hesla");
  assert.ok(help.includes("jen když je"), "HelpAi: chybí podmínka nastaveného odesílání");
});

test("1.16.0: nastavení AI má výběr poskytovatele a serverovou sekci", () => {
  const providerPage = read("src/components/settings/ai/SettingsAiProvider.tsx");
  assert.ok(providerPage.includes("Poskytovatel AI"), "SettingsAi: chybí výběr poskytovatele");
  assert.ok(providerPage.includes("groq"), "SettingsAi: chybí Groq");
  assert.ok(providerPage.includes("openrouter"), "SettingsAi: chybí OpenRouter");
  const serverPage = read("src/components/settings/ai/SettingsAiServer.tsx");
  assert.ok(serverPage.includes("Serverový AI dispečer"), "SettingsAi: chybí serverová sekce");
  const settings = read("src/components/settings/SettingsAi.tsx");
  // Účet, souhlas a ChatGPT účet jsou od 1.18.6 na vlastní stránce
  // „Rodič a účet" (SettingsAccount), ne v AI dispečerovi.
  assert.ok(!settings.includes("Souhlasím, aby se hovory a data ukládaly na server"), "SettingsAi: souhlas pořád v AI stránce");
  assert.ok(!settings.includes("Smazat účet a data ze serveru"), "SettingsAi: výmaz účtu pořád v AI stránce");
  assert.ok(!settings.includes("Připojit ChatGPT účet"), "SettingsAi: připojení ChatGPT pořád v AI stránce");
  const consent = read("src/components/settings/account/SettingsAccountConsent.tsx");
  assert.ok(consent.includes("Souhlasím se serverovou cestou AI dispečera"), "SettingsAccount: chybí souhlas");
  assert.ok(consent.includes("Export celého účtu a smazání účtu"), "SettingsAccount: chybí odkaz na výmaz účtu");
  const chatgpt = read("src/components/settings/account/SettingsAccountChatgpt.tsx");
  assert.ok(chatgpt.includes("Připojit ChatGPT účet"), "SettingsAccount: chybí připojení ChatGPT");
  assert.ok(chatgpt.includes("Odpojit ChatGPT účet"), "SettingsAccount: chybí odpojení ChatGPT");
});

test("1.16.0: podmínky popisují serverovou cestu a poctivý reset hesla", () => {
  const terms = read("src/components/TermsScreen.tsx");
  assert.ok(terms.includes("8.6"), "TermsScreen: chybí bod 8.6 o serverové cestě");
  assert.ok(terms.includes("registrace je dobrovolná"), "TermsScreen: chybí dobrovolná registrace");
  assert.ok(terms.includes("Reset hesla e-mailem"), "TermsScreen: chybí reset hesla");
  assert.ok(terms.includes("nastavené"), "TermsScreen: chybí podmínka nastaveného odesílání");
  assert.ok(terms.includes("Groq"), "TermsScreen: chybí Groq");
  assert.ok(terms.includes("OpenRouter"), "TermsScreen: chybí OpenRouter");
  assert.ok(!terms.includes("tel:"), "TermsScreen: žádné tel: odkazy");
});

test("1.18.6: backend zrcadlo 1.18.6 — moduly, endpointy a zrcadlo v PWA backend/", (t) => {
  // Plain web backend/ nemá (je jen v PWA stromu) — tam se test přeskočí.
  if (!existsSync(join(root, "backend", "server.mjs"))) {
    t.skip("backend/ v tomto stromu není (plain web)");
    return;
  }
  assert.ok(existsSync(join(root, "backend", "server", "auth.mjs")), "chybí backend/server/auth.mjs");
  assert.ok(existsSync(join(root, "backend", "server", "aiServer.mjs")), "chybí backend/server/aiServer.mjs");
  assert.ok(existsSync(join(root, "backend", "server", "chatgpt.mjs")), "chybí backend/server/chatgpt.mjs");
  assert.ok(existsSync(join(root, "backend", "test-ai160.mjs")), "chybí backend/test-ai160.mjs");
  // Žádné informace o VPS nesmí být v repu: interní postupy nasazení
  // (DEPLOY-*.md) žijí jen lokálně mimo repozitář, nikdy na GitHubu.
  assert.ok(!existsSync(join(root, "backend", "DEPLOY-1.18.0.md")), "interní postup nasazení backend/DEPLOY-1.18.0.md nepatří do repa");
  assert.ok(!existsSync(join(root, "backend", "DEPLOY-1.17.0.md")), "interní postup nasazení backend/DEPLOY-1.17.0.md nepatří do repa");
  assert.ok(!existsSync(join(root, "backend", "DEPLOY.md")), "interní postup nasazení backend/DEPLOY.md nepatří do repa");
  assert.ok(existsSync(join(root, "backend", "test-ai170.mjs")), "chybí backend/test-ai170.mjs");
  assert.ok(existsSync(join(root, "backend", "test-tickets.mjs")), "chybí backend/test-tickets.mjs");
  assert.ok(!existsSync(join(root, "backend", "DEPLOY-1.16.0.md")), "starý backend/DEPLOY-1.16.0.md měl být přejmenovaný");
  const server = read("backend/server.mjs");
  for (const route of [
    "/api/auth/register",
    "/api/auth/login",
    "/api/auth/logout",
    "/api/auth/me",
    "/api/auth/reset-request",
    "/api/auth/reset",
    "/api/consent",
    "/api/account/delete",
    "/api/ai/chat",
    "/api/oauth/chatgpt/authorize",
    "/api/oauth/chatgpt/callback",
    "/api/oauth/chatgpt/refresh",
    "/api/oauth/chatgpt/disconnect",
    "/api/oauth/chatgpt/status",
    "/api/tickets",
    "/api/tickets/pending",
    "/api/tickets/:id/status",
  ]) {
    assert.ok(server.includes(`"${route}"`), `server.mjs: chybí ${route}`);
  }
  const chatgpt = read("backend/server/chatgpt.mjs");
  assert.ok(
    chatgpt.includes("https://auth.openai.com/api/accounts/authorize"),
    "chatgpt.mjs: chybí oficiální authorize endpoint",
  );
  assert.ok(
    chatgpt.includes("https://auth.openai.com/api/accounts/oauth/token"),
    "chatgpt.mjs: chybí oficiální token endpoint",
  );
  assert.ok(chatgpt.includes("dynamic_agent_client"), "chatgpt.mjs: chybí dynamic_agent_client");
  assert.ok(chatgpt.includes("chatgpt.tokens.use.direct"), "chatgpt.mjs: chybí scope plan usage");
  const pkg = JSON.parse(read("backend/package.json")) as { version: string };
  // Backend zrcadlo má vlastní verzi (1.18.8 web ji nemění).
  assert.equal(pkg.version, "1.20.2");
  const env = read("backend/.env.example");
  for (const name of ["GROQ_API_KEY", "CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_API_TOKEN", "NVIDIA_API_KEY", "OPENROUTER_API_KEY", "GEMINI_API_KEY", "CHATGPT_REDIRECT_URI", "CHATGPT_TOKEN_KEY"]) {
    assert.ok(env.includes(name), `.env.example: chybí ${name}`);
  }
  // V .env.example nesmí být žádná skutečná hodnota klíče.
  assert.ok(!env.includes("gsk_"), ".env.example: obsahuje hodnotu klíče Groq");
  assert.ok(!env.includes("sk-or-"), ".env.example: obsahuje hodnotu klíče OpenRouter");
  // Žádné informace o VPS nesmí být v repu: žádný hostname, uživatel
  // ani cesta na server — jen veřejná adresa webu a obecné „server".
  const readme = read("README.md");
  assert.ok(!readme.includes("uadmin"), "README: obsahuje uživatele VPS");
  assert.ok(!readme.includes("/home/uadmin"), "README: obsahuje cestu na VPS");
  assert.ok(!readme.includes("VPS"), "README: obsahuje termín VPS");
  assert.ok(!readme.includes("`tatovacesta`"), "README: obsahuje hostname VPS");
});
