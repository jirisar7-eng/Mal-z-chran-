import { assetUrl } from "../lib/assetUrl";
import { useEffect, useRef, useState } from "react";
import { buildSystemPrompt, isAiReady, modelForProvider } from "../lib/ai";
import { appendCallLog, finishCallLog, startCallLog } from "../lib/callLog";
import type { ChatMessage } from "../lib/ai";
import { askAiSmart, isServerAiReady } from "../lib/serverAi";
import { validateAiReply } from "../lib/aiSafety";
import { personaForNumber } from "../lib/personas";
import { optionOrder } from "../lib/optionOrder";
import { redactForAI } from "../lib/privacyGuard";
import { fillAddress } from "../lib/storage";
import { matchSpokenToOption, sttSupported } from "../lib/stt";
import { shouldAutoSpeak } from "../lib/tts";
import { closingBubbleText } from "../lib/closingReply";
import { speakWithVoice, stopVoice } from "../lib/voice";
import { AVATARS } from "../types";
import CrisisCardContent from "./CrisisCardContent";
import { PictogramIcon, pictogramForOption } from "./Pictograms";
import { IconSound } from "./MenuIcons";
import RescueCard, { RESCUE_REPLY, RESCUE_SENTENCE } from "./RescueCard";
import FearCard, { FEAR_REPLY, FEAR_SENTENCE } from "./FearCard";
import VoiceToggle from "./VoiceToggle";
import VoiceAnswer from "./VoiceAnswer";
import type { ChildProfile, Scenario, Settings, StepResult } from "../types";

interface Props {
  scenario: Scenario;
  /** Číslo, které dítě vytočilo na číselníku (112 funguje vždy). */
  dialedNumber?: string;
  settings: Settings;
  /** Aktivní dětský profil (1.5.0) — avatar a jméno v hovoru. */
  profile: ChildProfile;
  /** Dokončení hovoru — druhý parametr říká, zda dítě použilo záchrannou brzdu (odznak „Klidná hlava", 1.8.0). */
  onFinish: (results: StepResult[], usedRescue: boolean) => void;
  /** Ukončení testu bez uložení pokroku a bez hodnocení. */
  onQuit: () => void;
  /**
   * Změna nastavení z hovoru (1.18.2) — přepínač hlasu dispečera.
   * Uloží se hned a platí dál, bez odchodu z hovoru.
   */
  onSettingsChange: (settings: Settings) => void;
}

/**
 * Tréninkový hovor (1.18.2, mockup 2 schváleného návrhu): na
 * obrazovce je JEN aktuální otázka jako velký centrovaný nadpis
 * a jedna bublina dispečera s jeho poslední větou — žádná rostoucí
 * historie chatu. Proužek ukazuje vytočení + otázky dialogu
 * („Krok X z 8 · nikam nespěcháme" — od 1.18.6 má každý scénář
 * 7 kroků), nahoře je odznak TRÉNINK
 * a přepínač hlasu dispečera. Brzdy „Nevím, co říct" a „Bojím se"
 * jsou klidné karty uvnitř hovoru, ne vyskakovací okna.
 * Krok, který čeká na odborné schválení, nese odznak
 * Štítek revize se dítěti od 1.18.8 nezobrazuje (jen rodičům).
 */
