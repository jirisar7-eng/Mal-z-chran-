import type { ReactNode } from "react";

/**
 * Spodní navigace (1.12.0, přepracováno 1.15.5) — 4 záložky, vždy
 * dole na všech obrazovkách. Během číselníku a hovoru (1.18.2, E7)
 * je schovaná pod ikonou menu (hamburger v App.tsx) — rozbalí se
 * odtud, aby neodváděla pozornost od tréninku.
 * Ikony jsou plné (vyplněné) inline SVG 32 px, ne emoji — stejný
 * klidný styl jako ilustrace. Aktivní položka má plnou výplň
 * pozadí a jasný kontrast (viz src/styles/scenarios.css).
 */
export type NavTab = "training" | "crisisCard" | "profiles" | "more";

interface Props {
  tab: NavTab;
  onTab: (tab: NavTab) => void;
}

function PlayIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true">
      <path d="M4 11.2 12 3.8l8 7.4V20a1.6 1.6 0 0 1-1.6 1.6h-4.2v-6h-4.4v6H5.6A1.6 1.6 0 0 1 4 20z" />
    </svg>
  );
}

function CardIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true">
      <rect x="4" y="3.5" width="16" height="18" rx="2.5" />
      <path d="M8.5 8.5 h7 M8.5 12 h7 M8.5 15.5 h4.5" fill="none" stroke="var(--nav-cutout, var(--surface))" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function PeopleIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true">
      <circle cx="9" cy="8" r="3.6" />
      <path d="M3 19.5 c0-3.4 2.7-5.5 6-5.5 s6 2.1 6 5.5 Z" />
      <circle cx="17" cy="9" r="2.8" />
      <path d="M15.8 14.6 c3 .2 5.2 2.2 5.2 4.9 Z" />
    </svg>
  );
}

function DotsIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true">
      <rect x="4" y="4" width="7" height="7" rx="2" />
      <rect x="13" y="4" width="7" height="7" rx="2" />
      <rect x="4" y="13" width="7" height="7" rx="2" />
      <rect x="13" y="13" width="7" height="7" rx="2" />
    </svg>
  );
}

const TABS: { id: NavTab; label: string; icon: ReactNode }[] = [
  { id: "training", label: "Domov", icon: <PlayIcon /> },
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
