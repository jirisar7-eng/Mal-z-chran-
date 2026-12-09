import { useEffect, useRef, useState } from "react";
import { fillAddress } from "../lib/storage";
import { speak } from "../lib/tts";
import type { Scenario, Settings, StepResult } from "../types";

interface Message {
  who: string;
  text: string;
  cls: "disp" | "me";
}

interface Props {
  scenario: Scenario;
  settings: Settings;
  onFinish: (results: StepResult[]) => void;
}

export default function CallScreen({ scenario, settings, onFinish }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [results, setResults] = useState<StepResult[]>([]);
  const [answering, setAnswering] = useState(false);
  const [done, setDone] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  const step = scenario.steps[stepIndex];
  const askedRef = useRef(-1);

  useEffect(() => {
    if (!step || askedRef.current === stepIndex) return;
    askedRef.current = stepIndex;
    const q = fillAddress(step.question, settings);
    setMessages((m) => [...m, { who: "Dispečer 🎧", text: q, cls: "disp" }]);
    speak(q, settings.tts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages]);

  const answer = (optionIndex: number) => {
    if (!step || answering) return;
    const option = step.options[optionIndex];
    const optionText = fillAddress(option.text, settings);
    setAnswering(true);
    setMessages((m) => [...m, { who: "Ty", text: optionText, cls: "me" }]);
    const nextResults = [...results, { ok: option.ok, tip: option.tip }];
    setResults(nextResults);
    window.setTimeout(() => {
      setMessages((m) => [...m, { who: "Dispečer 🎧", text: option.reply, cls: "disp" }]);
      speak(option.reply, settings.tts);
      window.setTimeout(() => {
        setAnswering(false);
        if (stepIndex + 1 >= scenario.steps.length) {
          const closing = fillAddress(scenario.closing, settings);
          setMessages((m) => [...m, { who: "Dispečer 🎧", text: closing, cls: "disp" }]);
          speak(closing, settings.tts);
          setDone(true);
          setResults(nextResults);
        } else {
          setStepIndex((i) => i + 1);
        }
      }, 900);
    }, 600);
  };

  return (
    <div className="card">
      <div className="steps">
        <div className="step">1. Vytoč číslo</div>
        <div className="step on">2. Popiš situaci</div>
        <div className="step">3. Hodnocení</div>
      </div>
      <div className="call-head">
        <div className="avatar">🎧</div>
        <div>
          <div className="name">
            Dispečer — {scenario.numberName} ({scenario.number})
          </div>
          <div className="state">● Tréninkový hovor — nic se doopravdy nevolá</div>
        </div>
      </div>
      <div className="log" ref={logRef}>
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.cls}`}>
            <div className="who">{m.who}</div>
            {m.text}
          </div>
        ))}
      </div>
      {!done && step && !answering && (
        <div>
          {step.options.map((o, i) => (
            <button key={i} className="opt" onClick={() => answer(i)}>
              {fillAddress(o.text, settings)}
            </button>
          ))}
        </div>
      )}
      {done && (
        <button className="btn" onClick={() => onFinish(results)}>
          Ukončit hovor a zobrazit hodnocení
        </button>
      )}
    </div>
  );
}
