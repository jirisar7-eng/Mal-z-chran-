import { useEffect, useRef, useState } from "react";
import { isAiReady } from "../lib/ai";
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
import { sttSupported } from "../lib/stt";
import { shouldAutoSpeak } from "../lib/tts";
import { speakWithVoice, stopVoice } from "../lib/voice";
import { AVATARS } from "../types";
import VoiceAnswer from "./VoiceAnswer";
import VoiceToggle from "./VoiceToggle";
import { IconSound } from "./MenuIcons";
import type { ChildProfile, Settings } from "../types";

interface Message {
  who: string;
  text: string;
  cls: "disp" | "me";
}

interface Props {
  settings: Settings;
  /** Aktivní dětský profil (1.5.0) — avatar a jméno v hovoru. */
  profile: ChildProfile;
  /** Návrat na domov (po souhrnu). */
  onEnd: () => void;
  /**
   * Změna nastavení z hovoru (1.18.2) — přepínač hlasu dispečera.
   * Uloží se hned a platí dál, bez odchodu z hovoru.
   */
  onSettingsChange: (settings: Settings) => void;
}

/**
 * Volný hovor s AI dispečerem (1.15.6) — samostatný režim vedle
 * scénářového tréninku. Dítě si povídá volně (píše nebo mluví),
 * AI dispečer se ptá a reaguje podle toho, co dítě řekne — žádný
 * deterministický protokol kroků, žádné hvězdičky. Hovor končí
 * tlačítkem „Ukončit hovor" a krátkým souhrnem, co se dítěti
 * povedlo říct. Na začátku i na konci je jasně: jen trénink —
 * nikomu se doopravdy nevolá.
 *
 * Bezpečnost (pojistky z 1.15.4): vlastní systémový prompt pro
 * volný režim (lib/freeCall), redakce celého payloadu (jméno,
 * telefon a e-mail vždy; adresa jen při zapnutém AI), validace
 * každé AI odpovědi (aiSafety.validateFreeCallReply) a při
 * jakékoli chybě nebo neplatné odpovědi tichý fallback na
 * bezpečnou neutrální větu — dítě nic nepozná.
 */
