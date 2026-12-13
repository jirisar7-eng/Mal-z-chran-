import { assetUrl } from "../lib/assetUrl";
import { useRef, useState } from "react";
import { homeGreeting } from "../lib/addressing";
import { HIDDEN_SCENARIO_COUNT, TOP_SCENARIO_IDS } from "../data/scenarios";
import type { ChildProfile, Progress, Scenario } from "../types";
import CategoryIcon, { CATEGORY_LABELS, categoryKey } from "./CategoryIcon";
import ScenarioIcon from "./ScenarioIcon";
import { IconBook, IconFamily, IconHome, IconMusic, IconPalette, IconStar, IconTarget } from "./MenuIcons";
import { DiceIcon, WarningIcon } from "./UiIcons";

/**
 * Seznam situací — obrazovka pod kartou „Trénovat volání" z domova
 * (1.18.1, dřív domovská obrazovka): jen pozdrav maskota,
 * upozornění, výběr situace, náhodná situace a kompaktní řádek
 * s tísňovými čísly. Všechno ostatní je ve spodním menu
 * (Můj tahák, Profily, Více).
 *
 * Design 1.15.2: karta má barevný proužek podle kategorie, velkou
 * ilustraci situace (nebo velkou ikonu kategorie u vlastní situace
 * bez obrázku), chip s kategorií a malé číslo vedle názvu — šedý
 * kroužek s číslem je pryč. Žádné emoji jako ikony:
 * kostka u náhodné situace a trojúhelník v upozornění jsou SVG.
 */
interface Props {
  scenarios: Scenario[];
  progress: Progress;
  /** Aktivní dětský profil — jen pro pozdrav a oslovení (1.5.0/1.7.0). */
  profile: ChildProfile;
  onSelect: (scenario: Scenario) => void;
  onRandom: () => void;
  /**
   * Volný hovor s AI dispečerem (1.15.6): jen když je AI zapnutá
   * a klíč vložený; jinak se nabídne zapnutí v nastavení AI.
   */
  aiReady: boolean;
  aiHint: string;
  onFreeCall: () => void;
  onAiSettings: () => void;
  /** Kvíz na adresu a odznaky — v Tréninku, bez rodičovského PINu (1.18.4). */
  onAddress: () => void;
  onBadges: () => void;
  /** Nová výuka 1.18.5 — v Tréninku, bez rodičovského PINu. */
  onSpotDanger: () => void;
  onDecisionStories: () => void;
  onSocialStories: () => void;
  /** „Kdy volat které číslo" — piktogramové dlaždice podle linek (1.18.7). */
  onWhichNumber: () => void;
  /** „Jak mluvit s Linkou bezpečí" — simulovaný rozhovor 116 111 (1.18.7). */
  onLinkaBezpeci: () => void;
  /** „Písničky se Samem" — poslech písniček (1.18.8). */
  onSongs: () => void;
  onColoring: () => void;
}

