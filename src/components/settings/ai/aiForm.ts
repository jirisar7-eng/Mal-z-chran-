import type { Dispatch, SetStateAction } from "react";
import type { AiProvider, AiSettings } from "../../../lib/ai";
import type { AiTestResult } from "../../../lib/aiConnection";
import type { AiProviderInfo } from "../../../lib/aiProviderCatalog";

export type ProviderKey = Exclude<AiProvider, "off">;
export type KeysState = Record<ProviderKey, string>;
export type ModelsState = Record<ProviderKey, string>;
export type ServerProvider =
  | "gemini"
  | "groq"
  | "cloudflare"
  | "nvidia"
  | "openrouter"
  | "chatgpt";
export type AiHelpSection =
  | "gemini-key"
  | "groq-key"
  | "cloudflare-key"
  | "openrouter-key"
  | "custom-endpoint"
  | "providers-table"
  | "server-ai";

/**
 * Sdílený stav formuláře AI dispečera (1.18.6): drží ho hub
 * SettingsAi, podstránky (Poskytovatel a klíč / Model / Chování
 * dispečera / Serverová cesta) ho jen čtou a mění. Uložení je
 * pořád jedno — tlačítko Uložit na hubu i na každé podstránce
 * ukládá všechno najednou.
 */
export interface AiForm {
  ai: AiSettings;
  provider: AiProvider;
  setProvider: Dispatch<SetStateAction<AiProvider>>;
  keys: KeysState;
  setKeys: Dispatch<SetStateAction<KeysState>>;
  models: ModelsState;
  setModels: Dispatch<SetStateAction<ModelsState>>;
  cloudflareAccountId: string;
  setCloudflareAccountId: Dispatch<SetStateAction<string>>;
  customBaseUrl: string;
  setCustomBaseUrl: Dispatch<SetStateAction<string>>;
  trainingAck: AiProvider[];
  setTrainingAck: Dispatch<SetStateAction<AiProvider[]>>;
  /** Potvrzení/odvolání souhlasu s trénováním vč. času (1.18.23). */
  toggleTrainingAck: (checked: boolean) => void;
  /** Plné potvrzení je potřeba (první výběr / změna poskytovatele či klíče). */
  ackNeedsFull: boolean;
  /** Kdy bylo potvrzení dáno (epoch ms), null = starší bez času. */
  ackConfirmedAt: number | null;
  showKey: boolean;
  setShowKey: Dispatch<SetStateAction<boolean>>;
  testResult: AiTestResult | null;
  setTestResult: Dispatch<SetStateAction<AiTestResult | null>>;
  testedProvider: AiProvider | null;
  setTestedProvider: Dispatch<SetStateAction<AiProvider | null>>;
  testing: boolean;
  apiBase: string;
  setApiBase: Dispatch<SetStateAction<string>>;
  serverMode: boolean;
  setServerMode: Dispatch<SetStateAction<boolean>>;
  serverProvider: ServerProvider;
  setServerProvider: Dispatch<SetStateAction<ServerProvider>>;
  /** Odvozené hodnoty pro aktivního poskytovatele. */
  activeProvider: AiProvider;
  activeKey: string;
  activeModel: string;
  activeInfo: AiProviderInfo | null;
  activeNeedsAck: boolean;
  activeAcked: boolean;
  activeCredentialReady: boolean;
  testConnection: () => void;
  clearKey: () => void;
  save: () => void;
  onHelp: (section?: AiHelpSection) => void;
}