export default function CallScreen({ scenario, dialedNumber, settings, profile, onFinish, onQuit, onSettingsChange }: Props) {
  /* Dispečer se hlásí podle čísla, které dítě vytočilo (1.18.9,
     P1 z auditu): vytočená 112 se hlásí jako 112, ne jako linka
     scénáře. Bez vytočeného čísla platí číslo scénáře. */
  const lineNumber = dialedNumber || scenario.number;
  const lineName =
    lineNumber === "112" ? "tísňová linka" : scenario.numberName;
  const persona = personaForNumber(lineNumber);
  const [stepIndex, setStepIndex] = useState(0);
  const [results, setResults] = useState<StepResult[]>([]);
  const [answering, setAnswering] = useState(false);
  const [done, setDone] = useState(false);
  /**
   * Poslední věta dispečera v bublině (1.18.2): uvítání, odpověď
   * na volbu dítěte, uklidnění z brzdy, nebo závěr hovoru. Historie
   * chatu se neukazuje — vidět je jen tahle jedna věta a aktuální
   * otázka jako nadpis.
   */
  const [lastDisp, setLastDisp] = useState<string | null>(null);
  /** Aktuální otázka jako velký nadpis (1.18.2, mockup 2). */
  const [currentQuestion, setCurrentQuestion] = useState("");
  /** Záchranná brzda: klidná karta místo odpovědí (hovor se nepřeruší). */
  const [showRescue, setShowRescue] = useState(false);
  /** Brzda „Bojím se" (1.18.2): klidná karta, stejný vzor jako „Nevím, co říct". */
  const [showFear, setShowFear] = useState(false);
  /** Zda dítě v tomto hovoru použilo záchrannou brzdu (odznak „Klidná hlava", 1.8.0). */
  const rescueUsedRef = useRef(false);
  /** Tahák otevřený v hovoru (hovor se nepřeruší, vrátí se na stejný krok). */
  const [showCard, setShowCard] = useState(false);
  /** Hlasové odpovídání zaneprázdněné (poslech/potvrzení) — klikací odpovědi se skryjí. */
  const [voiceBusy, setVoiceBusy] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const step = scenario.steps[stepIndex];
  const askedRef = useRef(-1);
  /** Historie pro AI: jen ZREDIGOVANÉ texty dispečera a odpovědi dítěte
      v tomto hovoru (privacyGuard.redactForAI). Jméno, telefon a e-mail
      se redigují VŽDY. Adresa smí do AI jen když je AI zapnuté
      (rozhodnutí Jiřího 10. 12. 2026, 1.15.4) — pak se použije
      `aiPrivacy` s allowAddress. Zobrazení dál používá plný text. */
  const historyRef = useRef<ChatMessage[]>([]);
  /** Redakce pro AI cestu: adresa smí k AI jen když je AI
      prokazatelně zapnuté (přímá cesta s klíčem, nebo serverová
      cesta s účtem a souhlasem); jinak se rediguje jako dřív. */
  const aiPrivacy = isAiReady(settings.ai) || isServerAiReady(settings.ai)
    ? { ...settings, allowAddress: true }
    : settings;
  /** Pořadové číslo odpovědi — zastaralé asynchronní AI odpovědi se zahodí. */
  const callSeqRef = useRef(0);
  /** Záznam hovoru jen v zařízení pro rodiče (1.18.22). */
  const logIdRef = useRef<string | null>(null);
  const aliveRef = useRef(true);

  /** Hlasový vstup je k dispozici jen když ho rodič zapnul a prohlížeč ho umí. */
  const voiceEnabled = settings.sttEnabled === true && sttSupported();

  /** Proužek kroků (1.18.2, od 1.18.6 sedm otázek): vytočení + otázky dialogu. U vestavěných
      scénářů 8 dílků (1 + 7 otázek), u vlastních podle počtu kroků. */
  const totalSteps = scenario.steps.length + 1;
  const currentStep = done ? totalSteps : Math.min(stepIndex + 2, totalSteps);

  /** Přepínač hlasu dispečera (1.18.2): mění nastavení a platí dál.
      Při vypnutí se hned zastaví i právě mluvená věta. */
  const toggleVoice = () => {
    const next = !settings.tts;
    if (!next) stopVoice();
    onSettingsChange({ ...settings, tts: next });
  };

  useEffect(() => {
    aliveRef.current = true;
    if (!logIdRef.current) {
      const ai = settings.ai;
      const server = isServerAiReady(ai);
      const direct = isAiReady(ai);
      logIdRef.current = startCallLog({
        kind: "scenario",
        scenarioId: scenario.id,
        scenarioTitle: scenario.title,
        line: lineNumber,
        personaName: persona.name,
        profileId: profile.id,
        profileName: profile.name,
        provider: server ? (ai.serverProvider ?? "groq") : direct ? ai.provider : undefined,
        model: direct && !server ? modelForProvider(ai) : undefined,
        route: server ? "server" : direct ? "direct" : "prepared",
      });
    }
    return () => {
      aliveRef.current = false;
      if (logIdRef.current) finishCallLog(logIdRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!step || askedRef.current === stepIndex) return;
    askedRef.current = stepIndex;
    /* Bublina a nadpis ukazují každá právě jednu věc (2. průchod
       auditu 1.18.6, bod 2f): nadpis je aktuální otázka — jediná
       formulace otázky na obrazovce. Bublina je poslední věta
       dispečera, která otázkou není: v kroku 0 jen představení
       („Tady Hasič Tom…"), u dalších kroků odpověď na předchozí
       volbu dítěte — ta v bublině zůstane i po posunu na další
       otázku. Dřív bublina ukazovala otázku taky (u kroků 1+
       doslova tutéž větu co nadpis, v kroku 0 uvítací otázku
       „co se stalo?" vedle otázky v nadpisu).
       Přečte se představení + otázka (krok 0), jinak otázka.
       Odpovědi prvního kroku odpovídají na „co se stalo?",
       takže sedí i na představení. */
    const rawQuestion =
      stepIndex === 0 && /^Dobrý den, tísňová linka/.test(step.question)
        ? `Dobrý den, tísňová linka ${lineNumber}${lineNumber === "112" ? "" : `, ${lineName}`}. Co se stalo?`
        : step.question;
    const question = fillAddress(rawQuestion, settings);
    if (logIdRef.current) {
      appendCallLog(
        logIdRef.current,
        "dispatcher",
        stepIndex === 0 ? `${persona.intro} ${question}` : question,
        "prepared",
      );
    }
    setCurrentQuestion(question);
    const spoken = stepIndex === 0 ? `${persona.intro} ${question}` : question;
    if (stepIndex === 0) setLastDisp(persona.intro);
    historyRef.current.push({ role: "model", text: redactForAI(spoken, aiPrivacy) });
    shouldAutoSpeak(settings.tts, settings.calmMode) && speakWithVoice(spoken, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex]);

  /* Posuneme poslední část hovoru do záběru, aby byly odpovědi hned
     vidět — ale ne při startu hovoru (1.18.18, P1 VIEW-036/108):
     hovor začíná nahoře, aby bylo vidět „Ukončit trénink", a scroll
     na začátek při změně obrazovky řeší App. Horní řádek je navíc
     sticky (styles.css). */
  useEffect(() => {
    /* Při startu hovoru (krok 0, před první odpovědí) se nescrolluje
       vůbec — efekty nastavení otázky/reakce by jinak hned po startu
       posunuly odpovědi do záběru a Ukončit trénink zmizí nahoru
       (retest 1.18.18 VIEW-036/108). */
    if (stepIndex === 0 && !answering && !done) return;
    contentRef.current?.lastElementChild?.scrollIntoView({ behavior: settings.calmMode ? "auto" : "smooth", block: "nearest" });
  }, [lastDisp, currentQuestion, answering]);

  const postReplyAndAdvance = (
    replyText: string,
    nextResults: StepResult[],
    source: "ai" | "fallback" | "prepared" = "prepared",
  ) => {
    if (!aliveRef.current) return;
    if (logIdRef.current) appendCallLog(logIdRef.current, "dispatcher", replyText, source);
    setLastDisp(replyText);
    shouldAutoSpeak(settings.tts, settings.calmMode) && speakWithVoice(replyText, settings);
    window.setTimeout(() => {
      if (!aliveRef.current) return;
      setAnswering(false);
      if (stepIndex + 1 >= scenario.steps.length) {
        const closing = fillAddress(scenario.closing, settings);
        /* Reakce na poslední odpověď se zobrazí před závěrem
           (1.18.18, P2 z auditu 1.18.17): dřív ji závěr přepsal
           dřív, než ji dítě stihlo vidět — bublina ukázala jen
           „píše…" a rovnou závěr. */
        if (logIdRef.current) appendCallLog(logIdRef.current, "dispatcher", closing, "prepared");
        setLastDisp(closingBubbleText(replyText, closing, scenario.safetyAfter));
        shouldAutoSpeak(settings.tts, settings.calmMode) && speakWithVoice(closing, settings);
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
    setShowFear(false);
    if (logIdRef.current) appendCallLog(logIdRef.current, "child", optionText);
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
        lineName,
        lineNumber,
        persona,
        fillAddress(option.reply, settings),
        aiPrivacy,
      );
      const history = [...historyRef.current];
      askAiSmart(ai, systemPrompt, history, aiPrivacy, {
        personaId: persona.id,
        line: lineNumber,
        language: settings.language,
      })
        .then((replyText) => {
          if (seq !== callSeqRef.current || !aliveRef.current) return;
          const check = validateAiReply(replyText, option.reply);
          const safeReply = check.ok ? replyText : fillAddress(option.reply, settings);
          historyRef.current.push({ role: "model", text: redactForAI(safeReply, aiPrivacy) });
          postReplyAndAdvance(safeReply, nextResults, check.ok ? "ai" : "fallback");
        })
        .catch(() => {
          if (seq !== callSeqRef.current || !aliveRef.current) return;
          const fallback = fillAddress(option.reply, settings);
          historyRef.current.push({ role: "model", text: redactForAI(fallback, aiPrivacy) });
          postReplyAndAdvance(fallback, nextResults, "fallback");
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
    if (logIdRef.current) appendCallLog(logIdRef.current, "child", RESCUE_SENTENCE);
    historyRef.current.push({ role: "user", text: redactForAI(RESCUE_SENTENCE, aiPrivacy) });
    window.setTimeout(() => {
      if (!aliveRef.current) return;
      if (logIdRef.current) appendCallLog(logIdRef.current, "dispatcher", RESCUE_REPLY, "rescue");
      setLastDisp(RESCUE_REPLY);
      shouldAutoSpeak(settings.tts, settings.calmMode) && speakWithVoice(RESCUE_REPLY, settings);
      setAnswering(false);
      setShowRescue(false);
    }, 600);
  };

  /**
   * Brzda „Bojím se" (1.18.2): stejný vzor jako „Nevím, co říct" —
   * dítě odešle větu dispečerovi, dispečer ho klidně uklidní.
   * Nepočítá se jako chyba, neubírá hvězdičku, krok se neposouvá.
   * I tahle brzda je záchranná brzda — počítá se do odznaku
   * „Klidná hlava" stejně jako „Nevím, co říct".
   */
  const sayFearSentence = () => {
    if (answering) return;
    rescueUsedRef.current = true;
    setAnswering(true);
    if (logIdRef.current) appendCallLog(logIdRef.current, "child", FEAR_SENTENCE);
    historyRef.current.push({ role: "user", text: redactForAI(FEAR_SENTENCE, aiPrivacy) });
    window.setTimeout(() => {
      if (!aliveRef.current) return;
      if (logIdRef.current) appendCallLog(logIdRef.current, "dispatcher", FEAR_REPLY, "rescue");
      setLastDisp(FEAR_REPLY);
      shouldAutoSpeak(settings.tts, settings.calmMode) && speakWithVoice(FEAR_REPLY, settings);
      setAnswering(false);
      setShowFear(false);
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
    setLastDisp(persona.notUnderstood);
  };

  /**
   * Ruční přečtení (1.18.2): čte se to, na co dítě právě odpovídá —
   * aktuální otázka; po skončení hovoru závěrečná věta dispečera.
   * Funguje i při vypnutém hlasu a v klidném režimu.
   */
  const readText = done ? lastDisp : currentQuestion;

  return (
    <div className="card">
      {/* UX 1.18.23: jedna otázka byla 1,54–1,65 obrazovky a třetí
          odpověď pod ohybem. Horní řádky se slučují (odznak jako na
          číselníku, hlas vedle jména dispečera, jméno jen jednou),
          prvky se nezmenšují — odpovědi jsou vidět bez scrollu. */}
      <div className="call-top" style={{ marginBottom: 8 }}>
        <span className="train-badge" style={{ fontSize: 17, padding: "8px 14px" }}>
          Jen trénink
        </span>
        <button className="quit" onClick={onQuit} style={{ minHeight: 56, whiteSpace: "nowrap" }}>
          ✕ Ukončit trénink
        </button>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <img className="avatar-img" src={assetUrl(AVATARS[persona.avatar].file)} alt={`${persona.name}, ${persona.title}`} width="52" height="52" style={{ borderRadius: "50%", flexShrink: 0 }} />
        <div className="name" style={{ fontWeight: 800, fontSize: 19 }}>
          {persona.name} · {lineNumber}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <VoiceToggle enabled={settings.tts} onToggle={toggleVoice} compact />
        </div>
      </div>
      <div className="call-progress" aria-label={`Krok ${currentStep} z ${totalSteps}`} style={{ marginBottom: 4 }}>
        {Array.from({ length: totalSteps }, (_, i) => (
          <i key={i} className={i < currentStep ? "on" : ""} />
        ))}
      </div>
      <p className="call-progress-label" style={{ marginBottom: 8 }}>
        Krok {currentStep} z {totalSteps} · nikam nespěcháme
      </p>

      {showCard ? (
        <div>
          <h2>Můj tahák — co říct dispečerovi</h2>
          <CrisisCardContent settings={settings} />
          <button className="btn" onClick={() => setShowCard(false)}>
            Zpátky k hovoru
          </button>
        </div>
      ) : (
        <div ref={contentRef}>
          <div className="bubble disp" aria-live="polite" aria-label="Dispečer říká" style={{ marginBottom: 8 }}>
            {answering ? (
              <span className="typing">{persona.name} píše…</span>
            ) : (
              <span style={{ whiteSpace: "pre-line" }}>{lastDisp}</span>
            )}
            {lastDisp && !answering && readText && (
              <button className="read-btn" onClick={() => speakWithVoice(readText, settings)}>
                <IconSound size={18} /> Přečíst
              </button>
            )}
          </div>
          {!done && (
            <p className="q-title" style={{ marginBottom: 8 }}>{currentQuestion}</p>
          )}
          {!done && step && !answering && !showRescue && !showFear && (
            <>
              {!voiceBusy && (
                <div className="answers">
                  {optionOrder(scenario.id, stepIndex, step.options.length).map((origIndex, i) => {
                    const o = step.options[origIndex];
                    const text = fillAddress(o.text, settings);
                    const pictogram = settings.pictograms !== false ? pictogramForOption(o, text) : null;
                    return (
                      <span key={i} className="opt-row">
                        <button className="opt" onClick={() => answer(origIndex)}>
                          <span className="opt-key" aria-hidden="true">{String.fromCharCode(65 + i)}</span>
                          {pictogram && <PictogramIcon kind={pictogram} />}
                          {text}
                        </button>
                        <button
                          type="button"
                          className="opt-speaker"
                          aria-label={`Přečíst odpověď: ${text}`}
                          onClick={() => speakWithVoice(text, settings)}
                        >
                          <IconSound size={26} />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
              {voiceEnabled && (
                <VoiceAnswer onConfirm={handleVoiceConfirm} onBusyChange={setVoiceBusy} audience={profile.audience} language={settings.language} />
              )}
              {!voiceBusy && (
                <>
                  {settings.rescueButton !== false && (
                    <div className="brake-row">
                      <button className="brake-btn" onClick={() => setShowRescue(true)}>
                        Nevím, co říct
                      </button>
                      <button className="brake-btn" onClick={() => setShowFear(true)}>
                        Bojím se
                      </button>
                    </div>
                  )}
                  <button className="btn ghost" onClick={() => setShowCard(true)}>
                    Můj tahák
                  </button>
                </>
              )}
            </>
          )}
          {!done && showRescue && !answering && (
            <RescueCard onSaySentence={sayRescueSentence} onBack={() => setShowRescue(false)} />
          )}
          {!done && showFear && !answering && (
            <FearCard onSaySentence={sayFearSentence} onBack={() => setShowFear(false)} />
          )}
          {!done && (
            <>
              <p className="call-note">Odpověz, až budeš připravený — čas neběží. Nezavěšuj první.</p>
            </>
          )}
          {done && (
            <button className="btn" onClick={() => onFinish(results, rescueUsedRef.current)}>
              Ukončit hovor a zobrazit hodnocení
            </button>
          )}
        </div>
      )}
    </div>
  );
}
