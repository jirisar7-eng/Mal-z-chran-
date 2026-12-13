import { useState } from "react";
import {
  AI_PROVIDER_LABELS,
  CLOUDFLARE_MODEL,
  COHERE_MODEL,
  GEMINI_MODEL,
  GROQ_MODEL,
  NVIDIA_MODEL,
  OPENROUTER_MODEL,
  OVH_MODEL,
  SAMBANOVA_MODEL,
  ZAI_MODEL,
  modelForProvider,
} from "../../lib/ai";
import type { AiProvider, AiSettings } from "../../lib/ai";
import { needsTrainingAck, providerInfo } from "../../lib/aiProviderCatalog";
import { testAiConnection } from "../../lib/aiProviders";
import { formatVerifiedTime } from "../../lib/aiConnection";
import type { AiTestResult } from "../../lib/aiConnection";
import type { Settings } from "../../types";
import type { AiForm, AiHelpSection, ServerProvider } from "./ai/aiForm";
import SettingsAiProvider from "./ai/SettingsAiProvider";
import SettingsAiModel from "./ai/SettingsAiModel";
import SettingsAiBehavior from "./ai/SettingsAiBehavior";
import SettingsAiServer from "./ai/SettingsAiServer";
import { IconRobot } from "../MenuIcons";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
  /** Otevře nápovědu (sekce AI dispečer — návod na klíč daného poskytovatele). */
  onHelp: (section?: AiHelpSection) => void;
  onCallLogs?: () => void;
}

type AiSubpage = "provider" | "model" | "behavior" | "server";

/**
 * Nastavení pro rodiče — AI dispečer (1.16.0, dřív jen Gemini;
 * 1.18.6: rozděleno do podstránek, aby žádná stránka nemíchala
 * víc témat). Hub: zapnutí AI + stav + rozcestník do čtyř
 * podstránek, každá právě jedno téma:
 * - Poskytovatel a klíč (výběr poskytovatele, klíč, test připojení)
 * - Model (který model daného poskytovatele odpovídá)
 * - Chování dispečera (volný hovor, soukromí — jen popis)
 * - Serverová cesta (hovor přes server místo přímo z telefonu)
 * Stav formuláře drží hub, podstránky ho jen čtou a mění; uložení
 * je pořád jedno (Uložit na hubu i na každé podstránce).
 */
