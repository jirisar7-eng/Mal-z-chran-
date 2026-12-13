import { useEffect, useState } from "react";
import {
  applyTheme,
  builtInAsCustom,
  clampUiScale,
  matchingPreset,
  PRESETS,
  resolveMode,
  UI_SCALE_MIN,
  UI_SCALE_STEP,
  uiScaleMaxForWidth,
  withMode,
} from "../lib/theme";
import type { ThemeSettings } from "../lib/theme";
import ThemeEditor from "./ThemeEditor";

interface Props {
  value: ThemeSettings;
  onChange: (theme: ThemeSettings) => void;
}

const MODES: { id: ThemeSettings["mode"]; label: string }[] = [
  { id: "light", label: "☀️ Světlý" },
  { id: "dark", label: "🌙 Tmavý" },
  { id: "system", label: "📱 Podle systému" },
];

export default function ThemeSettings({ value, onChange }: Props) {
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
  const effective = value.custom ?? builtInAsCustom(resolved);
  const activePreset = matchingPreset(value);

  return (
    <div>
      <h3 style={{ marginTop: 24 }}>🎨 Vzhled</h3>
      <p className="sub">
        Rozložení a chování aplikace zůstává v obou režimech stejné.
      </p>
      <label>Motiv</label>
      <div className="theme-modes">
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
        Tmavý režim má velmi tmavé pozadí — šetří oči i baterii. „Podle
        systému" se řídí nastavením telefonu. Přepnutí motivu vrátí
        vestavěné barvy zvoleného režimu.
      </p>
      <label>Předvolby barev</label>
      <div className="theme-modes">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`theme-mode${activePreset === p.id ? " selected" : ""}`}
            aria-pressed={activePreset === p.id}
            onClick={() => {
              const next = { ...p.theme, textSize: value.textSize, uiScale: value.uiScale };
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
          const next = { ...value, custom: colors };
          onChange(next);
          applyTheme(document.documentElement, next);
        }}
        onReset={() => {
          const next = { ...value, custom: null };
          onChange(next);
          applyTheme(document.documentElement, next);
        }}
      />
      <label style={{ marginTop: 16 }}>Velikost textu</label>
      <div className="theme-modes">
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
    </div>
  );
}
