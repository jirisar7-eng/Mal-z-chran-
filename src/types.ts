export interface DialogueOption {
  /** Text odpovědi, kterou dítě vybere. */
  text: string;
  /** Zda je odpověď dobrá (pro hodnocení a tipy). */
  ok: boolean;
  /** Reakce dispečera na tuto odpověď. */
  reply: string;
  /** Tip pro rodiče/dítě, když odpověď není ideální. */
  tip?: string;
}

export interface DialogueStep {
  /** Otázka dispečera. */
  question: string;
  options: DialogueOption[];
}

export interface Scenario {
  id: string;
  icon: string;
  title: string;
  description: string;
  /** Primární správné číslo pro tuto situaci (112 funguje vždy). */
  number: string;
  numberName: string;
  steps: DialogueStep[];
  closing: string;
  /** true = situace vytvořená rodičem, ne vestavěná (jako v Android aplikaci). */
  custom?: boolean;
}

export interface Settings {
  childName: string;
  street: string;
  houseNumber: string;
  city: string;
  /** Předčítání otázek dispečera (Web Speech API, cs-CZ). */
  tts: boolean;
  /** Klidný režim: žádné animace a žádné automatické předčítání (výchozí zapnuto). */
  calmMode: boolean;
}

export interface ScenarioProgress {
  stars: number;
  count: number;
}

export type Progress = Record<string, ScenarioProgress>;

export type Screen =
  | { name: "home" }
  | { name: "changelog" }
  | { name: "help" }
  | { name: "settings" }
  | { name: "address" }
  | { name: "custom" }
  | { name: "customEditor"; existing: Scenario | null }
  | { name: "dial"; scenario: Scenario }
  | { name: "call"; scenario: Scenario }
  | { name: "score"; scenario: Scenario; results: StepResult[] };

export interface StepResult {
  ok: boolean;
  tip?: string;
}
