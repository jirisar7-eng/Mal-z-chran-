import { applyTheme, builtInAsCustom, matchingPreset, PRESETS, resolveMode } from "../lib/theme";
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
  const resolved = resolveMode(value.mode);
  const effective = value.custom ?? builtInAsCustom(resolved);
  const activePreset = matchingPreset(value);

  return (
    <div>
      <h3 style={{ marginTop: 24 }}>🎨 Vzhled</h3>
      <p className="sub">
        Motiv a velikost textu se ukládají pro toto dítě. Rozložení a chování
        aplikace zůstává v obou režimech stejné.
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
              const next = { ...value, mode: m.id };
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
        systému" se řídí nastavením telefonu.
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
              const next = { ...p.theme, textSize: value.textSize };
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
    </div>
  );
}
