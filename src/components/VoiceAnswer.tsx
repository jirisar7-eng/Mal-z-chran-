import { useEffect, useRef, useState } from "react";
import { listenOnce } from "../lib/stt";
import { youSaid } from "../lib/addressing";
import type { AppLanguage, Audience } from "../types";
import { speechLang } from "../lib/i18n";
import { IconMic } from "./MenuIcons";

type VoiceState = "idle" | "listening" | "confirm" | "error";

interface Props {
  /** Volá se po potvrzení přepisu — rodič (CallScreen) přepis vyhodnotí. */
  onConfirm: (transcript: string) => void;
  /** Hlásí, jestli je hlasové odpovídání zaneprázdněné (poslech/potvrzení) — hovor pak skryje klikací odpovědi. */
  onBusyChange: (busy: boolean) => void;
  /** Typ profilu (1.7.0) — oslovení v potvrzení přepisu. */
  audience?: Audience;
  /** Jazyk aplikace (1.18.7) — STT cs-CZ / sk-SK. */
  language?: AppLanguage;
}

/**
 * Hlasové odpovídání v hovoru (1.5.0, STT).
 * Dítě mluví, přepis se ukáže k potvrzení („Řekl/a jsi: … — Je to
 * tak?") a teprve potvrzený přepis se odešle. Mikrofon se zapíná jen
 * na stisknutí tlačítka, nikdy sám od sebe. Žádná nahrávka se neukládá.
 */
export default function VoiceAnswer({ onConfirm, onBusyChange, audience, language }: Props) {
  const [state, setState] = useState<VoiceState>("idle");
  const [transcript, setTranscript] = useState("");
  const [errorText, setErrorText] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  // Při odchodu z hovoru se poslech zastaví.
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const setBusyState = (next: VoiceState) => {
    setState(next);
    onBusyChange(next === "listening" || next === "confirm");
  };

  const startListening = async () => {
    const controller = new AbortController();
    abortRef.current = controller;
    setErrorText("");
    setBusyState("listening");
    try {
      const text = await listenOnce(controller.signal, speechLang(language));
      setTranscript(text);
      setBusyState("confirm");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Nerozuměl jsem.";
      if (message === "Zrušeno.") {
        setBusyState("idle");
        return;
      }
      setErrorText(message);
      setBusyState("error");
    }
  };

  const cancel = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setBusyState("idle");
  };

  if (state === "listening") {
    return (
      <div className="voice-confirm">
        <p><IconMic size={20} /> Poslouchám… Řekni odpověď nahlas.</p>
        <button type="button" className="btn ghost small" onClick={cancel}>
          Zrušit poslech
        </button>
      </div>
    );
  }

  if (state === "confirm") {
    return (
      <div className="voice-confirm">
        <p>
          {youSaid(audience)} <b>„{transcript}"</b>
        </p>
        <p>Je to tak?</p>
        <div className="row">
          <button
            type="button"
            className="btn small"
            style={{ flex: 1 }}
            onClick={() => {
              setBusyState("idle");
              onConfirm(transcript);
            }}
          >
            Ano, to je ono
          </button>
          <button type="button" className="btn ghost small" style={{ flex: 1 }} onClick={startListening}>
            Zkusit znovu
          </button>
        </div>
        <button type="button" className="btn ghost small" onClick={cancel}>
          Zrušit — odpovím kliknutím
        </button>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="voice-confirm">
        <p>{errorText} Můžeš odpovídat klikáním.</p>
        <button type="button" className="btn ghost small" onClick={startListening}>
          Zkusit znovu
        </button>
      </div>
    );
  }

  return (
    <button type="button" className="btn ghost small" onClick={startListening}>
      <IconMic size={20} /> Říct odpověď
    </button>
  );
}