export default function SettingsAi({ settings, onSave, onBack, onHelp, onCallLogs }: Props) {
  const ai: AiSettings = settings.ai;
  const [subpage, setSubpage] = useState<AiSubpage | null>(null);
  const [aiEnabled, setAiEnabled] = useState(ai?.enabled ?? false);
  const [provider, setProvider] = useState<AiProvider>(ai?.provider ?? "groq");
  const [keys, setKeys] = useState({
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
  });
  const [models, setModels] = useState({
    gemini: ai?.model ?? GEMINI_MODEL,
    groq: ai?.groqModel ?? GROQ_MODEL,
    cloudflare: ai?.cloudflareModel ?? CLOUDFLARE_MODEL,
    openrouter: ai?.openRouterModel ?? OPENROUTER_MODEL,
    zai: ai?.zaiModel ?? ZAI_MODEL,
    sambanova: ai?.sambanovaModel ?? SAMBANOVA_MODEL,
    nvidia: ai?.nvidiaModel ?? NVIDIA_MODEL,
    cohere: ai?.cohereModel ?? COHERE_MODEL,
    ovh: ai?.ovhModel ?? OVH_MODEL,
    custom: ai?.customModel ?? "",
  });
  const [cloudflareAccountId, setCloudflareAccountId] = useState(ai?.cloudflareAccountId ?? "");
  const [customBaseUrl, setCustomBaseUrl] = useState(ai?.customBaseUrl ?? "");
  // Potvrzení o trénování (1.17.0): u poskytovatele, který může
  // trénovat (nebo to není ověřené), musí rodič před prvním
  // voláním potvrdit, že tomu rozumí.
  const [trainingAck, setTrainingAck] = useState<AiProvider[]>(
    (ai?.trainingAckProviders ?? []).filter((p) => p !== "off"),
  );
  const [trainingAckAt, setTrainingAckAt] = useState<
    Partial<Record<AiProvider, number>>
  >(ai?.trainingAckAt ?? {});
  // Po potvrzení se velké potvrzení schová do krátkého řádku
  // (1.18.23); znovu se ukáže celé jen při změně poskytovatele
  // nebo klíče, případně přes tlačítko Změnit (odvolání).
  const [ackExpanded, setAckExpanded] = useState(false);
  // Kontekst (poskytovatel + klíč), pro který rodič v tomto
  // otevření nastavení potvrzení znovu dal — jen v paměti.
  const [ackConfirmedContext, setAckConfirmedContext] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);
  const [testResult, setTestResult] = useState<AiTestResult | null>(null);
  const [testedProvider, setTestedProvider] = useState<AiProvider | null>(null);
  const [testing, setTesting] = useState(false);
  /**
   * Který klíč prošel testem a kdy (1.15.3): stav se odvozuje jen
   * z ověřeného testu. Načte se z uloženého nastavení — staré
   * lastVerifiedAt platí jen pro ten klíč a poskytovatele, který
   * je uložený s ním.
   */
  const [verifiedKey, setVerifiedKey] = useState<string | null>(
    ai?.lastVerifiedAt ? (keys[ai.lastVerifiedProvider as Exclude<AiProvider, "off">] ?? "") : null,
  );
  const [verifiedProvider, setVerifiedProvider] = useState<AiProvider | null>(
    ai?.lastVerifiedAt ? (ai.lastVerifiedProvider ?? null) : null,
  );
  const [verifiedAt, setVerifiedAt] = useState<number | null>(ai?.lastVerifiedAt ?? null);

  // Serverová cesta (1.16.0).
  const [apiBase, setApiBase] = useState(ai?.apiBase ?? "");
  const [serverMode, setServerMode] = useState(ai?.serverMode ?? false);
  const [serverProvider, setServerProvider] = useState<ServerProvider>(
    ai?.serverProvider ?? "groq",
  );

  const activeProvider: AiProvider = provider;
  const activeKey = activeProvider === "off" ? "" : keys[activeProvider];
  const activeModel = activeProvider === "off" ? "" : models[activeProvider];
  const activeInfo = providerInfo(activeProvider);
  const activeNeedsAck = needsTrainingAck(activeProvider);
  const activeAcked = activeProvider === "off" || !activeNeedsAck || trainingAck.includes(activeProvider);
  const savedKeyFor = (p: AiProvider): string =>
    p === "off" ? "" : ({
      gemini: ai?.apiKey ?? "", groq: ai?.groqApiKey ?? "",
      cloudflare: ai?.cloudflareApiKey ?? "", openrouter: ai?.openRouterApiKey ?? "",
      zai: ai?.zaiApiKey ?? "", sambanova: ai?.sambanovaApiKey ?? "",
      nvidia: ai?.nvidiaApiKey ?? "", cohere: ai?.cohereApiKey ?? "",
      ovh: ai?.ovhApiKey ?? "", custom: ai?.customApiKey ?? "",
    })[p];
  const ackContextChanged =
    activeProvider !== (ai?.provider ?? "groq") ||
    activeKey.trim() !== savedKeyFor(activeProvider).trim();
  const ackContext = `${activeProvider}\n${activeKey.trim()}`;
  const ackNeedsFull =
    activeNeedsAck &&
    (!activeAcked || (ackContextChanged && ackConfirmedContext !== ackContext));
  const ackConfirmedAt =
    activeProvider === "off" ? null : (trainingAckAt[activeProvider] ?? null);
  const toggleTrainingAck = (checked: boolean) => {
    if (activeProvider === "off") return;
    setTrainingAck((prev) =>
      checked
        ? [...new Set([...prev, activeProvider])]
        : prev.filter((p) => p !== activeProvider),
    );
    setTrainingAckAt((prev) => {
      const next = { ...prev };
      if (checked) next[activeProvider] = Date.now();
      else delete next[activeProvider];
      return next;
    });
    if (checked) {
      setAckExpanded(false);
      setAckConfirmedContext(ackContext);
    } else {
      setAckConfirmedContext(null);
    }
  };
  // OVHcloud jde anonymně i bez klíče; vlastní endpoint potřebuje
  // adresu a model (klíč může být prázdný).
  const activeCredentialReady =
    activeProvider === "off"
      ? false
      : activeProvider === "ovh"
        ? true
        : activeProvider === "custom"
          ? customBaseUrl.trim().length > 0 && activeModel.trim().length > 0
          : activeKey.trim().length > 0;

  /**
   * Poctivý stav AI (1.15.3): jen ověřená skutečnost. „Odpovídá
   * živě" se netvrdí, dokud test skutečně neproběhl úspěšně.
   */
  const aiStatus = (): string => {
    if (!aiEnabled) return "Vypnuto";
    if (activeProvider === "off") return "Zapnuto, poskytovatel není vybraný";
    if (activeNeedsAck && !activeAcked)
      return "Zapnuto, ale nejdřív potvrďte níže, že rozumíte trénování";
    if (!activeCredentialReady)
      return activeProvider === "custom"
        ? "Zapnuto, adresa nebo model vlastního endpointu není vyplněný"
        : "Zapnuto, klíč není vložený";
    if (testResult !== null && testedProvider === activeProvider && testResult !== "ok")
      return "Připojení se nezdařilo — viz důvod níže";
    if (verifiedKey !== null && verifiedProvider === activeProvider && verifiedKey === activeKey && verifiedAt !== null) {
      return `Připojení ověřeno (naposledy ${formatVerifiedTime(verifiedAt)})`;
    }
    return "Klíč vložený, připojení zatím neověřeno";
  };

  const save = () => {
    const trimmed = {
      gemini: keys.gemini.trim(),
      groq: keys.groq.trim(),
      cloudflare: keys.cloudflare.trim(),
      openrouter: keys.openrouter.trim(),
      zai: keys.zai.trim(),
      sambanova: keys.sambanova.trim(),
      nvidia: keys.nvidia.trim(),
      cohere: keys.cohere.trim(),
      ovh: keys.ovh.trim(),
      custom: keys.custom.trim(),
    };
    const trimmedModels = {
      gemini: models.gemini.trim() || GEMINI_MODEL,
      groq: models.groq.trim() || GROQ_MODEL,
      cloudflare: models.cloudflare.trim() || CLOUDFLARE_MODEL,
      openrouter: models.openrouter.trim() || OPENROUTER_MODEL,
      zai: models.zai.trim() || ZAI_MODEL,
      sambanova: models.sambanova.trim() || SAMBANOVA_MODEL,
      nvidia: models.nvidia.trim() || NVIDIA_MODEL,
      cohere: models.cohere.trim() || COHERE_MODEL,
      ovh: models.ovh.trim() || OVH_MODEL,
      custom: models.custom.trim(),
    };
    // Čas ověření jen pro klíč, který testem prošel (1.15.3); po
    // změně klíče nebo jeho smazání se vynuluje, aby staré
    // „ověřeno" neplatilo pro jiný klíč.
    const verified =
      verifiedKey !== null &&
      verifiedProvider === activeProvider &&
      activeProvider !== "off" &&
      verifiedKey === trimmed[activeProvider] &&
      verifiedAt !== null;
    // Bez potvrzení o trénování se poskytovatel, který může
    // trénovat, neuloží jako zapnutý (1.17.0) — rodič ho musí
    // nejdřív vědomě potvrdit.
    const enabledToSave =
      aiEnabled && activeProvider !== "off" && ackNeedsFull ? false : aiEnabled;
    onSave({
      ...settings,
      ai: {
        provider,
        apiKey: trimmed.gemini,
        groqApiKey: trimmed.groq,
        cloudflareAccountId: cloudflareAccountId.trim(),
        cloudflareApiKey: trimmed.cloudflare,
        openRouterApiKey: trimmed.openrouter,
        zaiApiKey: trimmed.zai,
        sambanovaApiKey: trimmed.sambanova,
        nvidiaApiKey: trimmed.nvidia,
        cohereApiKey: trimmed.cohere,
        ovhApiKey: trimmed.ovh,
        customBaseUrl: customBaseUrl.trim(),
        customApiKey: trimmed.custom,
        enabled: enabledToSave,
        model: trimmedModels.gemini,
        groqModel: trimmedModels.groq,
        cloudflareModel: trimmedModels.cloudflare,
        openRouterModel: trimmedModels.openrouter,
        zaiModel: trimmedModels.zai,
        sambanovaModel: trimmedModels.sambanova,
        nvidiaModel: trimmedModels.nvidia,
        cohereModel: trimmedModels.cohere,
        ovhModel: trimmedModels.ovh,
        customModel: trimmedModels.custom,
        trainingAckProviders: trainingAck,
        trainingAckAt,
        lastVerifiedAt: verified ? verifiedAt : null,
        lastVerifiedProvider: verified ? verifiedProvider : null,
        serverMode,
        serverProvider,
        apiBase: apiBase.trim(),
        serverConsent: ai?.serverConsent ?? false,
        chatgptConnected: ai?.chatgptConnected ?? false,
        accountEmailVerified: ai?.accountEmailVerified ?? false,
      },
    });
  };

  const testConnection = async () => {
    if (activeProvider === "off" || !activeCredentialReady || testing) return;
    if (ackNeedsFull) return;
    setTesting(true);
    setTestResult(null);
    setTestedProvider(activeProvider);
    const result = await testAiConnection(activeProvider, activeKey.trim(), {
      accountId: cloudflareAccountId,
      baseUrl: customBaseUrl,
      model: activeModel,
    });
    setTesting(false);
    setTestResult(result);
    if (result === "ok") {
      setVerifiedKey(activeKey.trim());
      setVerifiedProvider(activeProvider);
      setVerifiedAt(Date.now());
    } else {
      // Neúspěšný test ruší i starší ověření — stav pak poctivě
      // hlásí nezdar, ne dřívější „ověřeno".
      setVerifiedKey(null);
      setVerifiedProvider(null);
      setVerifiedAt(null);
    }
  };

  const clearKey = () => {
    if (activeProvider === "off") return;
    setKeys((k) => ({ ...k, [activeProvider]: "" }));
    setTestResult(null);
    setVerifiedKey(null);
    setVerifiedProvider(null);
    setVerifiedAt(null);
  };

  const form: AiForm = {
    ai,
    provider,
    setProvider,
    keys,
    setKeys,
    models,
    setModels,
    cloudflareAccountId,
    setCloudflareAccountId,
    customBaseUrl,
    setCustomBaseUrl,
    trainingAck,
    setTrainingAck,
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
    apiBase,
    setApiBase,
    serverMode,
    setServerMode,
    serverProvider,
    setServerProvider,
    activeProvider,
    activeKey,
    activeModel,
    activeInfo,
    activeNeedsAck,
    activeAcked,
    activeCredentialReady,
    testConnection,
    clearKey,
    save,
    onHelp,
  };
  const backToHub = () => setSubpage(null);

  if (subpage === "provider") return <SettingsAiProvider form={form} onBack={backToHub} />;
  if (subpage === "model") return <SettingsAiModel form={form} onBack={backToHub} />;
  if (subpage === "behavior") return <SettingsAiBehavior onBack={backToHub} />;
  if (subpage === "server") return <SettingsAiServer form={form} onBack={backToHub} />;

  return (
    <div className="card">
      <h2><IconRobot size={24} /> AI dispečer</h2>
      {aiEnabled && activeProvider !== "off" && activeCredentialReady ? (
        <>
          <p className="sub">
            AI dispečer je nastavený. Klíč zůstává jen v tomto zařízení;
            když AI neodpoví, jede předpřipravený dispečer.
          </p>
          <details>
            <summary>Jak AI dispečer funguje</summary>
            <p className="sub">
              Když je AI zapnuté a připojení k vybranému poskytovateli
              funguje, odpovídá dítěti AI dispečer místo předpřipravených
              textů. Když klíč chybí nebo AI neodpoví, jede dál
              předpřipravený dispečer — dítě nic nepozná.
            </p>
          </details>
        </>
      ) : (
        <p className="sub">
          Když je AI zapnuté a připojení k vybranému poskytovateli funguje,
          odpovídá dítěti AI dispečer místo předpřipravených textů. Klíč
          zůstává jen v tomto zařízení. Když klíč chybí nebo AI neodpoví,
          jede dál předpřipravený dispečer — dítě nic nepozná.
        </p>
      )}
      <p className="hint-text">
        Stav: <b>{aiStatus()}</b>
        {activeProvider !== "off" && (
          <>
            {" "}· Poskytovatel: <b>{AI_PROVIDER_LABELS[activeProvider]}</b> · Model:{" "}
            <b>{modelForProvider({ ...ai, provider: activeProvider })}</b>
          </>
        )}
      </p>
      <div className="row">
        <button
          className={`toggle${aiEnabled ? " on" : ""}`}
          role="switch"
          aria-checked={aiEnabled}
          aria-label="AI dispečer"
          onClick={() => setAiEnabled((v) => !v)}
        />
        <span><IconRobot size={18} /> Zapnout AI dispečera</span>
      </div>
      {aiEnabled && activeProvider !== "off" && activeNeedsAck && (
        ackNeedsFull || ackExpanded ? (
          <label style={{ display: "block", marginBottom: 12 }}>
            <input
              type="checkbox"
              checked={activeAcked && !ackNeedsFull}
              onChange={(e) => toggleTrainingAck(e.target.checked)}
            />{" "}
            Rozumím, že {AI_PROVIDER_LABELS[activeProvider]} může trénovat
            na datech z hovoru (nebo to není ověřené), a souhlasím s jeho
            použitím. Groq a Cloudflare netrénují.
          </label>
        ) : (
          <p className="hint-text" style={{ marginBottom: 12 }}>
            Trénování na datech: <b>potvrzeno</b>
            {ackConfirmedAt !== null &&
              ` (${new Date(ackConfirmedAt).toLocaleDateString("cs-CZ")})`}
            .{" "}
            <button
              type="button"
              className="btn ghost small"
              onClick={() => setAckExpanded(true)}
            >
              Změnit
            </button>
          </p>
        )
      )}

      <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setSubpage("provider")}>
        <b>Poskytovatel a klíč</b>
        <br />
        <span className="sub">Kdo odpovídá, klíč a test připojení</span>
      </button>
      <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setSubpage("model")}>
        <b>Model</b>
        <br />
        <span className="sub">Který model daného poskytovatele odpovídá</span>
      </button>
      <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setSubpage("behavior")}>
        <b>Chování dispečera</b>
        <br />
        <span className="sub">Volný hovor a soukromí — jak se AI chová</span>
      </button>
      <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setSubpage("server")}>
        <b>Serverová cesta</b>
        <br />
        <span className="sub">Hovor přes server místo přímo z telefonu</span>
      </button>

      {onCallLogs && (
        <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={onCallLogs}>
          <b>Záznamy hovorů</b>
          <br />
          <span className="sub">Co dispečer a dítě v hovoru řekli — jen v tomto zařízení, pro nahlášení chyby</span>
        </button>
      )}
      <button className="btn" onClick={save}>
        Uložit
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
