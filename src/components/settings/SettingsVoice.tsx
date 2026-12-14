import { useEffect, useState } from "react";
import {
  GEMINI_VOICES,
  hasGeminiKey,
  speakWithVoice,
  systemVoicesFor,
  voiceSettingsOf,
} from "../../lib/voice";
import type { Settings, VoiceSettings } from "../../types";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
}

/**
 * Nastavení pro rodiče — Hlas předčítání (1.18.7). Právě jedno téma:
 * zdroj hlasu (systémový / AI hlas Gemini TTS), ženský/mužský hlas,
 * konkrétní hlas, rychlost a tón. AI hlas jen s nastaveným Gemini
 * klíčem (stejný jako AI dispečer); bez klíče je volba zašedlá
 * s vysvětlením. Groq TTS česky neumí, proto se nenabízí.
 */
export default function SettingsVoice({ settings, onSave, onBack }: Props) {
  const [voice, setVoice] = useState<VoiceSettings>(voiceSettingsOf(settings));
  const [systemVoices, setSystemVoices] = useState<SpeechSynthesisVoice[]>([]);
  const geminiKey = hasGeminiKey(settings);

  useEffect(() => {
    const load = () => setSystemVoices(systemVoicesFor(settings.language));
    load();
    try {
      window.speechSynthesis?.addEventListener?.("voiceschanged", load);
      return () => window.speechSynthesis?.removeEventListener?.("voiceschanged", load);
    } catch {
      return undefined;
    }
  }, [settings.language]);

  const patch = (p: Partial<VoiceSettings>) => setVoice((v) => ({ ...v, ...p }));
  const save = () => onSave({ ...settings, voice });
  const preview = () =>
    speakWithVoice("Dobrý den, tísňová linka. Co se stalo?", { ...settings, voice });

  const choice = (
    label: string,
    selected: boolean,
    onClick: () => void,
    disabled = false,
  ) => (
    <button
      type="button"
      className={`btn ${selected ? "" : "ghost"}`}
      style={{ flex: 1, marginTop: 0 }}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  );

  return (
    <div className="card">
      <h2>Hlas předčítání</h2>
      <p className="sub">Jaký hlas čte otázky, odpovědi a dlaždice nahlas.</p>

      <h3 className="section-title">Zdroj hlasu</h3>
      <div className="row">
        {choice("Systémový hlas", voice.source === "system", () => patch({ source: "system" }))}
        {choice(
          "AI hlas (Gemini)",
          voice.source === "ai",
          () => patch({ source: "ai" }),
          !geminiKey,
        )}
      </div>
      {!geminiKey && (
        <p className="hint-text">
          AI hlas potřebuje Gemini klíč (Nastavení → AI dispečer).
          Bez něj se používá systémový hlas zařízení.
        </p>
      )}
      {geminiKey && (
        <p className="hint-text">
          Zvuky pevných textů se vygenerují jednou a uloží do mezipaměti
          v zařízení; živě se generuje jen volný hovor.
        </p>
      )}

      <h3 className="section-title">Hlas</h3>
      <div className="row">
        {choice("Ženský hlas", voice.gender === "female", () =>
          patch({ gender: "female", geminiVoice: GEMINI_VOICES.female[0].name }),
        )}
        {choice("Mužský hlas", voice.gender === "male", () =>
          patch({ gender: "male", geminiVoice: GEMINI_VOICES.male[0].name }),
        )}
      </div>

      {voice.source === "ai" && geminiKey ? (
        <>
          <label htmlFor="gemini-voice">Konkrétní AI hlas</label>
          <select
            id="gemini-voice"
            value={voice.geminiVoice}
            onChange={(e) => patch({ geminiVoice: e.target.value })}
          >
            {GEMINI_VOICES[voice.gender].map((v) => (
              <option key={v.name} value={v.name}>
                {v.label}
              </option>
            ))}
          </select>
        </>
      ) : (
        <>
          <label htmlFor="system-voice">Konkrétní systémový hlas</label>
          <select
            id="system-voice"
            value={voice.systemVoiceName ?? ""}
            onChange={(e) => patch({ systemVoiceName: e.target.value || undefined })}
          >
            <option value="">Výchozí hlas zařízení pro jazyk aplikace</option>
            {systemVoices.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
          {systemVoices.length === 0 && (
            <p className="hint-text">
              V tomto zařízení zatím není vidět žádný hlas pro jazyk aplikace —
              použije se výchozí hlas zařízení, text zůstane vždy vidět.
            </p>
          )}
        </>
      )}

      <h3 className="section-title">Rychlost</h3>
      <div className="row">
        {choice("Pomalá", voice.speed === "slow", () => patch({ speed: "slow" }))}
        {choice("Normální", voice.speed === "normal", () => patch({ speed: "normal" }))}
        {choice("Rychlá", voice.speed === "fast", () => patch({ speed: "fast" }))}
      </div>

      <h3 className="section-title">Tón</h3>
      <div className="row">
        {choice("Klidný", voice.tone === "calm", () => patch({ tone: "calm" }))}
        {choice("Veselý", voice.tone === "cheerful", () => patch({ tone: "cheerful" }))}
        {choice("Vážný", voice.tone === "serious", () => patch({ tone: "serious" }))}
      </div>

      <button className="btn ghost" onClick={preview}>
        Poslechnout ukázku hlasu
      </button>
      <div
        style={{
          position: "sticky",
          bottom: "calc(var(--bottom-nav-clearance, 78px) + 8px)",
          zIndex: 20,
          display: "flex",
          gap: 8,
          marginTop: 16,
          padding: "8px 0",
          background: "var(--surface)",
        }}
      >
        <button className="btn ghost" style={{ flex: 1, marginTop: 0 }} onClick={onBack}>
          ← Zpět
        </button>
        <button className="btn" style={{ flex: 2, marginTop: 0 }} onClick={save}>
          Uložit
        </button>
      </div>
    </div>
  );
}
