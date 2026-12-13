import { bestInkFor, checkTextContrast } from "../lib/theme";
import type { CustomColors } from "../lib/theme";

interface Props {
  /** Aktuálně platné barvy (vlastní, nebo vestavěná paleta jako výchozí bod). */
  value: CustomColors;
  /** true = rodič už barvy upravil (platí vlastní), false = vestavěná paleta. */
  isCustom: boolean;
  /** Změna jedné barvy — uloží se jako vlastní motiv. */
  onChange: (colors: CustomColors) => void;
  /** Vrátí vestavěnou paletu aktuálního režimu. */
  onReset: () => void;
}

const FIELDS: { key: keyof CustomColors; label: string }[] = [
  { key: "primary", label: "Hlavní barva" },
  { key: "accent", label: "Akcent (hvězdičky, Zavolat)" },
  { key: "bg", label: "Pozadí stránky" },
  { key: "surface", label: "Barva karet" },
  { key: "ink", label: "Barva textu" },
];

export default function ThemeEditor({ value, isCustom, onChange, onReset }: Props) {
  const contrast = checkTextContrast(value.bg, value.ink);
  const fixInk = () => onChange({ ...value, ink: bestInkFor(value.bg) });

  return (
    <div>
      <p className="hint-text" style={{ marginTop: 8 }}>
        {isCustom
          ? "Platí vaše vlastní barvy. Změna se hned ukáže i uloží. Přepnutí motivu nahoře vrátí vestavěné barvy."
          : "Zatím platí vestavěné barvy. Jakmile některou změníte, uloží se jako vlastní pro toto dítě."}
      </p>
      {FIELDS.map((f) => (
        <div className="color-row" key={f.key}>
          <label htmlFor={`color-${f.key}`}>{f.label}</label>
          <input
            type="color"
            id={`color-${f.key}`}
            value={value[f.key]}
            onChange={(e) => onChange({ ...value, [f.key]: e.target.value })}
          />
          <span className="color-hex">{value[f.key]}</span>
        </div>
      ))}
      {!contrast.ok && (
        <div className="hint bad" style={{ marginTop: 12 }}>
          <p>
            ⚠️ Text je na tomto pozadí hůře čitelný (kontrast{" "}
            {contrast.ratio.toFixed(1)}:1, dobrý je aspoň 4,5:1). Můžete to tak
            nechat, nebo barvu textu opravit.
          </p>
          <button type="button" className="btn ghost small" style={{ marginTop: 8 }} onClick={fixInk}>
            Opravit barvu textu
          </button>
        </div>
      )}
      {isCustom && (
        <button type="button" className="btn ghost small" style={{ marginTop: 12 }} onClick={onReset}>
          ↩️ Obnovit výchozí barvy
        </button>
      )}
    </div>
  );
}