export default function FreeCallScreen({ settings, profile, onEnd, onSettingsChange }: Props) {
  /** Volný hovor vede univerzální Operátor Sam (112) — není vázaný
      na žádný scénář ani číslo. */
  const persona = PERSONAS.operator112;
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [answering, setAnswering] = useState(false);
  const [ended, setEnded] = useState(false);
  const [summary, setSummary] = useState<string[]>([]);
  /** Hlasové odpovídání zaneprázdněné (poslech/potvrzení) — psaní se skryje. */
  const [voiceBusy, setVoiceBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  /** Přepínač hlasu dispečera (1.18.2): mění nastavení a platí dál.
      Při vypnutí se hned zastaví i právě mluvená věta. */
  const toggleVoice = () => {
    const next = !settings.tts;
    if (!next) stopVoice();
    onSettingsChange({ ...settings, tts: next });
  };

  /** Historie pro AI: jen ZREDIGOVANÉ texty dispečera a dítěte
      v tomto hovoru (privacyGuard.redactForAI). Jméno, telefon
      a e-mail se redigují VŽDY. Adresa smí do AI jen když je AI
      zapnuté (rozhodnutí Jiřího 10. 12. 2026, 1.15.4) — pak se
      použije `aiPrivacy` s allowAddress. Zobrazení (messages) dál
      používá plný text. */
  const historyRef = useRef<ChatMessage[]>([]);
  /** Co dítě v hovoru řeklo (plný text, jen pro souhrn na konci). */
  const userTextsRef = useRef<string[]>([]);
  /** Redakce pro AI cestu: adresa smí k AI jen když je AI
      prokazatelně zapnuté (přímá cesta s klíčem, nebo serverová
      cesta s účtem a souhlasem); jinak se rediguje jako dřív. */
  const aiPrivacy = isAiReady(settings.ai) || isServerAiReady(settings.ai)
    ? { ...settings, allowAddress: true }
    : settings;
  /** Pořadové číslo odpovědi — zastaralé asynchronní AI odpovědi se zahodí. */
  const callSeqRef = useRef(0);
  const aliveRef = useRef(true);

  /** Hlasový vstup je k dispozici jen když ho rodič zapnul a prohlížeč ho umí. */
  const voiceEnabled = settings.sttEnabled === true && sttSupported();

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  /* Uvítání: dispečer se představí a pozve dítě k povídání. */
  useEffect(() => {
    const greeting = `${persona.intro} ${persona.greeting}`;
    setMessages([{ who: persona.name, text: greeting, cls: "disp" }]);
    historyRef.current.push({ role: "model", text: redactForAI(greeting, aiPrivacy) });
    shouldAutoSpeak(settings.tts, settings.calmMode) && speakWithVoice(greeting, settings, { cache: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Chat nemá vnitřní scroll — stránka sama roste, jen posuneme
     poslední bublinu do záběru, aby byly odpovědi hned pod ní. */
  useEffect(() => {
    logRef.current?.lastElementChild?.scrollIntoView({ behavior: settings.calmMode ? "auto" : "smooth", block: "nearest" });
  }, [messages, answering]);

  /** Ukončení hovoru: souhrn toho, co se dítěti povedlo říct — bez hvězdiček. */
  const endCall = () => {
    if (ended) return;
    setEnded(true);
    setSummary(summarizeFreeCall(userTextsRef.current));
  };

  const send = (rawText: string) => {
    const text = rawText.trim();
    if (!text || answering || ended) return;
    const seq = ++callSeqRef.current;
    setAnswering(true);
    setInput("");
    setMessages((m) => [...m, { who: "Ty", text, cls: "me" }]);
    userTextsRef.current.push(text);
    historyRef.current.push({ role: "user", text: redactForAI(text, aiPrivacy) });

    const deliver = (replyText: string) => {
      if (seq !== callSeqRef.current || !aliveRef.current) return;
      historyRef.current.push({ role: "model", text: redactForAI(replyText, aiPrivacy) });
      setMessages((m) => [...m, { who: persona.name, text: replyText, cls: "disp" }]);
      shouldAutoSpeak(settings.tts, settings.calmMode) && speakWithVoice(replyText, settings, { cache: false });
      setAnswering(false);
    };

    const ai = settings.ai;
    if (isAiReady(ai) || isServerAiReady(ai)) {
      /* AI dispečer: odpověď generuje AI podle volného promptu
         a celé historie hovoru (1.16.0: serverová cesta, jinak
         přímá cesta podle poskytovatele). Odpověď se před zobrazením
         zvaliduje (validateFreeCallReply); při jakékoli chybě (síť,
         timeout, limit 429, neplatný klíč) i při neplatné odpovědi
         TIŠE spadneme na bezpečnou neutrální větu — dítě nic
         nepozná, žádná chybová hláška. Celý payload se rediguje
         (1.15.4, P0): system prompt i historie; jméno, telefon
         a e-mail vždy, adresa jen když je AI zapnuté (aiPrivacy). */
      const systemPrompt = buildFreeCallSystemPrompt(persona, aiPrivacy);
      const history = [...historyRef.current];
      askAiSmart(ai, systemPrompt, history, aiPrivacy)
        .then((replyText) => {
          const check = validateFreeCallReply(replyText);
          deliver(check.ok ? replyText : FREE_CALL_FALLBACK_REPLY);
        })
        .catch(() => {
          deliver(FREE_CALL_FALLBACK_REPLY);
        });
      return;
    }

    /* Bez AI by se sem nemělo dát dostat (vstup je jen s AI a klíčem);
       kdyby se to přesto stalo, hovor pokračuje bezpečnou větou. */
    window.setTimeout(() => deliver(FREE_CALL_FALLBACK_REPLY), 600);
  };

  return (
    <div className="card">
      <div className="quit-row">
        <button className="quit" onClick={endCall}>
          ✕ Ukončit hovor
        </button>
      </div>
      <VoiceToggle enabled={settings.tts} onToggle={toggleVoice} />
      <div className="call-head">
        <img className="avatar-img" src={`/${AVATARS[persona.avatar].file}`} alt={`${persona.name}, ${persona.title}`} width="52" height="52" />
        <div>
          <div className="name">
            {persona.name} — {persona.title}
          </div>
          <div className="state">● Volný hovor s AI dispečerem — {FREE_CALL_TRAINING_NOTE}</div>
          <div className="call-child">
            <img src={`/${AVATARS[profile.avatar].file}`} alt={AVATARS[profile.avatar].label} width="36" height="36" />
            <span>
              Hraje: <b>{profile.name}</b>
            </span>
          </div>
        </div>
      </div>
      <p className="hint-text">
        Volný AI hovor — hlavní režim tréninku. Povídej si s dispečerem volně, bez scénáře — dispečer se ptá podle toho, co řekneš. Není to scénářový trénink a nehodnotí se hvězdičkami.
      </p>

      {!ended ? (
        <>
          <div className="log" ref={logRef} aria-live="polite" aria-label="Volný hovor s AI dispečerem">
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.cls}`}>
                <div className="who">{m.who}</div>
                {m.text}
                {m.cls === "disp" && (
                  <button className="read-btn" onClick={() => speakWithVoice(m.text, settings, { cache: false })}>
                    <IconSound size={18} /> Přečíst
                  </button>
                )}
              </div>
            ))}
            {answering && (
              <div className="bubble disp typing">
                <div className="who">{persona.name}</div>
                {persona.name} píše…
              </div>
            )}
          </div>
          {!voiceBusy && (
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
                disabled={answering}
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn blue"
                style={{ width: "auto", minHeight: 56, marginTop: 0, padding: "8px 16px" }}
                onClick={() => send(input)}
                disabled={answering || input.trim().length === 0}
              >
                Odeslat
              </button>
            </div>
          )}
          {voiceEnabled && (
            <VoiceAnswer onConfirm={(transcript) => send(transcript)} onBusyChange={setVoiceBusy} audience={profile.audience} language={settings.language} />
          )}
          <p className="hint-text" style={{ marginTop: 12 }}>
            {FREE_CALL_TRAINING_NOTE} Když se něco stane doopravdy, volej 112.
          </p>
        </>
      ) : (
        <>
          <h2>Konec hovoru</h2>
          <p className="notice">{FREE_CALL_TRAINING_NOTE}</p>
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
        </>
      )}
    </div>
  );
}
