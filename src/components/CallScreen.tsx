import { useEffect, useRef, useState } from "react";
import { buildSystemPrompt, isAiReady } from "../lib/ai";
import type { ChatMessage } from "../lib/ai";
import { askAiSmart, isServerAiReady } from "../lib/serverAi";
import { validateAiReply } from "../lib/aiSafety";
import { personaForScenario } from "../lib/personas";
import { redactForAI } from "../lib/privacyGuard";
import { fillAddress } from "../lib/storage";
import { matchSpokenToOption, sttSupported } from "../lib/stt";
import { shouldAutoSpeak, speak } from "../lib/tts";
import { AVATARS } from "../types";
import CrisisCardContent from "./CrisisCardContent";
import { PictogramIcon, pictogramForOption } from "./Pictograms";
import { IconSound } from "./MenuIcons";
import RescueCard, { RESCUE_REPLY, RESCUE_SENTENCE } from "./RescueCard";
import VoiceAnswer from "./VoiceAnswer";
import type { ChildProfile, Scenario, Settings, StepResult } from "../types";

interface Message {
  who: string;
  text: string;
  cls: "disp" | "me";
}

interface Props {
  scenario: Scenario;
  settings: Settings;
  /** Aktivní dětský profil (1.5.0) — avatar a jméno v hovoru. */
  profile: ChildProfile;
  /** Dokončení hovoru — druhý parametr říká, zda dítě použilo záchrannou brzdu (odznak „Klidná hlava", 1.8.0). */
  onFinish: (results: StepResult[], usedRescue: boolean) => void;
  /** Ukončení testu bez uložení pokroku a bez hodnocení. */
  onQuit: () => void;
}

