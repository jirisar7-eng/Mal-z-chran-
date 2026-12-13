import { assetUrl } from "../lib/assetUrl";
import { useEffect, useRef, useState } from "react";
import { isAiReady, modelForProvider } from "../lib/ai";
import { appendCallLog, finishCallLog, startCallLog } from "../lib/callLog";
import type { ChatMessage } from "../lib/ai";
import { askAiSmart, isServerAiReady } from "../lib/serverAi";
import { validateFreeCallReply } from "../lib/aiSafety";
import {
  buildFreeCallSystemPrompt,
  FREE_CALL_FALLBACK_REPLY,
  FREE_CALL_TRAINING_NOTE,
  summarizeFreeCall,
} from "../lib/freeCall";
import { PERSONAS } from "../lib/personas";
import { redactForAI } from "../lib/privacyGuard";
import { listenOnce, sttSupported } from "../lib/stt";
import { speechLang } from "../lib/i18n";
import { shouldAutoSpeak } from "../lib/tts";
import { speakWithVoice, stopVoice } from "../lib/voice";
import { AVATARS } from "../types";
import VoiceToggle from "./VoiceToggle";
import { IconMic, IconPhone, IconSound } from "./MenuIcons";
import type { ChildProfile, Settings } from "../types";

interface Props {
  settings: Settings;
  /** Aktivní dětský profil — avatar a jméno v hovoru. */
  profile: ChildProfile;
  /** Návrat na domov (po souhrnu). */
  onEnd: () => void;
  /**
   * Změna nastavení z hovoru (1.18.2) — přepínač hlasu dispečera.
   * Uloží se hned a platí dál, bez odchodu z hovoru.
   */
  onSettingsChange: (settings: Settings) => void;
}

/** Stav hovoru jako u klasického telefonního hovoru (1.18.8). */
type CallState = "idle" | "listening" | "answering" | "speaking" | "ended";

/**
 * Volný hovor s AI dispečerem jako klasický telefonní hovor
 * (1.18.8, požadavek Jiřího): dítě mluví mikrofonem, AI dispečer
 * odpovídá hlasem. Žádné chatové bubliny — jen avatar dispečera,
 * stav hovoru a titulky poslední věty obou stran. Psaní je jen
 * záloha pod tlačítkem „Psát místo mluvení" (když prohlížeč
 * hlasový vstup neumí, mikrofon není povolený, nebo dítě nemluví).
 *
 * Pojistky beze změny: vlastní systémový prompt (lib/freeCall),
 * redakce celého payloadu (jméno, telefon a e-mail vždy; adresa
 * jen při zapnutém AI), validace každé AI odpovědi
 * (aiSafety.validateFreeCallReply) a při jakékoli chybě tichý
 * fallback na bezpečnou neutrální větu. Na začátku i na konci je
 * jasně: jen trénink — nikomu se doopravdy nevolá.
 */
