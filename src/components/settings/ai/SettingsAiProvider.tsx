import { AI_PROVIDER_LABELS } from "../../../lib/ai";
import type { AiProvider } from "../../../lib/ai";
import {
  trainingLabel,
  productionLabel,
} from "../../../lib/aiProviderCatalog";
import AiProviderTable from "../../AiProviderTable";
import { hasProviderKey } from "../../../lib/aiProviders";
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
 * Podstránka AI dispečera — Poskytovatel a klíč (1.18.6, uspořádání
 * 1.18.22). Právě jedno téma: výběr poskytovatele a hned pod ním
 * jeho klíč s testem připojení; srovnávací tabulka je sbalená zvlášť
 * dole. Model je na vlastní podstránce, serverová cesta taky.
 */
export default function SettingsAiProvider({ form, onBack }: Props) {
  const {
    ai,
    provider,
    setProvider,
    keys,
    setKeys,
    cloudflareAccountId,
    setCloudflareAccountId,
    customBaseUrl,
    setCustomBaseUrl,
    setTrainingAck,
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
  const providerButton = (p: Exclude<AiProvider, "off">) => (
    <button
      key={p}
      type="button"
      className={`btn ghost small${provider === p ? " blue" : ""}`}
      style={{ flex: 1, marginTop: 0, minWidth: 100 }}
      onClick={() => {
        setProvider(p);
        setTestResult(null);
        setTestedProvider(null);
      }}
      aria-pressed={provider === p}
    >
      {AI_PROVIDER_LABELS[p]}
      {hasProviderKey({ ...ai, groqApiKey: keys.groq, cloudflareApiKey: keys.cloudflare, openRouterApiKey: keys.openrouter, apiKey: keys.gemini, zaiApiKey: keys.zai, sambanovaApiKey: keys.sambanova, nvidiaApiKey: keys.nvidia, cohereApiKey: keys.cohere, ovhApiKey: keys.ovh, customBaseUrl, customApiKey: keys.custom, customModel: form.models.custom }, p)
        ? " ✓"
        : ""}
    </button>
  );
  return (
    <div className="card">
      <h2>Poskytovatel a klíč</h2>
      <p className="sub">
        Vyberte poskytovatele a hned pod ním zadejte jeho klíč.
        Klíč zůstává jen v tomto zařízení.
      </p>

      <label htmlFor="set-provider">Poskytovatel AI</label>
      <p className="hint-text" style={{ marginTop: 0 }}>
        <b>Výchozí zdarma (netrénují):</b>
      </p>
      <div className="row" style={{ flexWrap: "wrap" }}>
        {DEFAULT_PROVIDERS.map(providerButton)}
      </div>
      <p className="hint-text" style={{ marginTop: 12 }}>
        <b>Volitelné — zapínáte sami:</b>
      </p>
      <div className="row" style={{ flexWrap: "wrap" }}>
        {OPTIONAL_PROVIDERS.map(providerButton)}
      </div>

      {activeProvider !== "off" && activeInfo && (
        <>
          <div
            className="card"
            style={{ background: "var(--blue-soft)", marginTop: 16 }}
          >
            <h3 style={{ marginTop: 0 }}>{activeInfo.label}</h3>
            <p className="hint-text" style={{ marginTop: 0 }}>
              <b>Trénuje na datech?</b> {trainingLabel(activeInfo.training)}
              {" · "}
              <b>Použití:</b> {productionLabel(activeInfo.production)}
              {" · "}
              <b>Limity zdarma:</b> {activeInfo.limits}
              {activeInfo.cardRequired ? " Karta je potřeba." : " Karta není potřeba."}
            </p>
            {activeNeedsAck && (
              <div className="row" style={{ marginTop: 8 }}>
                <button
                  className={`toggle${activeAcked ? " on" : ""}`}
                  role="switch"
                  aria-checked={activeAcked}
                  aria-label="Rozumím trénování"
                  onClick={() =>
                    setTrainingAck((prev) =>
                      prev.includes(activeProvider)
                        ? prev.filter((p) => p !== activeProvider)
                        : [...prev, activeProvider],
                    )
                  }
                />
                <span>
                  Rozumím, že tento poskytovatel může použít texty hovoru
                  ke zlepšování svých modelů (nebo to není ověřené), a
                  zapínám ho vědomě.
                </span>
              </div>
            )}
            {!activeAcked && (
              <p className="hint bad" style={{ marginTop: 8 }}>
                Bez tohoto potvrzení se poskytovatel nedá otestovat
                ani zapnout.
              </p>
            )}
          </div>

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
                ID účtu najdete v Cloudflare dashboardu vpravo dole (Account
                ID). Bez něj Cloudflare nefunguje — adresa API ho obsahuje.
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
                Libovolný OpenAI-kompatibilní endpoint — aplikace k adrese
                přidá /chat/completions. Klíč se posílá jen na tuto adresu,
                nikdy na server. Zda poskytovatel trénuje, si ověřte u něj.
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
              disabled={!activeCredentialReady || testing || !activeAcked}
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
            Každý poskytovatel má svůj vlastní klíč (BYOAI). Pozor: vlastní AI klíč je uložený v tomto zařízení
            (v úložišti prohlížeče),
            ne v trezoru. Kdo
            získá přístup k odemčenému zařízení, mohl by klíč získat.
            Proto doporučujeme serverovou cestu (klíč drží server), nebo
            vlastní klíč s co nejmenšími právy a limitem útraty, jen
            pro tuhle aplikaci, a smazat ho, když AI nepoužíváte.
            Vypnout AI jde přepínačem na stránce AI dispečera.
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
        <summary>Přehled poskytovatelů a modelů</summary>
        <p className="hint-text">
          Srovnání trénování, vhodnosti a limitů zdarma. Stejná tabulka
          je i v nápovědě a v podmínkách užití.
        </p>
        {activeInfo && <p className="hint-text">{activeInfo.parentNote}</p>}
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