export default function CallScreen({ scenario, settings, profile, onFinish, onQuit }: Props) {
  /** Cvičná osobnost dispečera podle čísla linky scénáře (1.9.0). */
  const persona = personaForScenario(scenario);
  const [messages, setMessages] = useState<Message[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [results, setResults] = useState<StepResult[]>([]);
  const [answering, setAnswering] = useState(false);
  const [done, setDone] = useState(false);
  /** Záchranná brzda: klidná karta místo odpovědí (hovor se nepřeruší). */
  const [showRescue, setShowRescue] = useState(false);
  /** Zda dítě v tomto hovoru použilo záchrannou brzdu (odznak „Klidná hlava", 1.8.0). */
  const rescueUsedRef = useRef(false);
  /** Tahák otevřený v hovoru (hovor se nepřeruší, vrátí se na stejný krok). */
  const [showCard, setShowCard] = useState(false);
  /** Hlasové odpovídání zaneprázdněné (poslech/potvrzení) — klikací odpovědi se skryjí. */
  const [voiceBusy, setVoiceBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  const step = scenario.steps[stepIndex];
  const askedRef = useRef(-1);
  /** Historie pro AI: jen ZREDIGOVANÉ texty dispečera a odpovědi dítěte
      v tomto hovoru (privacyGuard.redactForAI). Jméno, telefon a e-mail
      se redigují VŽDY. Adresa smí do AI jen když je AI zapnuté
      (rozhodnutí Jiřího 10. 12. 2026, 1.15.4) — pak se použije
      `aiPrivacy` s allowAddress. Zobrazení (messages) dál používá
      plný text. */
  const historyRef = useRef<ChatMessage[]>([]);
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

  useEffect(() => {
    if (!step || askedRef.current === stepIndex) return;
    askedRef.current = stepIndex;
    /* První krok: dispečer se představí svou osobností — jméno
       a uvítací hláška (1.9.0). Uvítání nahrazuje pozdrav první otázky
       scénáře, jinak by se pozdrav opakoval dvakrát. Odpovědi prvního
       kroku odpovídají na „co se stalo?", takže sedí i na uvítání. */
    const q =
      stepIndex === 0
        ? `${persona.intro} ${persona.greeting}`
        : fillAddress(step.question, settings);
    setMessages((m) => [...m, { who: persona.name, text: q, cls: "disp" }]);
    historyRef.current.push({ role: "model", text: redactForAI(q, aiPrivacy) });
    speak(q, shouldAutoSpeak(settings.tts, settings.calmMode));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex]);

  /* Chat nemá vnitřní scroll — stránka sama roste, jen posuneme
     poslední bublinu do záběru, aby byly odpovědi hned pod ní. */
  useEffect(() => {
    logRef.current?.lastElementChild?.scrollIntoView({ behavior: settings.calmMode ? "auto" : "smooth", block: "nearest" });
  }, [messages, answering]);

  const postReplyAndAdvance = (replyText: string, nextResults: StepResult[]) => {
    if (!aliveRef.current) return;
    setMessages((m) => [...m, { who: persona.name, text: replyText, cls: "disp" }]);
    speak(replyText, shouldAutoSpeak(settings.tts, settings.calmMode));
    window.setTimeout(() => {
      if (!aliveRef.current) return;
      setAnswering(false);
      if (stepIndex + 1 >= scenario.steps.length) {
        const closing = fillAddress(scenario.closing, settings);
        setMessages((m) => [...m, { who: persona.name, text: closing, cls: "disp" }]);
        speak(closing, shouldAutoSpeak(settings.tts, settings.calmMode));
        if (scenario.safetyAfter) {
          const after = `Po hovoru: ${scenario.safetyAfter}`;
          setMessages((m) => [...m, { who: persona.name, text: after, cls: "disp" }]);
        }
        setDone(true);
        setResults(nextResults);
      } else {
        setStepIndex((i) => i + 1);
      }
    }, 900);
  };

  const answer = (optionIndex: number) => {
    if (!step || answering) return;
    const option = step.options[optionIndex];
    const optionText = fillAddress(option.text, settings);
    const seq = ++callSeqRef.current;
    setAnswering(true);
    setShowRescue(false);
    setMessages((m) => [...m, { who: "Ty", text: optionText, cls: "me" }]);
    historyRef.current.push({ role: "user", text: redactForAI(optionText, aiPrivacy) });
    const nextResults = [...results, { ok: option.ok, tip: option.tip, skill: step.skill }];
    setResults(nextResults);

    const ai = settings.ai;
    if (isAiReady(ai) || isServerAiReady(ai)) {
      /* AI dispečer: odpověď generuje AI (1.16.0: serverová cesta,
         jinak přímá cesta podle poskytovatele — Gemini/Groq/
         OpenRouter). AI smí jen přeformulovat schválenou
         předpřipravenou odpověď (approvedReply v system promptu)
         a její odpověď se před zobrazením zvaliduje. Při jakékoli chybě
         (síť, timeout, limit 429, neplatný klíč) i při neplatné odpovědi
         AI TIŠE spadneme na předpřipravený text — dítě nic nepozná,
         žádná chybová hláška. Celý payload se rediguje (1.15.4, P0):
         system prompt i historie; jméno, telefon a e-mail vždy,
         adresa jen když je AI zapnuté (aiPrivacy). */
      const systemPrompt = buildSystemPrompt(
        scenario.title,
        scenario.description,
        scenario.numberName,
        scenario.number,
        persona,
        fillAddress(option.reply, settings),
        aiPrivacy,
      );
      const history = [...historyRef.current];
      askAiSmart(ai, systemPrompt, history, aiPrivacy)
        .then((replyText) => {
          if (seq !== callSeqRef.current || !aliveRef.current) return;
          const check = validateAiReply(replyText, option.reply);
          const safeReply = check.ok ? replyText : fillAddress(option.reply, settings);
          historyRef.current.push({ role: "model", text: redactForAI(safeReply, aiPrivacy) });
          postReplyAndAdvance(safeReply, nextResults);
        })
        .catch(() => {
          if (seq !== callSeqRef.current || !aliveRef.current) return;
          const fallback = fillAddress(option.reply, settings);
          historyRef.current.push({ role: "model", text: redactForAI(fallback, aiPrivacy) });
          postReplyAndAdvance(fallback, nextResults);
        });
      return;
    }

    /* Předpřipravený dispečer (AI vypnuté nebo bez klíče). */
    window.setTimeout(() => {
      if (seq !== callSeqRef.current || !aliveRef.current) return;
      const reply = fillAddress(option.reply, settings);
      historyRef.current.push({ role: "model", text: redactForAI(reply, aiPrivacy) });
      postReplyAndAdvance(reply, nextResults);
    }, 600);
  };

  /** Záchranná brzda: dítě odešle větu „Nevím, co se stalo…", dispečer ho
      klidně uklidní. Nepočítá se jako chyba, neubírá hvězdičku, krok se
      neposouvá — dítě pak odpoví samo. */
  const sayRescueSentence = () => {
    if (answering) return;
    rescueUsedRef.current = true;
    setAnswering(true);
    setMessages((m) => [...m, { who: "Ty", text: RESCUE_SENTENCE, cls: "me" }]);
    window.setTimeout(() => {
      if (!aliveRef.current) return;
      setMessages((m) => [...m, { who: persona.name, text: RESCUE_REPLY, cls: "disp" }]);
      speak(RESCUE_REPLY, shouldAutoSpeak(settings.tts, settings.calmMode));
      setAnswering(false);
      setShowRescue(false);
    }, 600);
  };

  /** Potvrzený přepis z hlasového vstupu (1.5.0): porovná se s texty
      odpovědí daného kroku. Když se neshoduje s žádnou, dispečer klidně
      požádá o zopakování — není to chyba, neubírá hvězdičku. */
  const handleVoiceConfirm = (transcript: string) => {
    if (!step || answering) return;
    const index = matchSpokenToOption(
      transcript,
      step.options.map((o) => fillAddress(o.text, settings)),
    );
    if (index !== null) {
      answer(index);
      return;
    }
    setMessages((m) => [
      ...m,
      {
        who: persona.name,
        text: persona.notUnderstood,
        cls: "disp",
      },
    ]);
  };

  return (
    <div className="card">
      <div className="quit-row">
        <button className="quit" onClick={onQuit}>
          ✕ Ukončit test
        </button>
      </div>
      <div className="call-head">
        <img className="avatar-img" src={`/${AVATARS[persona.avatar].file}`} alt={`${persona.name}, ${persona.title}`} width="52" height="52" />
        <div>
          <div className="name">
            {persona.name} — {persona.title} ({scenario.number})
          </div>
          <div className="state">● Tréninkový hovor — nic se doopravdy nevolá</div>
          <div className="call-child">
            <img src={`/${AVATARS[profile.avatar].file}`} alt={AVATARS[profile.avatar].label} width="36" height="36" />
            <span>
              Hraje: <b>{profile.name}</b>
            </span>
          </div>
        </div>
      </div>

      {showCard ? (
        <div>
          <h2>Můj tahák — co říct dispečerovi</h2>
          <CrisisCardContent settings={settings} />
          <button className="btn" onClick={() => setShowCard(false)}>
            Zpátky k hovoru
          </button>
        </div>
      ) : (
        <>
          <div className="log" ref={logRef} aria-live="polite" aria-label="Hovor s dispečerem">
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.cls}`}>
                <div className="who">{m.who}</div>
                {m.text}
                {m.cls === "disp" && settings.calmMode && settings.tts && (
                  <button className="read-btn" onClick={() => speak(m.text, true)}>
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
          <p className="hint-text" style={{ marginBottom: 12 }}>
            Nezavěšuj první — čekej, až dispečer řekne, že můžeš.
          </p>
          {!done && step && !answering && !showRescue && (
            <>
              {!voiceBusy && (
                <div className="answers">
                  {step.options.map((o, i) => {
                    const text = fillAddress(o.text, settings);
                    const pictogram = settings.pictograms !== false ? pictogramForOption(o, text) : null;
                    return (
                      <button key={i} className="opt" onClick={() => answer(i)}>
                        <span className="opt-key" aria-hidden="true">{String.fromCharCode(65 + i)}</span>
                        {pictogram && <PictogramIcon kind={pictogram} />}
                        {text}
                      </button>
                    );
                  })}
                </div>
              )}
              {voiceEnabled && (
                <VoiceAnswer onConfirm={handleVoiceConfirm} onBusyChange={setVoiceBusy} audience={profile.audience} />
              )}
              {!voiceBusy && (
                <div className="call-tools">
                  {settings.rescueButton !== false && (
                    <button className="btn ghost small" onClick={() => setShowRescue(true)}>
                      Nevím, co říct
                    </button>
                  )}
                  <button className="btn ghost small" onClick={() => setShowCard(true)}>
                    Můj tahák
                  </button>
                </div>
              )}
            </>
          )}
          {!done && showRescue && !answering && (
            <RescueCard onSaySentence={sayRescueSentence} onBack={() => setShowRescue(false)} />
          )}
          {done && (
            <button className="btn" onClick={() => onFinish(results, rescueUsedRef.current)}>
              Ukončit hovor a zobrazit hodnocení
            </button>
          )}
        </>
      )}
    </div>
  );
}
