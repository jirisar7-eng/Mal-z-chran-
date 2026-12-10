import type { ReactNode } from "react";

/**
 * Spodní navigace (1.12.0) — 4 záložky, vždy dole na všech obrazovkách
 * kromě číselníku a hovoru (tam by odvedla pozornost od tréninku;
 * z hovoru se odchází jen přes „Ukončit test").
 * Ikony jsou inline SVG, ne emoji — stejný klidný styl jako ilustrace.
 * Od 1.15.2 výraznější: tah 2.5, velikost 28 px, aktivní položka
 * s plnou výplní (viz src/styles/scenarios.css).
 */
export type NavTab = "training" | "crisisCard" | "profiles" | "more";

interface Props {
  tab: NavTab;
  onTab: (tab: NavTab) => void;
}

function PlayIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8.5 L16 12 L10 15.5 Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CardIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4 V2.8 h6 V4" />
      <path d="M9 10 h6 M9 14 h4" />
    </svg>
  );
}

function PeopleIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3.5 19 c0-3 2.5-5 5.5-5 s5.5 2 5.5 5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M15.5 14.2 c2.8.3 5 2 5 4.8" />
    </svg>
  );
}

function DotsIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="19" cy="12" r="1.8" />
    </svg>
  );
}

const TABS: { id: NavTab; label: string; icon: ReactNode }[] = [
  { id: "training", label: "Trénink", icon: <PlayIcon /> },
  { id: "crisisCard", label: "Můj tahák", icon: <CardIcon /> },
  { id: "profiles", label: "Profily", icon: <PeopleIcon /> },
  { id: "more", label: "Více", icon: <DotsIcon /> },
];

export default function BottomNav({ tab, onTab }: Props) {
  return (
    <nav className="bottom-nav" aria-label="Hlavní menu">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          className={tab === t.id ? "on" : ""}
          aria-current={tab === t.id ? "page" : undefined}
          onClick={() => onTab(t.id)}
        >
          {t.icon}
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
