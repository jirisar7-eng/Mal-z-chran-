import { useState } from "react";
import { GEMINI_MODEL, testGeminiConnection } from "../../lib/ai";
import { formatVerifiedTime, GEMINI_TEST_ADVICE } from "../../lib/aiConnection";
import type { GeminiTestResult } from "../../lib/aiConnection";
import type { Settings } from "../../types";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
  /** Otevře nápovědu (sekce AI dispečer — návod na Gemini klíč). */
  onHelp: (section?: "gemini-key") => void;
}

/**
 * Nastavení pro rodiče — AI dispečer (1.15.5, dřív sekce
 * v jednom dlouhém nastavení). Právě jedno téma: zapnutí AI,
 * klíč Gemini, test připojení a co se do AI posílá.
 */
export default function SettingsAi({ settings, onSave, onBack, onHelp }: Props) {
  const [aiEnabled, setAiEnabled] = useState(settings.ai?.enabled ?? false);
  const [apiKey, setApiKey] = useState(settings.ai?.apiKey ?? "");
  const [showKey, setShowKey] = useState(false);
  const [testResult, setTestResult] = useState<GeminiTestResult | null>(null);
  const [testing, setTesting] = useState(false);
  /**
   * Který klíč prošel testem a kdy (1.15.3): stav se odvozuje jen
   * z ověřeného testu. Načte se z uloženého nastavení — staré
   * lastVerifiedAt platí jen pro ten klíč, který je uložený s ním.
   */
  const [verifiedKey, setVerifiedKey] = useState<string | null>(
    settings.ai?.lastVerifiedAt ? (settings.ai?.apiKey ?? "") : null,
  );
  const [verifiedAt, setVerifiedAt] = useState<number | null>(settings.ai?.lastVerifiedAt ?? null);

  /**
   * Poctivý stav AI (1.15.3): jen ověřená skutečnost. „Odpovídá
   * živě" se netvrdí, dokud test skutečně neproběhl úspěšně.
   */
  const aiStatus = (): string => {
    if (!aiEnabled) return "Vypnuto";
    const key = apiKey.trim();
    if (!key) return "Zapnuto, klíč není vložený";
    if (testResult !== null && testResult !== "ok") return "Připojení se nezdařilo — viz důvod níže";
    if (verifiedKey !== null && verifiedKey === key && verifiedAt !== null) {
      return `Připojení ověřeno (naposledy ${formatVerifiedTime(verifiedAt)})`;
    }
    return "Klíč vložený, připojení zatím neověřeno";
  };

  const save = () => {
    const trimmedKey = apiKey.trim();
    // Čas ověření jen pro klíč, který testem prošel (1.15.3); po
    // změně klíče nebo jeho smazání se vynuluje, aby staré
    // „ověřeno" neplatilo pro jiný klíč.
    const verified =
      verifiedKey !== null && verifiedKey === trimmedKey && verifiedAt !== null;
    onSave({
      ...settings,
      ai: {
        provider: "gemini",
        apiKey: trimmedKey,
        enabled: aiEnabled,
        model: settings.ai?.model ?? GEMINI_MODEL,
        lastVerifiedAt: verified ? verifiedAt : null,
      },
    });
  };

  const testConnection = async () => {
    if (!apiKey.trim() || testing) return;
    setTesting(true);
    setTestResult(null);
    const result = await testGeminiConnection(apiKey.trim());
    setTesting(false);
    setTestResult(result);
    if (result === "ok") {
      setVerifiedKey(apiKey.trim());
      setVerifiedAt(Date.now());
    } else {
      // Neúspěšný test ruší i starší ověření — stav pak poctivě
      // hlásí nezdar, ne dřívější „ověřeno".
      setVerifiedKey(null);
      setVerifiedAt(null);
    }
  };

  return (
    <div className="card">
      <h2>🤖 AI dispečer (Gemini, zdarma)</h2>
      <p className="sub">
        Když je AI zapnuté a připojení k Gemini funguje, odpovídá dítěti
        AI dispečer místo předpřipravených textů. Používá váš vlastní klíč
        Google Gemini (free tier) a klíč zůstává jen v tomto zařízení.
        Když klíč chybí nebo AI neodpoví, jede dál předpřipravený
        dispečer — dítě nic nepozná.
      </p>
      <p className="hint-text">
        Stav: <b>{aiStatus()}</b> · Model: <b>{settings.ai?.model ?? GEMINI_MODEL}</b>
      </p>
      <div className="row">
        <button
          className={`toggle${aiEnabled ? " on" : ""}`}
          aria-label="AI dispečer"
          onClick={() => setAiEnabled((v) => !v)}
        />
        <span>🤖 Zapnout AI dispečera</span>
      </div>
      <label htmlFor="set-apikey">API klíč Gemini</label>
      <div className="row" style={{ marginTop: 0 }}>
        <input
          type={showKey ? "text" : "password"}
          id="set-apikey"
          value={apiKey}
          onChange={(e) => {
            setApiKey(e.target.value);
            setTestResult(null);
          }}
          placeholder="Vložte klíč z Google AI Studia"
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
          disabled={!apiKey.trim() || testing}
        >
          {testing ? "Testuji…" : "🔌 Otestovat připojení"}
        </button>
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          onClick={() => {
            setApiKey("");
            setTestResult(null);
            setVerifiedKey(null);
            setVerifiedAt(null);
          }}
          disabled={!apiKey}
        >
          🗑️ Smazat klíč
        </button>
      </div>
      {testResult === "ok" && (
        <p className="hint" style={{ background: "var(--blue-soft)", marginTop: 12 }}>
          ✅ Připojení funguje — klíč je platný.
        </p>
      )}
      {testResult !== null && testResult !== "ok" && (
        <p className="hint bad" style={{ marginTop: 12 }}>
          ⚠️ {GEMINI_TEST_ADVICE[testResult]}
        </p>
      )}
      <p style={{ marginTop: 12 }}>
        <button type="button" className="footer-link" onClick={() => onHelp("gemini-key")}>
          Jak získat klíč zdarma →
        </button>
      </p>
      <p className="hint-text">
        Později půjde zapnout i serverový AI dispečer — zatím není k dispozici,
        klíč zadáváte jen tady v telefonu. Klíč je uložený v tomto zařízení
        a není tajný před nikým, kdo má telefon v ruce.
      </p>
      <p className="hint-text">
        <b>Volný hovor:</b> když je AI zapnutá a klíč vložený, dítě si může
        z domova pustit volný hovor s AI dispečerem — povídá si volně,
        bez scénáře a bez hodnocení hvězdičkami. AI může chybovat: její
        odpovědi nejsou odborným doporučením a nikdy netvrdí, že pomoc
        je na cestě. Jde pořád jen o trénink — nikomu se doopravdy
        nevolá.
      </p>
      <p className="hint-text">
        <b>Soukromí:</b> jméno, telefon a e-mail dítěte se do Gemini nikdy
        neposílají. Adresa z krizové karty se Gemini předat může, ale jen
        když je AI dispečer zapnutý — aby dispečer vedl trénink věrněji.
        Když AI vypnete, adresa se nikam neodesílá. Podrobnosti jsou
        v podmínkách užití (nápověda → Podmínky užití).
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
