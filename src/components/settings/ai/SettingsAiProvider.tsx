import { AI_PROVIDER_LABELS } from "../../../lib/ai";
import type { AiProvider } from "../../../lib/ai";
import {
  trainingLabel,
  productionLabel,
} from "../../../lib/aiProviderCatalog";
import AiProviderTable from "../../AiProviderTable";
import {
  CLOUDFLARE_TEST_ADVICE,
  CUSTOM_TEST_ADVICE,
  GEMINI_TEST_ADVICE,
  GROQ_TEST_ADVICE,
  OPENROUTER_TEST_ADVICE,
  PRESET_TEST_ADVICE,
} from "../../../lib/aiConnection";
import type { AiTestResult } from "../../../lib/aiConnection";
import type { AiForm } from "./aiForm";
import { useState } from "react";

const TEST_ADVICE: Record<Exclude<AiProvider, "off">, Record<Exclude<AiTestResult, "ok">, string>> = {
  gemini: GEMINI_TEST_ADVICE,
  groq: GROQ_TEST_ADVICE,
  cloudflare: CLOUDFLARE_TEST_ADVICE,
  openrouter: OPENROUTER_TEST_ADVICE,
  zai: PRESET_TEST_ADVICE,
  sambanova: PRESET_TEST_ADVICE,
  nvidia: PRESET_TEST_ADVICE,
  cohere: PRESET_TEST_ADVICE,
  ovh: PRESET_TEST_ADVICE,
  custom: CUSTOM_TEST_ADVICE,
};

const KEY_PLACEHOLDER: Record<Exclude<AiProvider, "off">, string> = {
  gemini: "Vložte klíč z Google AI Studia",
  groq: "Vložte klíč z console.groq.com/keys (gsk_…)",
  cloudflare: "Vložte API token z Cloudflare dashboardu",
  openrouter: "Vložte klíč z openrouter.ai/keys (sk-or-…)",
  zai: "Vložte klíč ze z.ai",
  sambanova: "Vložte klíč ze SambaNova Cloud",
  nvidia: "Vložte klíč z build.nvidia.com (nvapi-…)",
  cohere: "Vložte trial klíč z Cohere",
  ovh: "Klíč není potřeba — anonymně (volitelně vložte klíč Public Cloud)",
  custom: "Vložte klíč svého poskytovatele (může být prázdný)",
};

const HELP_SECTION: Record<
  Exclude<AiProvider, "off">,
  "gemini-key" | "groq-key" | "cloudflare-key" | "openrouter-key" | "custom-endpoint" | "providers-table"
> = {
  gemini: "gemini-key",
  groq: "groq-key",
  cloudflare: "cloudflare-key",
  openrouter: "openrouter-key",
  zai: "providers-table",
  sambanova: "providers-table",
  nvidia: "providers-table",
  cohere: "providers-table",
  ovh: "providers-table",
  custom: "custom-endpoint",
};

/** Poskytovatelé v pořadí, jak se ukazují v nastavení (1.17.0). */
const DEFAULT_PROVIDERS: Array<Exclude<AiProvider, "off">> = ["groq", "cloudflare"];
const OPTIONAL_PROVIDERS: Array<Exclude<AiProvider, "off">> = [
  "gemini",
  "openrouter",
  "zai",
  "sambanova",
  "nvidia",
  "cohere",
  "ovh",
  "custom",
];

interface Props {
  form: AiForm;
  onBack: () => void;
}

/**
 * Podstránka AI dispečera — Poskytovatel a klíč (přepracováno
 * 1.18.23). Nahoře stav jednou větou, pod ním kompaktní rozbalovací
 * výběr poskytovatele a hned klíč s testem. Fajfku má jen vybraný
 * poskytovatel; uložený klíč u ostatních je popsaný textem, aby se
 * nepletl s aktivní volbou. Detaily, limity a srovnávací tabulka
 * jsou sbalené dole. Potvrzení o trénování se celé ukazuje jen při
 * změně (1.18.23), jinak krátký řádek se stavem.
 */
