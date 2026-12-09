export const APP_VERSION = "1.2.0";

export interface ChangelogEntry {
  version: string;
  date: string;
  changes: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "1.2.0",
    date: "2026-12-09",
    changes: [
      "Celková nápověda pro celý projekt",
      "Návod na získání Gemini API klíče",
      "Tlačítko Nápověda na domovské obrazovce",
    ],
  },
  {
    version: "1.1.0",
    date: "2026-12-09",
    changes: [
      "Modrý design místo teal",
      "Hezčí vzhled: gradienty, jemnější stíny, zaoblenější karty",
      "Patička s verzí a seznam změn",
    ],
  },
  {
    version: "1.0.0",
    date: "2026-12-09",
    changes: [
      "První verze po redesignu pro PAS/ADHD",
      "6 situací, číselník, hovor s dispečerem, kvíz na adresu",
      "Klidný režim a Ukončit test",
    ],
  },
];