export default function ScenarioList({ scenarios, progress, profile, onSelect, onRandom, aiReady, aiHint, onFreeCall, onAiSettings, onAddress, onBadges, onSpotDanger, onDecisionStories, onSocialStories, onWhichNumber, onLinkaBezpeci, onSongs, onColoring }: Props) {
  const adult = profile.audience === "adult";
  /* 1.18.7: nahoře 5 nejčastějších, zbytek (18 vestavěných) za
     tlačítkem „Více témat scénářů (18)", seskupený podle 4 kategorií.
     Stav rozbalení se neukládá — pokaždé sbalený start. Vlastní
     situace rodiče jsou v rozbalené části za vestavěnými své
     kategorie, nikdy mezi horních 5 a nepočítají se do čísla 18.
     Číslo na kartě je pevné pořadové číslo scénáře (seq 1–23). */
  const [expanded, setExpanded] = useState(false);
  /* UX 1.18.23 (Jiří 13. 12. „projdi i ostatní stránky"): sbalená
     sekce „Další trénink" byla na 1,45 obrazovky a po rozbalení
     obojího začínala výuka až na 4,93 — dítě ji nenašlo. Nově dvě
     záložky nahoře (min. 56 px): „Situace" a „Další trénink",
     výuka je hned po ťuknutí vidět bez scrollu přes scénáře. */
  const [tab, setTab] = useState<"situace" | "dalsi">("situace");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const builtIn = scenarios.filter((s) => !s.custom);
  const custom = scenarios.filter((s) => s.custom);
  const topScenarios = TOP_SCENARIO_IDS.map((id) => builtIn.find((s) => s.id === id)).filter(
    (s): s is Scenario => Boolean(s),
  );
  const hiddenBuiltIn = builtIn.filter((s) => !(TOP_SCENARIO_IDS as readonly string[]).includes(s.id));
  const hiddenScenarios = [...hiddenBuiltIn, ...custom];
  const CATEGORY_ORDER = ["pozar", "zdravi", "bezpecnost", "jine"] as const;
  const renderCard = (s: Scenario) => {
    const p = progress[s.id];
    const stars = p?.stars ? "★".repeat(p.stars) + "☆".repeat(3 - p.stars) : "";
    const cat = categoryKey(s.category);
    return (
      <button key={s.id} className={`scen cat-${cat}`} onClick={() => onSelect(s)}>
        {s.illustration ? (
          <img className={`scen-illustration${s.illustration.endsWith(".webp") ? " photo" : ""}`} src={assetUrl(s.illustration)} alt="" loading="lazy" />
        ) : (
          <span className="scen-cat-ico" aria-hidden="true">
            <ScenarioIcon id={s.id} size={56} />
          </span>
        )}
        <span className="scen-text">
          <span className="scen-title">
            {s.seq !== undefined && <span className="scen-num">{s.seq}.</span>}
            {s.title}
          </span>
          <small>{s.description}</small>
          <span className="scen-cat">
            <CategoryIcon category={cat} size={16} />
            {CATEGORY_LABELS[cat]}
          </span>
        </span>
        {stars && <span className="stars">{stars}</span>}
        <span className="chev">›</span>
      </button>
    );
  };
  return (
    <>
      <header className="home-head" style={{ margin: "4px 0 8px" }}>
        {!adult && <img className="mascot" src={assetUrl("images/sam-cely.webp")} alt="Sam, pejsek záchranář" width="120" height="72" style={{ width: 96, height: 58 }} />}
        <h1 style={{ fontSize: 22, margin: 0 }}>{homeGreeting(profile.audience)}</h1>
      </header>
      <div className="notice" style={{ fontSize: 17, marginBottom: 10 }}>
        <WarningIcon size={20} /> Jen trénink — doopravdy se nikam nedovoláš.
        V nouzi volej <b>112</b>.
      </div>
      <div role="tablist" aria-label="Trénink" style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        {(
          [
            ["situace", "Situace"],
            ["dalsi", "Další trénink"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            style={{
              flex: 1,
              minHeight: 56,
              borderRadius: 14,
              border: tab === id ? "3px solid var(--ink)" : "2px solid var(--border)",
              background: tab === id ? "var(--blue)" : "var(--surface)",
              color: tab === id ? "var(--on-blue)" : "var(--ink)",
              fontFamily: "inherit",
              fontSize: 19,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "situace" && (
        <>
      <h2 className="section-title">Vyber, co se stalo:</h2>
      <div className="path">
        {topScenarios.map((s) => renderCard(s))}
      </div>
      <button
        type="button"
        className="btn ghost"
        ref={toggleRef}
        aria-expanded={expanded}
        onClick={() => {
          setExpanded((v) => !v);
          // Po sbalení zůstat u tlačítka (žádný skok scrollu).
          toggleRef.current?.scrollIntoView({ block: "nearest" });
        }}
      >
        {expanded ? "Méně témat" : `Více témat scénářů (${HIDDEN_SCENARIO_COUNT})`}
      </button>
      {expanded &&
        CATEGORY_ORDER.map((cat) => {
          const inCategory = hiddenScenarios.filter((s) => categoryKey(s.category) === cat);
          if (inCategory.length === 0) return null;
          return (
            <section key={cat} aria-label={CATEGORY_LABELS[cat]}>
              <h3 className="section-title">
                <CategoryIcon category={cat} size={20} /> {CATEGORY_LABELS[cat]}
              </h3>
              <div className="path">{inCategory.map((s) => renderCard(s))}</div>
            </section>
          );
        })}
      <button className="btn blue" onClick={onRandom}>
        <DiceIcon size={24} /> Náhodná situace
      </button>
      <div className="numbers">
        <span><b>112</b> — tísňová linka</span>
        <span><b>155</b> — záchranka</span>
        <span><b>150</b> — hasiči</span>
        <span><b>158</b> — policie</span>
      </div>
        </>
      )}
      {tab === "dalsi" && (
        <>
      <button type="button" className="menu-row" onClick={onWhichNumber}>
        <span className="menu-ico" aria-hidden="true">
          <IconTarget size={22} />
        </span>
        <span className="menu-text">
          Kdy volat které číslo
          <small className="menu-sub" style={{ fontSize: 17 }}>Obrázky situací podle čísel 150, 155, 158 a 112</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onLinkaBezpeci}>
        <span className="menu-ico" aria-hidden="true">
          <IconFamily size={22} />
        </span>
        <span className="menu-text">
          Jak mluvit s Linkou bezpečí
          <small className="menu-sub" style={{ fontSize: 17 }}>Trénink rozhovoru na 116 111 — zdarma, nonstop, anonymní</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onAddress}>
        <span className="menu-ico" aria-hidden="true">
          <IconHome size={22} />
        </span>
        <span className="menu-text">
          Nauč se svou adresu
          <small className="menu-sub" style={{ fontSize: 17 }}>Kvíz na adresu a nácvik „Najdi a řekni“</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onBadges}>
        <span className="menu-ico" aria-hidden="true">
          <IconStar size={22} />
        </span>
        <span className="menu-text">
          Moje odznaky
          <small className="menu-sub" style={{ fontSize: 17 }}>Co už umíš, a co ještě čeká</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onSpotDanger}>
        <span className="menu-ico" aria-hidden="true">
          <IconTarget size={22} />
        </span>
        <span className="menu-text">
          Najdi nebezpečí
          <small className="menu-sub" style={{ fontSize: 17 }}>Najdi na obrázku nebezpečná místa</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onDecisionStories}>
        <span className="menu-ico" aria-hidden="true">
          <IconBook size={22} />
        </span>
        <span className="menu-text">
          Rozhodovací příběhy
          <small className="menu-sub" style={{ fontSize: 17 }}>Rozhodni sám, co uděláš</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onSocialStories}>
        <span className="menu-ico" aria-hidden="true">
          <IconFamily size={22} />
        </span>
        <span className="menu-text">
          Sociální příběhy
          <small className="menu-sub" style={{ fontSize: 17 }}>Klidné příběhy krok za krokem</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onSongs}>
        <span className="menu-ico" aria-hidden="true">
          <IconMusic size={22} />
        </span>
        <span className="menu-text">
          Písničky se Samem
          <small className="menu-sub" style={{ fontSize: 17 }}>Hymna s čísly 150, 155, 158 a 112 a klidná písnička</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onColoring}>
        <span className="menu-ico" aria-hidden="true"><IconPalette size={22} /></span>
        <span className="menu-text">
          Vybarvování se Samem
          <small className="menu-sub" style={{ fontSize: 17 }}>Vybarvi obrázek a vytiskni si ho</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <h2 className="section-title">Nebo si povídej volně:</h2>
      {aiReady ? (
        <>
          <button className="btn blue" onClick={onFreeCall}>
            Volný hovor s AI dispečerem
          </button>
          <p className="hint-text">
            Povídej si s dispečerem volně, bez scénáře — píšeš nebo mluvíš a
            dispečer se ptá podle toho, co řekneš. Jen trénink — nikomu se
            doopravdy nevolá. AI může chybovat.
          </p>
        </>
      ) : (
        <div className="card" style={{ marginTop: 0 }}>
          <p style={{ marginTop: 0 }}>
            <b>Volný hovor s AI dispečerem</b> — povídej si s dispečerem
            volně, bez scénáře. {aiHint.replace("Volný hovor s AI — ", "")}.
          </p>
          <button className="btn ghost" onClick={onAiSettings}>
            Nastavit AI dispečera
          </button>
        </div>
      )}
        </>
      )}
    </>
  );
}