export default function SettingsAiProvider({ form, onBack }: Props) {
  const {
    ai,
    provider,
    setProvider,
    setKeys,
    cloudflareAccountId,
    setCloudflareAccountId,
    customBaseUrl,
    setCustomBaseUrl,
    toggleTrainingAck,
    ackNeedsFull,
    ackConfirmedAt,
    showKey,
    setShowKey,
    testResult,
    setTestResult,
    testedProvider,
    setTestedProvider,
    testing,
    activeProvider,
    activeKey,
    activeInfo,
    activeNeedsAck,
    activeAcked,
    activeCredentialReady,
    testConnection,
    clearKey,
    save,
    onHelp,
  } = form;
  const [ackExpanded, setAckExpanded] = useState(false);

  // Uložené klíče z nastavení — ne rozepsaný formulář. OVHcloud
  // žádný klíč nepotřebuje, proto se u něj „uložený klíč" tvrdí jen
  // tehdy, když ho rodič opravdu vložil.
  const savedKeys: Record<Exclude<AiProvider, "off">, string> = {
    gemini: ai?.apiKey ?? "",
    groq: ai?.groqApiKey ?? "",
    cloudflare: ai?.cloudflareApiKey ?? "",
    openrouter: ai?.openRouterApiKey ?? "",
    zai: ai?.zaiApiKey ?? "",
    sambanova: ai?.sambanovaApiKey ?? "",
    nvidia: ai?.nvidiaApiKey ?? "",
    cohere: ai?.cohereApiKey ?? "",
    ovh: ai?.ovhApiKey ?? "",
    custom: ai?.customApiKey ?? "",
  };
  const hasSavedKey = (p: Exclude<AiProvider, "off">) =>
    savedKeys[p].trim().length > 0;
  const hasSavedCustomEndpoint =
    (ai?.customBaseUrl ?? "").trim().length > 0 &&
    (ai?.customModel ?? "").trim().length > 0;

  const providerOption = (p: Exclude<AiProvider, "off">) => {
    const suffix =
      p === "custom"
        ? hasSavedCustomEndpoint
          ? " · endpoint uložený"
          : ""
        : hasSavedKey(p)
          ? " · klíč uložený"
          : "";
    return (
      <option key={p} value={p}>
        {provider === p ? "✓ " : ""}
        {AI_PROVIDER_LABELS[p]}
        {suffix}
      </option>
    );
  };

  const providerChanged = activeProvider !== (ai?.provider ?? "groq");
  const keyChanged =
    activeProvider !== "off" &&
    activeKey.trim() !== savedKeys[activeProvider].trim();
  const statusText =
    activeProvider === "off"
      ? "Poskytovatel zatím není vybraný — vyberte ho níže."
      : `Vybraný poskytovatel: ${AI_PROVIDER_LABELS[activeProvider]} · ${
          activeProvider === "ovh" && !activeKey.trim()
            ? "klíč není potřeba"
            : activeProvider === "custom" && !activeKey.trim()
              ? activeCredentialReady
                ? "endpoint je vyplněný, klíč může být prázdný"
                : "doplňte adresu endpointu a model"
              : !activeKey.trim()
                ? "klíč zatím chybí"
                : keyChanged
                  ? "klíč je vyplněný, uloží se tlačítkem Uložit"
                  : "klíč je uložený v zařízení"
        }${providerChanged ? "; změna se uloží tlačítkem Uložit" : ""}.`;

  return (
    <div className="card">
      <h2>Poskytovatel a klíč</h2>
      <p className="hint" style={{ background: "var(--blue-soft)", marginTop: 8 }}>
        {statusText}
      </p>

      <label htmlFor="set-provider">Poskytovatel AI</label>
      <select
        id="set-provider"
        className="select"
        value={provider}
        onChange={(e) => {
          setProvider(e.target.value as AiProvider);
          setTestResult(null);
          setTestedProvider(null);
          setAckExpanded(false);
        }}
      >
        <option value="off">Vyberte poskytovatele</option>
        <optgroup label="Výchozí zdarma (netrénují)">
          {DEFAULT_PROVIDERS.map(providerOption)}
        </optgroup>
        <optgroup label="Volitelné — zapínáte sami">
          {OPTIONAL_PROVIDERS.map(providerOption)}
        </optgroup>
      </select>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Fajfka označuje vybraného poskytovatele. „Klíč uložený“ u
        ostatních znamená jen uložený klíč, ne aktivní volbu.
      </p>

      {activeProvider !== "off" && activeInfo && (
        <>
          {activeNeedsAck && (ackNeedsFull || ackExpanded ? (
            <>
              <div className="row" style={{ marginTop: 12 }}>
                <button
                  className={`toggle${activeAcked && !ackNeedsFull ? " on" : ""}`}
                  role="switch"
                  aria-checked={activeAcked && !ackNeedsFull}
                  aria-label="Rozumím trénování"
                  onClick={() => {
                    toggleTrainingAck(!(activeAcked && !ackNeedsFull));
                    setAckExpanded(false);
                  }}
                />
                <span>
                  Rozumím, že tento poskytovatel může použít texty hovoru
                  ke zlepšování svých modelů (nebo to není ověřené), a
                  zapínám ho vědomě.
                </span>
              </div>
              {ackNeedsFull && (
                <p className="hint bad" style={{ marginTop: 8 }}>
                  Bez tohoto potvrzení se poskytovatel nedá otestovat
                  ani zapnout.
                </p>
              )}
            </>
          ) : (
            <p className="hint-text" style={{ marginTop: 12 }}>
              Trénování na datech: <b>potvrzeno</b>
              {ackConfirmedAt !== null &&
                ` (${new Date(ackConfirmedAt).toLocaleDateString("cs-CZ")})`}
              .{" "}
              <button
                type="button"
                className="btn ghost small"
                style={{ width: "auto", marginTop: 0, padding: "6px 14px" }}
                onClick={() => setAckExpanded(true)}
              >
                Změnit
              </button>
            </p>
          ))}

          {activeProvider === "cloudflare" && (
            <>
              <label htmlFor="set-cloudflare-account">ID účtu Cloudflare</label>
              <input
                type="text"
                id="set-cloudflare-account"
                value={cloudflareAccountId}
                onChange={(e) => {
                  setCloudflareAccountId(e.target.value);
                  setTestResult(null);
                }}
                placeholder="ID účtu z Cloudflare dashboardu"
                autoComplete="off"
              />
              <p className="hint-text">
                Account ID najdete v Cloudflare dashboardu vpravo dole.
                Bez něj Cloudflare nefunguje.
              </p>
            </>
          )}
          {activeProvider === "custom" && (
            <>
              <label htmlFor="set-custom-base">Adresa vlastního endpointu (base URL)</label>
              <input
                type="text"
                id="set-custom-base"
                value={customBaseUrl}
                onChange={(e) => {
                  setCustomBaseUrl(e.target.value);
                  setTestResult(null);
                }}
                placeholder="https://api.vas-poskytovatel.cz/v1"
                autoComplete="off"
              />
              <p className="hint-text">
                OpenAI-kompatibilní endpoint; aplikace přidá
                /chat/completions. Klíč se posílá jen na tuto adresu.
              </p>
            </>
          )}
          <label htmlFor="set-apikey">API klíč {AI_PROVIDER_LABELS[activeProvider]}</label>
          <div className="row" style={{ marginTop: 0 }}>
            <input
              type={showKey ? "text" : "password"}
              id="set-apikey"
              value={activeKey}
              onChange={(e) => {
                setKeys((k) => ({ ...k, [activeProvider]: e.target.value }));
                setTestResult(null);
              }}
              placeholder={KEY_PLACEHOLDER[activeProvider]}
              autoComplete="off"
              style={{ flex: 1 }}
            />
            <button
              type="button"
              className="btn ghost small"
              style={{ width: "auto", minHeight: "var(--ui-btn)", marginTop: 0, padding: "8px 14px" }}
              onClick={() => setShowKey((v) => !v)}
            >
              {showKey ? "Skrýt" : "Ukázat"}
            </button>
          </div>
          <div className="row">
            <button
              type="button"
              className="btn ghost small"
              style={{ flex: 1, marginTop: 0 }}
              onClick={testConnection}
              disabled={!activeCredentialReady || testing || !activeAcked || ackNeedsFull}
            >
              {testing ? "Testuji…" : "Otestovat připojení"}
            </button>
            <button
              type="button"
              className="btn ghost small"
              style={{ flex: 1, marginTop: 0 }}
              onClick={clearKey}
              disabled={!activeKey && activeProvider !== "custom"}
            >
              Smazat klíč
            </button>
          </div>
          {testResult === "ok" && testedProvider === activeProvider && (
            <p className="hint" style={{ background: "var(--blue-soft)", marginTop: 12 }}>
              ✅ Připojení funguje — klíč je platný.
            </p>
          )}
          {testResult !== null && testResult !== "ok" && testedProvider === activeProvider && (
            <p className="hint bad" style={{ marginTop: 12 }}>
              {TEST_ADVICE[activeProvider][testResult]}
            </p>
          )}
          <p style={{ marginTop: 12 }}>
            <button type="button" className="footer-link" onClick={() => onHelp(HELP_SECTION[activeProvider])}>
              Jak získat klíč zdarma →
            </button>
          </p>
          <p className="hint-text">
            Každý poskytovatel má svůj vlastní klíč (BYOAI). Pozor: vlastní AI klíč je uložený v tomto zařízení, ne v trezoru. Doporučujeme serverovou cestu, nebo klíč jen pro tuhle aplikaci s limitem útraty.
          </p>
        </>
      )}

      <button className="btn" onClick={save}>
        Uložit
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na AI dispečera
      </button>

      <details className="song-lyrics" style={{ marginTop: 16 }}>
        <summary>Detaily, limity a přehled poskytovatelů</summary>
        {activeInfo && (
          <>
            <h3>{activeInfo.label}</h3>
            <p className="hint-text" style={{ marginTop: 0 }}>
              <b>Trénuje na datech?</b> {trainingLabel(activeInfo.training)}
              {" · "}
              <b>Použití:</b> {productionLabel(activeInfo.production)}
              {" · "}
              <b>Limity zdarma:</b> {activeInfo.limits}
              {activeInfo.cardRequired ? " Karta je potřeba." : " Karta není potřeba."}
            </p>
            <p className="hint-text">{activeInfo.parentNote}</p>
          </>
        )}
        <p className="hint-text">
          Srovnání trénování, vhodnosti a limitů zdarma. Stejná tabulka
          je i v nápovědě a v podmínkách užití.
        </p>
        <AiProviderTable />
        <p style={{ marginTop: 8 }}>
          <button type="button" className="footer-link" onClick={() => onHelp("providers-table")}>
            Podrobnosti a návody na klíče v nápovědě →
          </button>
        </p>
      </details>
    </div>
  );
}