export default function FreeCallScreen({ settings, profile, onEnd, onSettingsChange }: Props) {
  /** Volný hovor vede univerzální Operátor Sam (112). */
  const persona = PERSONAS.operator112;
  const [state, setState] = useState<CallState>("idle");
  const [dispatcherLine, setDispatcherLine] = useState("");
  const [childLine, setChildLine] = useState("");
  const [input, setInput] = useState("");
  const [showTyping, setShowTyping] = useState(false);
  const [micError, setMicError] = useState("");
  const [summary, setSummary] = useState<string[]>([]);

  /** Přepínač hlasu dispečera (1.18.2): mění nastavení a platí dál. */
  const toggleVoice = () => {
    const next = !settings.tts;
    if (!next) stopVoice();
    onSettingsChange({ ...settings, tts: next });
  };

  /** Historie pro AI: jen ZREDIGOVANÉ texty (privacyGuard.redactForAI).
      Jméno, telefon a e-mail se redigují VŽDY; adresa smí k AI jen
      když je AI zapnuté (rozhodnutí Jiřího 10. 12. 2026). */
  const historyRef = useRef<ChatMessage[]>([]);
  const userTextsRef = useRef<string[]>([]);
  const aiPrivacy = isAiReady(settings.ai) || isServerAiReady(settings.ai)
    ? { ...settings, allowAddress: true }
    : settings;
  const callSeqRef = useRef(0);
  /** Záznam hovoru jen v zařízení pro rodiče (1.18.22). */
  const logIdRef = useRef<string | null>(null);
  const aliveRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);
  const stateRef = useRef<CallState>("idle");
  stateRef.current = state;

  /** Hlasový vstup: rodič ho zapnul a prohlížeč ho umí. */
  const sttAvailable = sttSupported();
  const voiceEnabled = settings.sttEnabled === true && sttAvailable;

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      abortRef.current?.abort();
      stopVoice();
      if (logIdRef.current) finishCallLog(logIdRef.current);
    };
  }, []);

  /** Dispečer řekne větu nahlas (když je hlas zapnutý) a ukáže ji jako titulek. */
  const speakLine = (text: string) => {
    setDispatcherLine(text);
    if (shouldAutoSpeak(settings.tts, settings.calmMode)) {
      setState("speaking");
      speakWithVoice(text, settings, {
        cache: false,
        onEnd: () => {
          if (aliveRef.current && stateRef.current === "speaking") setState("idle");
        },
      });
    } else {
      setState("idle");
    }
  };

  /* Uvítání: dispečer se představí a pozve dítě k povídání. */
  useEffect(() => {
    const greeting = `${persona.intro} ${persona.greeting}`;
    if (!logIdRef.current) {
      const ai = settings.ai;
      const server = isServerAiReady(ai);
      logIdRef.current = startCallLog({
        kind: "free",
        line: persona.number,
        personaName: persona.name,
        profileId: profile.id,
        profileName: profile.name,
        provider: server ? (ai.serverProvider ?? "groq") : ai.provider,
        model: server ? undefined : modelForProvider(ai),
        route: server ? "server" : "direct",
      });
      appendCallLog(logIdRef.current, "dispatcher", greeting, "prepared");
    }
    historyRef.current.push({ role: "model", text: redactForAI(greeting, aiPrivacy) });
    speakLine(greeting);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Zavěšení: souhrn toho, co se dítěti povedlo říct — bez hvězdiček. */
  const endCall = () => {
    if (stateRef.current === "ended") return;
    abortRef.current?.abort();
    stopVoice();
    callSeqRef.current += 1;
    setState("ended");
    if (logIdRef.current) finishCallLog(logIdRef.current);
    setSummary(summarizeFreeCall(userTextsRef.current));
  };

  const send = (rawText: string) => {
    const text = rawText.trim();
    if (!text || stateRef.current === "answering" || stateRef.current === "ended") return;
    const seq = ++callSeqRef.current;
    setState("answering");
    setInput("");
    setChildLine(text);
    if (logIdRef.current) appendCallLog(logIdRef.current, "child", text);
    userTextsRef.current.push(text);
    historyRef.current.push({ role: "user", text: redactForAI(text, aiPrivacy) });

    const deliver = (replyText: string, source: "ai" | "fallback" = "ai") => {
      if (seq !== callSeqRef.current || !aliveRef.current) return;
      if (logIdRef.current) appendCallLog(logIdRef.current, "dispatcher", replyText, source);
      historyRef.current.push({ role: "model", text: redactForAI(replyText, aiPrivacy) });
      speakLine(replyText);
    };

    const ai = settings.ai;
    if (isAiReady(ai) || isServerAiReady(ai)) {
      /* AI dispečer: odpověď podle volného promptu a celé historie;
         před zobrazením validace, při chybě tichý fallback. */
      const systemPrompt = buildFreeCallSystemPrompt(persona, aiPrivacy);
      const history = [...historyRef.current];
      const ask = (prompt: string) =>
        askAiSmart(ai, prompt, history, aiPrivacy, {
          personaId: persona.id,
          line: persona.number,
          language: settings.language,
        });
      ask(systemPrompt)
        .then(async (replyText) => {
          if (validateFreeCallReply(replyText).ok) {
            deliver(replyText);
            return;
          }
          /* Neplatná odpověď (např. vymyšlená babička nebo
             zlehčení): jeden opravný pokus s výslovnou korekcí,
             teprve pak tichý fallback (13. 12. 2026). */
          const retry = await ask(
            systemPrompt +
              " OPRAVA: předchozí odpověď porušila pravidla. Odpověz znovu a reaguj přesně na poslední větu dítěte a na téma hovoru. Nevymýšlej žádné osoby ani vztahy, mluv obecně. Nic nezlehčuj větou „to je v pořádku“.",
          ).catch(() => "");
          if (retry && validateFreeCallReply(retry).ok) deliver(retry);
          else deliver(FREE_CALL_FALLBACK_REPLY, "fallback");
        })
        .catch(() => {
          deliver(FREE_CALL_FALLBACK_REPLY, "fallback");
        });
      return;
    }

    /* Bez AI by se sem nemělo dát dostat (vstup je jen s AI a klíčem). */
    window.setTimeout(() => deliver(FREE_CALL_FALLBACK_REPLY, "fallback"), 600);
  };

  /** Mikrofon: dítě mluví, přepis se rovnou odešle jako v hovoru. */
  const startListening = async () => {
    if (stateRef.current !== "idle") return;
    stopVoice();
    setMicError("");
    const controller = new AbortController();
    abortRef.current = controller;
    setState("listening");
    try {
      const text = await listenOnce(controller.signal, speechLang(settings.language));
      if (!aliveRef.current) return;
      setState("idle");
      send(text);
    } catch (e) {
      if (!aliveRef.current) return;
      const message = e instanceof Error ? e.message : "Nerozuměl jsem.";
      setState("idle");
      if (message !== "Zrušeno.") {
        setMicError(
          message === "Mikrofon není povolený."
            ? "Mikrofon není povolený. Můžeš psát místo mluvení."
            : "Neslyšel jsem tě. Zkus to znovu, nebo piš místo mluvení.",
        );
        setShowTyping(true);
      }
    }
  };

  const cancelListening = () => {
    abortRef.current?.abort();
    setState("idle");
  };

  const stateText =
    state === "listening"
      ? "Poslouchám… mluv nahlas."
      : state === "answering"
        ? `${persona.name} přemýšlí…`
        : state === "speaking"
          ? `${persona.name} mluví…`
          : "Stiskni mikrofon a mluv.";

  if (state === "ended") {
    return (
      <div className="card">
        <h2>Konec hovoru</h2>
        <p className="notice">Tréninkový hovor — nikomu se doopravdy nevolalo. {FREE_CALL_TRAINING_NOTE}</p>
        <p>Co se ti povedlo říct:</p>
        <ul>
          {summary.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
        <p className="hint-text">
          Volný hovor se nehodnotí hvězdičkami — jde o to, že sis to zkusil/a a povídal/a sis s dispečerem.
        </p>
        <button className="btn" onClick={onEnd}>
          Zpátky na trénink
        </button>
      </div>
    );
  }

  return (
    <div className="card phone-call">
      <div className="quit-row">
        <button className="quit" onClick={endCall}>
          ✕ Ukončit trénink
        </button>
      </div>
      <p className="notice phone-training-note">
        Tréninkový hovor — nikomu se doopravdy nevolá.
      </p>
      <VoiceToggle enabled={settings.tts} onToggle={toggleVoice} />

      <div className="phone-head">
        <img
          className="phone-avatar"
          src={assetUrl(AVATARS[persona.avatar].file)}
          alt={`${persona.name}, ${persona.title}`}
          width="120"
          height="120"
        />
        <div className="phone-name">
          {persona.name} — {persona.title}
          {persona.title.includes(persona.number) ? "" : ` (${persona.number})`}
        </div>
        <div className="phone-state" aria-live="polite">
          {stateText}
        </div>
        <div className="call-child">
          <img src={assetUrl(AVATARS[profile.avatar].file)} alt={AVATARS[profile.avatar].label} width="36" height="36" />
          <span>
            Hraje: <b>{profile.name}</b>
          </span>
        </div>
      </div>

      {/* Titulky hovoru: poslední věta dispečera a dítěte. */}
      <div className="phone-captions" aria-live="polite" aria-label="Titulky hovoru">
        {dispatcherLine && (
          <p className="caption disp">
            <b>{persona.name}:</b> {dispatcherLine}{" "}
            <button
              type="button"
              className="read-btn"
              aria-label={`Přečíst znovu: ${dispatcherLine}`}
              onClick={() => speakLine(dispatcherLine)}
            >
              <IconSound size={18} /> Přečíst
            </button>
          </p>
        )}
        {childLine && (
          <p className="caption me">
            <b>Ty:</b> {childLine}
          </p>
        )}
      </div>

      {micError && <p className="hint">{micError}</p>}

      <div className="phone-controls">
        {voiceEnabled ? (
          state === "listening" ? (
            <button type="button" className="mic-btn listening" onClick={cancelListening} aria-label="Zrušit poslech">
              <IconMic size={40} />
              <span>Poslouchám… ťukni pro zrušení</span>
            </button>
          ) : (
            <button
              type="button"
              className="mic-btn"
              onClick={startListening}
              disabled={state === "answering"}
              aria-label="Mluvit s dispečerem"
            >
              <IconMic size={40} />
              <span>{state === "speaking" ? "Mluvit" : "Stiskni a mluv"}</span>
            </button>
          )
        ) : sttAvailable ? (
          <button
            type="button"
            className="mic-btn"
            onClick={() => {
              onSettingsChange({ ...settings, sttEnabled: true });
              void startListening();
            }}
            disabled={state === "answering"}
            aria-label="Zapnout mikrofon a mluvit s dispečerem"
          >
            <IconMic size={40} />
            <span>Zapnout mikrofon a mluvit</span>
          </button>
        ) : (
          <p className="hint-text">
            Tenhle prohlížeč hlasový vstup neumí, takže mikrofon tu není. Můžeš psát místo mluvení.
          </p>
        )}

        <button type="button" className="hangup-btn" onClick={endCall} aria-label="Zavěsit a ukončit hovor">
          <IconPhone size={40} />
          <span>Zavěsit</span>
        </button>
      </div>

      {!showTyping && voiceEnabled ? (
        <button type="button" className="btn ghost" onClick={() => setShowTyping(true)}>
          Psát místo mluvení
        </button>
      ) : (
        <div className="row">
          <input
            type="text"
            id="free-call-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") send(input);
            }}
            placeholder="Napiš dispečerovi, co se stalo…"
            aria-label="Zpráva dispečerovi"
            autoComplete="off"
            disabled={state === "answering" || state === "listening"}
            style={{ flex: 1 }}
          />
          <button
            type="button"
            className="btn blue"
            style={{ width: "auto", minHeight: 56, marginTop: 0, padding: "8px 16px" }}
            onClick={() => send(input)}
            disabled={state === "answering" || input.trim().length === 0}
          >
            Odeslat
          </button>
        </div>
      )}

      <p className="hint-text" style={{ marginTop: 12 }}>
        {FREE_CALL_TRAINING_NOTE} Když se něco stane doopravdy, volej 112.
      </p>
    </div>
  );
}
