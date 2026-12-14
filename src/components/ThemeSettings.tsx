import { useEffect, useState } from "react";
import {
  applyTheme,
  builtInAsCustom,
  clampUiScale,
  COLOR_SCHEMES,
  DARK_COLORS,
  LIGHT_COLORS,
  matchingPreset,
  PRESETS,
  resolveMode,
  UI_SCALE_MIN,
  UI_SCALE_STEP,
  uiScaleMaxForWidth,
  withColorScheme,
  withCustomColors,
  withMode,
} from "../lib/theme";
import type { ThemeSettings } from "../lib/theme";
import ThemeEditor from "./ThemeEditor";
import { IconPalette } from "./MenuIcons";

interface Props {
  value: ThemeSettings;
  onChange: (theme: ThemeSettings) => void;
  /** Jazyk aplikace pro názvy barevných provedení (1.18.21). */
  language?: "cs" | "sk";
}

const MODES: { id: ThemeSettings["mode"]; label: string }[] = [
  { id: "light", label: "Světlý" },
  { id: "dark", label: "Tmavý" },
  { id: "system", label: "Podle systému" },
];

export default function ThemeSettings({ value, onChange, language = "cs" }: Props) {
  /* Posuvník velikosti prvků (1.18.19): největší hodnota podle
     šířky displeje — malý mobil 115 %, tablet/desktop 125 %. */
  const [uiScaleMax, setUiScaleMax] = useState(() =>
    uiScaleMaxForWidth(typeof window === "undefined" ? 1024 : window.innerWidth),
  );
  useEffect(() => {
    const onResize = () => setUiScaleMax(uiScaleMaxForWidth(window.innerWidth));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const uiScale = clampUiScale(value.uiScale, uiScaleMax);
  const resolved = resolveMode(value.mode);
  const effective = value.custom ?? builtInAsCustom(resolved, value.colorScheme);
  const activePreset = matchingPreset(value);

  return (
    <div>
      <h3 style={{ marginTop: 0 }}><IconPalette size={20} /> Vzhled</h3>
      <p className="sub">
        Změna se hned ukáže i uloží pro toto dítě. Rozložení a chování aplikace zůstává v obou režimech stejné.
      </p>
      <span className="group-label" id="theme-mode-label">Motiv</span>
      <div className="theme-modes" role="group" aria-labelledby="theme-mode-label">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`theme-mode${value.mode === m.id ? " selected" : ""}`}
            aria-pressed={value.mode === m.id}
            onClick={() => {
              // Přepnutí režimu ruší vlastní barvy (1.18.20) — jinak
              // inline proměnné paletu přebíjely a přepínač neměl
              // viditelný účinek.
              const next = withMode(value, m.id);
              onChange(next);
              applyTheme(document.documentElement, next);
            }}
          >
            {m.label}
          </button>
        ))}
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        „Podle systému" se řídí nastavením telefonu. Přepnutí motivu
        vrátí vestavěné barvy, provedení zůstává.
      </p>

      <span className="group-label" id="theme-scheme-label">Barevné provedení</span>
      <div className="scheme-grid" role="group" aria-labelledby="theme-scheme-label">
        {COLOR_SCHEMES.map((scheme) => {
          const k = resolved === "dark" ? scheme.dark : scheme.light;
          const selected = value.colorScheme === scheme.id && value.custom === null;
          return (
            <button
              key={scheme.id}
              type="button"
              className={`scheme-tile${selected ? " selected" : ""}`}
              aria-pressed={selected}
              onClick={() => {
                // Výběr provedení ruší vlastní barvy (1.18.21),
                // režim Světlý/Tmavý/Podle systému zůstává.
                const next = withColorScheme(value, scheme.id);
                onChange(next);
                applyTheme(document.documentElement, next);
              }}
            >
              <span className="scheme-swatch" aria-hidden="true">
                <span style={{ background: k.bg }} />
                <span style={{ background: k.primary }} />
                <span style={{ background: k.accent }} />
              </span>
              <span data-no-translate>{language === "sk" ? scheme.labelSk : scheme.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          className={`scheme-tile${value.colorScheme === null && value.custom === null ? " selected" : ""}`}
          aria-pressed={value.colorScheme === null && value.custom === null}
          onClick={() => {
            const next = withColorScheme(value, null);
            onChange(next);
            applyTheme(document.documentElement, next);
          }}
        >
          <span className="scheme-swatch" aria-hidden="true">
            <span style={{ background: (resolved === "dark" ? DARK_COLORS : LIGHT_COLORS).bg }} />
            <span style={{ background: (resolved === "dark" ? DARK_COLORS : LIGHT_COLORS).blue }} />
            <span style={{ background: (resolved === "dark" ? DARK_COLORS : LIGHT_COLORS).accent }} />
          </span>
          <span data-no-translate>{language === "sk" ? "Pôvodná zelená" : "Původní zelená"}</span>
        </button>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Každé provedení má světlou i tmavou variantu. Černá OLED
        provedení mají pravé černé pozadí a zapnou tmavý režim.
      </p>
      <div className="row" style={{ marginTop: 16 }}>
        <button
          type="button"
          className={`toggle${value.autoThematic !== false ? " on" : ""}`}
          role="switch"
          aria-checked={value.autoThematic !== false}
          aria-label="Automatický tematický vzhled"
          onClick={() => onChange({ ...value, autoThematic: value.autoThematic === false })}
        />
        <span>Automatický tematický vzhled</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Vzhled se jemně přizpůsobí tomu, co se právě učíte, a režimu profilu. Vypnutím zůstane přesně vaše zvolené barevné provedení. Vlastní barvy mají vždy přednost a nic nebliká.
      </p>
      <span className="group-label" id="theme-textsize-label" style={{ marginTop: 16 }}>Velikost textu</span>
      <div className="theme-modes" role="group" aria-labelledby="theme-textsize-label">
        <button
          type="button"
          className={`theme-mode${value.textSize === "normal" ? " selected" : ""}`}
          aria-pressed={value.textSize === "normal"}
          onClick={() => {
            const next = { ...value, textSize: "normal" as const };
            onChange(next);
            applyTheme(document.documentElement, next);
          }}
        >
          Normální
        </button>
        <button
          type="button"
          className={`theme-mode${value.textSize === "large" ? " selected" : ""}`}
          aria-pressed={value.textSize === "large"}
          onClick={() => {
            const next = { ...value, textSize: "large" as const };
            onChange(next);
            applyTheme(document.documentElement, next);
          }}
        >
          Větší
        </button>
      </div>
      <label htmlFor="ui-scale" style={{ marginTop: 16 }}>Velikost prvků</label>
      <div className="ui-scale-row">
        <span className="ui-scale-end">Nejmenší</span>
        <input
          id="ui-scale"
          type="range"
          className="ui-scale-slider"
          min={UI_SCALE_MIN}
          max={uiScaleMax}
          step={UI_SCALE_STEP}
          value={uiScale}
          aria-label="Velikost prvků"
          aria-valuetext={`${uiScale} %`}
          onChange={(e) => {
            const next = { ...value, uiScale: clampUiScale(Number(e.target.value), uiScaleMax) };
            onChange(next);
            applyTheme(document.documentElement, next);
          }}
        />
        <span className="ui-scale-end">Větší</span>
        <span className="ui-scale-value">{uiScale} %</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Velikost tlačítek a textu v rodičovské části a v menu, 100 % je
        kompaktní velikost. Změna se ukáže hned při posouvání. Trénink
        pro dítě zůstává vždycky velký.
      </p>
      <details className="song-lyrics" open={value.custom !== null} style={{ borderTop: "1px solid var(--border)", marginTop: 16 }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Vlastní barvy</summary>
      <span className="group-label" id="theme-preset-label">Předvolby barev</span>
      <div className="theme-modes" role="group" aria-labelledby="theme-preset-label">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`theme-mode${activePreset === p.id ? " selected" : ""}`}
            aria-pressed={activePreset === p.id}
            onClick={() => {
              const next = { ...p.theme, textSize: value.textSize, uiScale: value.uiScale, autoThematic: value.autoThematic };
              onChange(next);
              applyTheme(document.documentElement, next);
            }}
          >
            {p.label}
          </button>
        ))}
      </div>
      <ThemeEditor
        value={effective}
        isCustom={value.custom !== null}
        onChange={(colors) => {
          // Vlastní barvy ruší barevné provedení (1.18.21).
          const next = withCustomColors(value, colors);
          onChange(next);
          applyTheme(document.documentElement, next);
        }}
        onReset={() => {
          const next = withCustomColors(value, null);
          onChange(next);
          applyTheme(document.documentElement, next);
        }}
      />
      </details>
    </div>
  );
}
