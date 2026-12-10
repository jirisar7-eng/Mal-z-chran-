import { useEffect, useState } from "react";
import {
  AI_PROVIDER_LABELS,
  GEMINI_MODEL,
  GROQ_MODEL,
  OPENROUTER_MODEL,
  modelForProvider,
} from "../../lib/ai";
import type { AiProvider, AiSettings } from "../../lib/ai";
import { hasProviderKey, testAiConnection } from "../../lib/aiProviders";
import {
  formatVerifiedTime,
  GEMINI_TEST_ADVICE,
  GROQ_TEST_ADVICE,
  OPENROUTER_TEST_ADVICE,
} from "../../lib/aiConnection";
import type { AiTestResult } from "../../lib/aiConnection";
import {
  deleteMyServerData,
  disconnectChatgpt,
  fetchChatgptStatus,
  fetchMe,
  getApiBase,
  getChatgptAuthorizeUrl,
  getSessionToken,
  loginParent,
  logoutParent,
  registerParent,
  requestPasswordReset,
  setServerConsent,
} from "../../lib/serverAi";
import type { Settings } from "../../types";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
  /** Otevře nápovědu (sekce AI dispečer — návod na klíč daného poskytovatele). */
  onHelp: (section?: "gemini-key" | "groq-key" | "openrouter-key" | "server-ai") => void;
}

const TEST_ADVICE: Record<Exclude<AiProvider, "off">, Record<Exclude<AiTestResult, "ok">, string>> = {
  gemini: GEMINI_TEST_ADVICE,
  groq: GROQ_TEST_ADVICE,
  openrouter: OPENROUTER_TEST_ADVICE,
};

const KEY_PLACEHOLDER: Record<Exclude<AiProvider, "off">, string> = {
  gemini: "Vložte klíč z Google AI Studia",
  groq: "Vložte klíč z console.groq.com/keys (gsk_…)",
  openrouter: "Vložte klíč z openrouter.ai/keys (sk-or-…)",
};

const HELP_SECTION: Record<Exclude<AiProvider, "off">, "gemini-key" | "groq-key" | "openrouter-key"> = {
  gemini: "gemini-key",
  groq: "groq-key",
  openrouter: "openrouter-key",
};

/**
 * Nastavení pro rodiče — AI dispečer (1.16.0, dřív jen Gemini).
 * Právě jedno téma: zapnutí AI, výběr poskytovatele (Gemini / Groq /
 * OpenRouter), klíč daného poskytovatele, test připojení a co se do
 * AI posílá. Druhá část je serverová cesta: účet rodiče, souhlas
 * a ChatGPT účet — vše dobrovolné, aplikace funguje plně i bez účtu.
 */
