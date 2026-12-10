import { useEffect, useState } from "react";
import { GEMINI_MODEL, testGeminiConnection } from "../lib/ai";
import { formatVerifiedTime, GEMINI_TEST_ADVICE } from "../lib/aiConnection";
import type { GeminiTestResult } from "../lib/aiConnection";
import { scrollToId } from "../lib/scrollTo";
import { sttSupported } from "../lib/stt";
import { applyTheme, DEFAULT_THEME } from "../lib/theme";
import type { ThemeSettings } from "../lib/theme";
import CrisisCardSettings from "./CrisisCardSettings";
import type { CrisisCardForm } from "./CrisisCardSettings";
import DeleteAllData from "./DeleteAllData";
import ThemeSettingsPanel from "./ThemeSettings";
import type { Settings } from "../types";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
  /** Otevře nápovědu (sekce AI dispečer — návod na Gemini klíč). */
  onHelp: (section?: "gemini-key") => void;
  /**
   * Přímý vstup do sekce (1.15.1): "ai" posune nastavení rovnou na
   * sekci AI dispečera — volá se z menu Více a z landingu.
   */
  initialSection?: "ai";
}

export default function SettingsScreen({ settings, onSave, onBack, onHelp, initialSection }: Props) {
  const [name, setName] = useState(settings.childName);
  const [age, setAge] = useState(settings.childAge !== null && settings.childAge !== undefined ? String(settings.childAge) : "");
  const [street, setStreet] = useState(settings.street);
  const [houseNumber, setHouseNumber] = useState(settings.houseNumber);
  const [city, setCity] = useState(settings.city);
  const [card, setCard] = useState<CrisisCardForm>({
    placeNote: settings.placeNote ?? "",
    accessState: settings.access?.state ?? "neuvedeno",
    accessNote: settings.access?.note ?? "",
    adultsAtHome: settings.adultsAtHome ?? "",
    closeContact: settings.closeContact ?? "",
    healthNotes: settings.healthNotes ?? "",
    healthNotesAllowed: settings.healthNotesAllowed ?? false,
  });
  const [rescueButton, setRescueButton] = useState(settings.rescueButton ?? true);
  const [tts, setTts] = useState(settings.tts);
  const [calmMode, setCalmMode] = useState(settings.calmMode ?? true);
  const [sttEnabled, setSttEnabled] = useState(settings.sttEnabled ?? false);
  const [pictograms, setPictograms] = useState(settings.pictograms ?? true);
  const [statsEnabled, setStatsEnabled] = useState(settings.statsEnabled ?? true);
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
  /* Přímý vstup do sekce AI (1.15.1): při otevření z menu Více nebo
     z landingu posunout rovnou na sekci AI dispečera. */
  useEffect(() => {
    if (initialSection === "ai") scrollToId("ai-dispecer");
  }, [initialSection]);
  /* Motiv (1.6.0): náhled se aplikuje hned při změně, uloží se tlačítkem
     Uložit. Při návratu bez uložení se vrátí původní motiv. */
  const [theme, setTheme] = useState<ThemeSettings>(settings.theme ?? DEFAULT_THEME);
  const cancel = () => {
    applyTheme(document.documentElement, settings.theme ?? DEFAULT_THEME);
    onBack();
  };

  const save = () => {
    const parsedAge = age.trim() === "" ? null : Number.parseInt(age.trim(), 10);
    const trimmedKey = apiKey.trim();
    // Čas ověření jen pro klíč, který testem prošel (1.15.3); po
    // změně klíče nebo jeho smazání se vynuluje, aby staré
    // „ověřeno" neplatilo pro jiný klíč.
    const verified =
      verifiedKey !== null && verifiedKey === trimmedKey && verifiedAt !== null;
    onSave({
      childName: name.trim(),
      childAge: Number.isFinite(parsedAge) && parsedAge !== null && parsedAge > 0 && parsedAge < 100 ? parsedAge : null,
      street: street.trim(),
      houseNumber: houseNumber.trim(),
      city: city.trim(),
      placeNote: card.placeNote.trim(),
      access: { state: card.accessState, note: card.accessNote.trim() },
      adultsAtHome: card.adultsAtHome.trim(),
      closeContact: card.closeContact.trim(),
      // Když je opt-in vypnutý, text poznámek se smaže (ne jen skryje).
      healthNotes: card.healthNotesAllowed ? card.healthNotes.trim() : "",
      healthNotesAllowed: card.healthNotesAllowed,
      rescueButton,
      tts,
      calmMode,
      sttEnabled,
      pictograms,
      statsEnabled,
      theme,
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
      <h2>⚙️ Nastavení pro rodiče</h2>
      <p className="sub">
        Adresa se použije v tréninku místo ukázkové. Všechno zůstává jen v tomto
        zařízení.
      </p>
      <label htmlFor="set-name">Jméno dítěte</label>
      <input
        type="text"
        id="set-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="např. Jiřík"
      />
      <label htmlFor="set-street">Ulice</label>
      <input
        type="text"
        id="set-street"
        value={street}
        onChange={(e) => setStreet(e.target.value)}
        placeholder="např. Slunečná"
      />
      <label htmlFor="set-num">Číslo domu</label>
      <input
        type="text"
        id="set-num"
        value={houseNumber}
        onChange={(e) => setHouseNumber(e.target.value)}
        placeholder="např. 12"
      />
      <label htmlFor="set-city">Město</label>
      <input
        type="text"
        id="set-city"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="např. Pardubice"
      />
      <label htmlFor="set-age">Věk dítěte (v letech, nepovinné)</label>
      <input
        type="number"
        id="set-age"
        inputMode="numeric"
        min="1"
        max="18"
        value={age}
        onChange={(e) => setAge(e.target.value)}
        placeholder="např. 8"
      />

      <CrisisCardSettings value={card} onChange={(patch) => setCard((prev) => ({ ...prev, ...patch }))} />

      {/* AI dispečer hned za adresou a krizovou kartou (1.15.1) — dřív
          byl až skoro na konci nastavení a rodiče ho přehlíželi. */}
      <h3 id="ai-dispecer" style={{ marginTop: 24 }}>🤖 AI dispečer (Gemini, zdarma)</h3>
      <p className="sub">
        Když je AI zapnuté a připojení k Gemini funguje, odpovídá dítěti
        AI dispečer místo předpřipravených textů. Používá váš vlastní klíč
        Google Gemini (free tier) a klíč zůstává jen v tomto zařízení.
        Když klíč chybí nebo AI neodpoví, jede dál předpřipravený
        dispečer — dítě nic nepozná.
      </p>
      <p className="hint-text">
        Stav: <b>{aiStatus()}</b>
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
        <b>Soukromí:</b> jméno, telefon a e-mail dítěte se do Gemini nikdy
        neposílají. Adresa z krizové karty se Gemini předat může, ale jen
        když je AI dispečer zapnutý — aby dispečer vedl trénink věrněji.
        Když AI vypnete, adresa se nikam neodesílá. Podrobnosti jsou
        v podmínkách užití (nápověda → Podmínky užití).
      </p>

      <div className="row">
        <button
          className={`toggle${rescueButton ? " on" : ""}`}
          aria-label="Záchranná brzda v hovoru"
          onClick={() => setRescueButton((v) => !v)}
        />
        <span>😟 Záchranná brzda „Nevím, co říct" v hovoru</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Když dítě v hovoru zamrzne, tlačítko mu nabídne jednoduchou větu a
        uklidnění. Nepočítá se jako chyba.
      </p>
      <div className="row">
        <button
          className={`toggle${tts ? " on" : ""}`}
          aria-label="Předčítání"
          onClick={() => setTts((v) => !v)}
        />
        <span>🔊 Předčítat otázky dispečera nahlas</span>
      </div>
      <div className="row">
        <button
          className={`toggle${calmMode ? " on" : ""}`}
          aria-label="Klidný režim"
          onClick={() => setCalmMode((v) => !v)}
        />
        <span>🌿 Klidný režim</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Vypne animace, dispečer nemluví sám — přečte jen když si to dítě přeje.
      </p>
      <div className="row">
        <button
          className={`toggle${sttEnabled ? " on" : ""}`}
          aria-label="Hlasové odpovídání"
          onClick={() => setSttEnabled((v) => !v)}
          disabled={!sttSupported()}
        />
        <span>🎤 Hlasové odpovídání (mluvení místo klikání)</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        {sttSupported()
          ? "V hovoru přibude tlačítko mikrofonu — dítě může odpověď říct nahlas. Přepis se ukáže k potvrzení a žádná nahrávka se neukládá."
          : "V tomto prohlížeči není hlasový vstup k dispozici (funguje v Chrome a Edge). Dítě odpovídá klikáním."}
      </p>
      <div className="row">
        <button
          className={`toggle${pictograms ? " on" : ""}`}
          aria-label="Piktogramy u odpovědí"
          onClick={() => setPictograms((v) => !v)}
        />
        <span>🖼️ Piktogramy u odpovědí</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        U odpovědí ano / ne / nevím se ukáže jednoduchý obrázek vedle textu.
        Text je vidět vždycky.
      </p>
      <div className="row">
        <button
          className={`toggle${statsEnabled ? " on" : ""}`}
          aria-label="Anonymní statistiky"
          onClick={() => setStatsEnabled((v) => !v)}
        />
        <span>📊 Anonymní statistiky</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Když je zapnuto, aplikace pošle na náš server jen anonymní počty —
        typ události (návštěva, zahájení a dokončení tréninku, stažení APK),
        id situace a verzi aplikace. Žádná jména, adresy ani údaje o dítěti.
        Události se na serveru uchovávají nejvýš 2 roky. Když vypnete,
        nic se neodesílá — ani dřív uložená fronta. Lokální počítadlo
        na tomto zařízení běží dál, to nikam nejde.
      </p>

      <ThemeSettingsPanel value={theme} onChange={setTheme} />

      <DeleteAllData />

      <button className="btn" onClick={save}>
        Uložit
      </button>
      <button className="btn ghost" onClick={cancel}>
        ← Zpět
      </button>
    </div>
  );
}
