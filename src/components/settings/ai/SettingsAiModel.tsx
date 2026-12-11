import { AI_PROVIDER_LABELS } from "../../../lib/ai";
import type { AiForm } from "./aiForm";

interface Props {
  form: AiForm;
  onBack: () => void;
}

/**
 * Podstránka AI dispečera — Model (1.18.6). Právě jedno téma:
 * který model daného poskytovatele odpovídá. Klíč je na podstránce
 * „Poskytovatel a klíč".
 */
export default function SettingsAiModel({ form, onBack }: Props) {
  const { setModels, setTestResult, activeProvider, activeModel, activeInfo, save } = form;
  if (activeProvider === "off" || !activeInfo) {
    return (
      <div className="card">
        <h2>Model</h2>
        <p className="sub">
          Model se vybírá pro konkrétního poskytovatele — nejdřív vyberte
          poskytovatele na podstránce „Poskytovatel a klíč".
        </p>
        <button className="btn ghost" onClick={onBack}>
          ← Zpět na AI dispečera
        </button>
      </div>
    );
  }
  return (
    <div className="card">
      <h2>Model</h2>
      <p className="sub">
        Model pro poskytovatele {AI_PROVIDER_LABELS[activeProvider]}.
      </p>
      <label htmlFor="set-aimodel">Model {AI_PROVIDER_LABELS[activeProvider]}</label>
      <input
        type="text"
        id="set-aimodel"
        value={activeModel}
        onChange={(e) => {
          setModels((m) => ({ ...m, [activeProvider]: e.target.value }));
          setTestResult(null);
        }}
        placeholder={activeInfo.defaultModel || "např. openai/gpt-oss-20b"}
        autoComplete="off"
      />
      <p className="hint-text">
        Model jde přepsat — katalogy poskytovatelů se mění. Když model
        neexistuje, aplikace to pozná testem připojení.{" "}
        {activeProvider === "ovh" && "U OVHcloud klíč není potřeba vůbec — hovor jede anonymně."}
      </p>
      <button className="btn" onClick={save}>
        Uložit
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na AI dispečera
      </button>
    </div>
  );
}