export default function SettingsAi({ settings, onSave, onBack, onHelp }: Props) {
  const ai: AiSettings = settings.ai;
  const [aiEnabled, setAiEnabled] = useState(ai?.enabled ?? false);
  const [provider, setProvider] = useState<AiProvider>(ai?.provider ?? "gemini");
  const [keys, setKeys] = useState({
    gemini: ai?.apiKey ?? "",
    groq: ai?.groqApiKey ?? "",
    openrouter: ai?.openRouterApiKey ?? "",
  });
  const [showKey, setShowKey] = useState(false);
  const [testResult, setTestResult] = useState<AiTestResult | null>(null);
  const [testedProvider, setTestedProvider] = useState<AiProvider | null>(null);
  const [testing, setTesting] = useState(false);
  /**
   * Který klíč prošel testem a kdy (1.15.3): stav se odvozuje jen
   * z ověřeného testu. Načte se z uloženého nastavení — staré
   * lastVerifiedAt platí jen pro ten klíč a poskytovatele, který
   * je uložený s ním.
   */
  const [verifiedKey, setVerifiedKey] = useState<string | null>(
    ai?.lastVerifiedAt ? (keys[ai.lastVerifiedProvider as Exclude<AiProvider, "off">] ?? "") : null,
  );
  const [verifiedProvider, setVerifiedProvider] = useState<AiProvider | null>(
    ai?.lastVerifiedAt ? (ai.lastVerifiedProvider ?? null) : null,
  );
  const [verifiedAt, setVerifiedAt] = useState<number | null>(ai?.lastVerifiedAt ?? null);

  // Serverová cesta (1.16.0).
  const [apiBase, setApiBase] = useState(ai?.apiBase ?? "");
  const [serverMode, setServerMode] = useState(ai?.serverMode ?? false);
  const [serverProvider, setServerProvider] = useState<"gemini" | "groq" | "openrouter" | "chatgpt">(
    ai?.serverProvider ?? "groq",
  );
  const [serverConsent, setServerConsentState] = useState(ai?.serverConsent ?? false);
  const [accountEmail, setAccountEmail] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountMsg, setAccountMsg] = useState<string | null>(null);
  const [chatgptConnected, setChatgptConnected] = useState(ai?.chatgptConnected ?? false);
  const [chatgptEmail, setChatgptEmail] = useState<string | null>(null);

  // Při otevření zjistit, kdo je přihlášený a zda je připojený ChatGPT.
  useEffect(() => {
    if (!getSessionToken()) return;
    const base = getApiBase(ai?.apiBase);
    void fetchMe(base).then((me) => {
      if (me) {
        setAccountEmail(me.email);
        setServerConsentState(me.serverConsent);
        setChatgptConnected(me.chatgptConnected);
      }
    });
    void fetchChatgptStatus(base).then((s) => {
      setChatgptConnected(s.connected);
      setChatgptEmail(s.email ?? null);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeProvider: AiProvider = provider;
  const activeKey = activeProvider === "off" ? "" : keys[activeProvider];

  /**
   * Poctivý stav AI (1.15.3): jen ověřená skutečnost. „Odpovídá
   * živě" se netvrdí, dokud test skutečně neproběhl úspěšně.
   */
  const aiStatus = (): string => {
    if (!aiEnabled) return "Vypnuto";
    if (activeProvider === "off") return "Zapnuto, poskytovatel není vybraný";
    const key = activeKey.trim();
    if (!key) return "Zapnuto, klíč není vložený";
    if (testResult !== null && testedProvider === activeProvider && testResult !== "ok")
      return "Připojení se nezdařilo — viz důvod níže";
    if (verifiedKey !== null && verifiedProvider === activeProvider && verifiedKey === key && verifiedAt !== null) {
      return `Připojení ověřeno (naposledy ${formatVerifiedTime(verifiedAt)})`;
    }
    return "Klíč vložený, připojení zatím neověřeno";
  };

  const save = () => {
    const trimmed = {
      gemini: keys.gemini.trim(),
      groq: keys.groq.trim(),
      openrouter: keys.openrouter.trim(),
    };
    // Čas ověření jen pro klíč, který testem prošel (1.15.3); po
    // změně klíče nebo jeho smazání se vynuluje, aby staré
    // „ověřeno" neplatilo pro jiný klíč.
    const verified =
      verifiedKey !== null &&
      verifiedProvider === activeProvider &&
      activeProvider !== "off" &&
      verifiedKey === trimmed[activeProvider] &&
      verifiedAt !== null;
    onSave({
      ...settings,
      ai: {
        provider,
        apiKey: trimmed.gemini,
        groqApiKey: trimmed.groq,
        openRouterApiKey: trimmed.openrouter,
        enabled: aiEnabled,
        model: ai?.model ?? GEMINI_MODEL,
        groqModel: ai?.groqModel ?? GROQ_MODEL,
        openRouterModel: ai?.openRouterModel ?? OPENROUTER_MODEL,
        lastVerifiedAt: verified ? verifiedAt : null,
        lastVerifiedProvider: verified ? verifiedProvider : null,
        serverMode,
        serverProvider,
        apiBase: apiBase.trim(),
        serverConsent,
        chatgptConnected,
      },
    });
  };

  const testConnection = async () => {
    if (activeProvider === "off" || !activeKey.trim() || testing) return;
    setTesting(true);
    setTestResult(null);
    setTestedProvider(activeProvider);
    const result = await testAiConnection(activeProvider, activeKey.trim());
    setTesting(false);
    setTestResult(result);
    if (result === "ok") {
      setVerifiedKey(activeKey.trim());
      setVerifiedProvider(activeProvider);
      setVerifiedAt(Date.now());
    } else {
      // Neúspěšný test ruší i starší ověření — stav pak poctivě
      // hlásí nezdar, ne dřívější „ověřeno".
      setVerifiedKey(null);
      setVerifiedProvider(null);
      setVerifiedAt(null);
    }
  };

  const clearKey = () => {
    if (activeProvider === "off") return;
    setKeys((k) => ({ ...k, [activeProvider]: "" }));
    setTestResult(null);
    setVerifiedKey(null);
    setVerifiedProvider(null);
    setVerifiedAt(null);
  };

  const withAccountBusy = async (fn: () => Promise<string>) => {
    setAccountBusy(true);
    setAccountMsg(null);
    try {
      const msg = await fn();
      setAccountMsg(msg);
    } catch (err) {
      setAccountMsg(err instanceof Error ? err.message : "Nezdařilo se.");
    } finally {
      setAccountBusy(false);
    }
  };

  const base = getApiBase(apiBase);

  return (
    <div className="card">
      <h2>🤖 AI dispečer</h2>
      <p className="sub">
        Když je AI zapnuté a připojení k vybranému poskytovateli funguje,
        odpovídá dítěti AI dispečer místo předpřipravených textů. Klíč
        zůstává jen v tomto zařízení. Když klíč chybí nebo AI neodpoví,
        jede dál předpřipravený dispečer — dítě nic nepozná.
      </p>
      <p className="hint-text">
        Stav: <b>{aiStatus()}</b>
        {activeProvider !== "off" && (
          <>
            {" "}· Poskytovatel: <b>{AI_PROVIDER_LABELS[activeProvider]}</b> · Model:{" "}
            <b>{modelForProvider({ ...ai, provider: activeProvider })}</b>
          </>
        )}
      </p>
      <div className="row">
        <button
          className={`toggle${aiEnabled ? " on" : ""}`}
          aria-label="AI dispečer"
          onClick={() => setAiEnabled((v) => !v)}
        />
        <span>🤖 Zapnout AI dispečera</span>
      </div>

      <label htmlFor="set-provider">Poskytovatel AI</label>
      <div className="row" style={{ flexWrap: "wrap" }}>
        {(["gemini", "groq", "openrouter"] as const).map((p) => (
          <button
            key={p}
            type="button"
            className={`btn ghost small${provider === p ? " blue" : ""}`}
            style={{ flex: 1, marginTop: 0, minWidth: 100 }}
            onClick={() => {
              setProvider(p);
              setTestResult(null);
              setTestedProvider(null);
            }}
            aria-pressed={provider === p}
          >
            {AI_PROVIDER_LABELS[p]}
            {hasProviderKey({ ...ai, groqApiKey: keys.groq, openRouterApiKey: keys.openrouter, apiKey: keys.gemini }, p)
              ? " ✓"
              : ""}
          </button>
        ))}
      </div>
      <p className="hint-text">
        Každý poskytovatel má svůj vlastní klíč (BYOAI) — klíč zůstává jen
        v tomto zařízení. Gemini, Groq i OpenRouter mají free tier.
        Vypnout AI jde přepínačem výše.
      </p>

      {activeProvider !== "off" && (
        <>
          <label htmlFor="set-apikey">API klíč {AI_PROVIDER_LABELS[activeProvider]}</label>
          <div className="row" style={{ marginTop: 0 }}>
            <input
              type={showKey ? "text" : "password"}
              id="set-apikey"
              value={activeKey}
              onChange={(e) => {
                setKeys((k) => ({ ...k, [activeProvider]: e.target.value }));
                setTestResult(null);
              }}
              placeholder={KEY_PLACEHOLDER[activeProvider]}
              autoComplete="off"
              style={{ flex: 1 }}
            />
            <button
              type="button"
              className="btn ghost small"
              style={{ width: "auto", minHeight: 48, marginTop: 0, padding: "8px 14px" }}
              onClick={() => setShowKey((v) => !v)}
            >
              {showKey ? "🙈 Skrýt" : "👁️ Ukázat"}
            </button>
          </div>
          <div className="row">
            <button
              type="button"
              className="btn ghost small"
              style={{ flex: 1, marginTop: 0 }}
              onClick={testConnection}
              disabled={!activeKey.trim() || testing}
            >
              {testing ? "Testuji…" : "🔌 Otestovat připojení"}
            </button>
            <button
              type="button"
              className="btn ghost small"
              style={{ flex: 1, marginTop: 0 }}
              onClick={clearKey}
              disabled={!activeKey}
            >
              🗑️ Smazat klíč
            </button>
          </div>
          {testResult === "ok" && testedProvider === activeProvider && (
            <p className="hint" style={{ background: "var(--blue-soft)", marginTop: 12 }}>
              ✅ Připojení funguje — klíč je platný.
            </p>
          )}
          {testResult !== null && testResult !== "ok" && testedProvider === activeProvider && (
            <p className="hint bad" style={{ marginTop: 12 }}>
              ⚠️ {TEST_ADVICE[activeProvider][testResult]}
            </p>
          )}
          <p style={{ marginTop: 12 }}>
            <button type="button" className="footer-link" onClick={() => onHelp(HELP_SECTION[activeProvider])}>
              Jak získat klíč zdarma →
            </button>
          </p>
        </>
      )}

      <h3 style={{ marginTop: 20 }}>🖥️ Serverový AI dispečer (volitelné)</h3>
      <p className="hint-text">
        Hovor může jít přes server na VPS místo přímo z telefonu — server
        pak volá poskytovatele svým klíčem, nebo přes váš připojený
        ChatGPT účet (Plus/Pro). Vyžaduje účet rodiče a souhlas
        zákonného zástupce. Bez účtu a souhlasu serverová cesta neběží
        a nic se na server neukládá. Aplikace funguje plně i bez účtu,
        jen lokálně.
      </p>
      <label htmlFor="set-apibase">Adresa backendu (prázdné = stejný web)</label>
      <input
        type="text"
        id="set-apibase"
        value={apiBase}
        onChange={(e) => setApiBase(e.target.value)}
        placeholder="https://zachranar.tatovacesta.cz"
        autoComplete="off"
      />
      <div className="row">
        <button
          className={`toggle${serverMode ? " on" : ""}`}
          aria-label="Serverový AI dispečer"
          onClick={() => setServerMode((v) => !v)}
        />
        <span>Používat serverového dispečera (místo přímého volání)</span>
      </div>
      {serverMode && (
        <>
          <label htmlFor="set-server-provider">Poskytovatel na serveru</label>
          <div className="row" style={{ flexWrap: "wrap" }}>
            {(
              [
                ["groq", "Groq (serverový klíč)"],
                ["openrouter", "OpenRouter (serverový klíč)"],
                ["gemini", "Gemini (serverový klíč)"],
                ["chatgpt", "ChatGPT účet (Plus/Pro)"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`btn ghost small${serverProvider === value ? " blue" : ""}`}
                style={{ flex: 1, marginTop: 0, minWidth: 140 }}
                onClick={() => setServerProvider(value)}
                aria-pressed={serverProvider === value}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="hint-text">
            {serverProvider === "chatgpt"
              ? "ChatGPT účet: jen Plus/Pro, jen Responses API. Hostovaná cesta je zatím v limited trial u OpenAI — připojení může vyžadovat schválení OpenAI (viz nápověda)."
              : "Serverový klíč nastavuje správce serveru — rodič žádný klíč nevkládá."}
          </p>
        </>
      )}

      <h3 style={{ marginTop: 20 }}>👤 Účet rodiče (volitelný)</h3>
      <p className="hint-text">
        Účet zakládá jen rodič (dospělý), e-mail + heslo. Děti zůstávají
        profily pod účtem, žádný dětský login. Heslo se ukládá jen jako
        otisk (hash), nikdy jako text.
      </p>
      <label htmlFor="set-account-email">E-mail</label>
      <input
        type="email"
        id="set-account-email"
        value={accountEmail}
        onChange={(e) => setAccountEmail(e.target.value)}
        placeholder="rodic@example.cz"
        autoComplete="email"
      />
      <label htmlFor="set-account-password">Heslo (min. 8 znaků)</label>
      <input
        type="password"
        id="set-account-password"
        value={accountPassword}
        onChange={(e) => setAccountPassword(e.target.value)}
        placeholder="Heslo"
        autoComplete="current-password"
      />
      <div className="row">
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          disabled={accountBusy || !accountEmail.trim() || accountPassword.length < 8}
          onClick={() =>
            withAccountBusy(async () => {
              await registerParent(base, accountEmail.trim(), accountPassword);
              setAccountPassword("");
              const me = await fetchMe(base);
              if (me) {
                setServerConsentState(me.serverConsent);
                setChatgptConnected(me.chatgptConnected);
              }
              return "Účet založený a přihlášený.";
            })
          }
        >
          Založit účet
        </button>
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          disabled={accountBusy || !accountEmail.trim() || accountPassword.length < 8}
          onClick={() =>
            withAccountBusy(async () => {
              await loginParent(base, accountEmail.trim(), accountPassword);
              setAccountPassword("");
              const me = await fetchMe(base);
              if (me) {
                setServerConsentState(me.serverConsent);
                setChatgptConnected(me.chatgptConnected);
              }
              return "Přihlášeno.";
            })
          }
        >
          Přihlásit se
        </button>
      </div>
      <div className="row">
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          disabled={accountBusy || !getSessionToken()}
          onClick={() =>
            withAccountBusy(async () => {
              await logoutParent(base);
              setChatgptConnected(false);
              return "Odhlášeno.";
            })
          }
        >
          Odhlásit se
        </button>
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          disabled={accountBusy || !accountEmail.trim()}
          onClick={() =>
            withAccountBusy(async () => {
              const msg = await requestPasswordReset(base, accountEmail.trim());
              return `${msg} Reset hesla e-mailem zatím neběží (není nastavené odesílání e-mailů) — odkaz přijde, až bude SMTP.`;
            })
          }
        >
          Zapomněl/a jsem heslo
        </button>
      </div>
      {accountMsg && (
        <p className="hint" style={{ marginTop: 12 }}>
          {accountMsg}
        </p>
      )}

      <div className="row" style={{ marginTop: 12 }}>
        <button
          className={`toggle${serverConsent ? " on" : ""}`}
          aria-label="Souhlas se serverovým ukládáním"
          disabled={!getSessionToken()}
          onClick={() =>
            withAccountBusy(async () => {
              const next = !serverConsent;
              await setServerConsent(base, next);
              setServerConsentState(next);
              return next
                ? "Souhlas udělen — serverová cesta může běžet."
                : "Souhlas odvolán — serverová cesta neběží.";
            })
          }
        />
        <span>
          Souhlasím, aby se hovory a data ukládaly na server (zákonný zástupce)
        </span>
      </div>
      <p className="hint-text">
        Bez souhlasu serverová cesta neběží. Souhlas lze kdykoli odvolat —
        po odvolání se údaje ze serveru vymažou (tlačítko níže smaže celý
        účet i všechna jeho data ze serveru).
      </p>
      <button
        type="button"
        className="btn ghost small"
        disabled={accountBusy || !getSessionToken()}
        onClick={() => {
          if (
            window.confirm(
              "Opravdu smazat účet a všechna jeho data ze serveru? V zařízení nic nemění.",
            )
          ) {
            void withAccountBusy(async () => {
              await deleteMyServerData(base);
              setServerConsentState(false);
              setChatgptConnected(false);
              return "Účet a všechna data smazána ze serveru.";
            });
          }
        }}
      >
        🗑️ Smazat účet a data ze serveru
      </button>

      <h3 style={{ marginTop: 20 }}>💬 ChatGPT účet (serverová cesta)</h3>
      <p className="hint-text">
        Stav:{" "}
        <b>
          {chatgptConnected
            ? `Připojeno${chatgptEmail ? ` (${chatgptEmail})` : ""}`
            : "Nepřipojeno"}
        </b>
        . Jen Plus/Pro, jen Responses API, vyžaduje schválení OpenAI
        (limited trial pro hostované aplikace). Claude přes účet nejde —
        jen přes API klíč z Console (ten v této verzi nepřidáváme).
      </p>
      <div className="row">
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          disabled={accountBusy || !getSessionToken() || chatgptConnected}
          onClick={() =>
            withAccountBusy(async () => {
              const url = await getChatgptAuthorizeUrl(base);
              window.open(url, "_blank", "noopener");
              return "Otevřeli jsme přihlášení k ChatGPT — po schválení se vraťte sem a stav se obnoví při dalším otevření nastavení.";
            })
          }
        >
          Připojit ChatGPT účet
        </button>
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          disabled={accountBusy || !getSessionToken() || !chatgptConnected}
          onClick={() =>
            withAccountBusy(async () => {
              await disconnectChatgpt(base);
              setChatgptConnected(false);
              setChatgptEmail(null);
              return "ChatGPT účet odpojen — tokeny smazány ze serveru.";
            })
          }
        >
          Odpojit ChatGPT účet
        </button>
      </div>
      <p style={{ marginTop: 12 }}>
        <button type="button" className="footer-link" onClick={() => onHelp("server-ai")}>
          Jak funguje serverová cesta →
        </button>
      </p>

      <p className="hint-text">
        <b>Volný hovor:</b> když je AI zapnutá a klíč vložený (nebo
        serverová cesta s účtem a souhlasem), dítě si může z domova
        pustit volný hovor s AI dispečerem — povídá si volně, bez
        scénáře a bez hodnocení hvězdičkami. AI může chybovat: její
        odpovědi nejsou odborným doporučením a nikdy netvrdí, že pomoc
        je na cestě. Jde pořád jen o trénink — nikomu se doopravdy
        nevolá.
      </p>
      <p className="hint-text">
        <b>Soukromí:</b> jméno, telefon a e-mail dítěte se do AI nikdy
        neposílají — ani přímo, ani přes server. Adresa z krizové karty se AI předat může, ale jen když je AI dispečer zapnutý — aby dispečer vedl trénink věrněji. Když AI vypnete, adresa se nikam
        neodesílá. Podrobnosti jsou v podmínkách užití (nápověda →
        Podmínky užití).
      </p>

      <button className="btn" onClick={save}>
        Uložit
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
