import { ACCESS_LABELS } from "../types";
import type { AccessInfo } from "../types";
import { IconCard, IconHealth } from "./MenuIcons";

export interface CrisisCardForm {
  placeNote: string;
  accessState: AccessInfo["state"];
  accessNote: string;
  adultsAtHome: string;
  closeContact: string;
  healthNotes: string;
  healthNotesAllowed: boolean;
}

interface Props {
  value: CrisisCardForm;
  onChange: (patch: Partial<CrisisCardForm>) => void;
}

/**
 * Pole pro krizovou kartu „Tahák" v nastavení pro rodiče.
 * Údaje se ukážou jen na kartě v tomto telefonu, nikam se neposílají.
 * Když se opt-in zdravotních poznámek vypne, text poznámek se smaže.
 */
export default function CrisisCardSettings({ value, onChange }: Props) {
  return (
    <>
      <h3 style={{ marginTop: 24 }}><IconCard size={20} /> Krizová karta „Tahák"</h3>
      <p className="sub">
        Údaje z taháku se ukážou jen na kartě v tomto telefonu. Nikam se
        neposílají — ani do AI dispečera. Prázdné položky se na kartě vůbec
        neobjeví.
      </p>
      <label htmlFor="set-placenote">Upřesnění místa pro záchranáře</label>
      <input
        type="text"
        id="set-placenote"
        value={value.placeNote}
        onChange={(e) => onChange({ placeNote: e.target.value })}
        placeholder="např. modrý dům za zatáčkou, u lesa"
      />
      <label htmlFor="set-access">Jak se dostat dovnitř</label>
      <select
        id="set-access"
        value={value.accessState}
        onChange={(e) => onChange({ accessState: e.target.value as AccessInfo["state"] })}
        className="select"
      >
        {(Object.keys(ACCESS_LABELS) as AccessInfo["state"][]).map((key) => (
          <option key={key} value={key}>
            {ACCESS_LABELS[key]}
          </option>
        ))}
      </select>
      <label htmlFor="set-accessnote">Poznámka k přístupu</label>
      <input
        type="text"
        id="set-accessnote"
        value={value.accessNote}
        onChange={(e) => onChange({ accessNote: e.target.value })}
        placeholder="např. pes na zahradě, kód branky"
      />
      <label htmlFor="set-adults">Dospělí v domácnosti</label>
      <input
        type="text"
        id="set-adults"
        value={value.adultsAtHome}
        onChange={(e) => onChange({ adultsAtHome: e.target.value })}
        placeholder="např. jména dospělých doma"
      />
      <label htmlFor="set-contact">Kontakt na blízkého dospělého</label>
      <input
        type="text"
        id="set-contact"
        value={value.closeContact}
        onChange={(e) => onChange({ closeContact: e.target.value })}
        placeholder="např. jméno a telefon blízkého dospělého"
      />
      <div className="row">
        <button
          className={`toggle${value.healthNotesAllowed ? " on" : ""}`}
          role="switch"
          aria-checked={value.healthNotesAllowed}
          aria-label="Zdravotní poznámky na taháku"
          onClick={() =>
            onChange({
              healthNotesAllowed: !value.healthNotesAllowed,
              healthNotes: value.healthNotesAllowed ? "" : value.healthNotes,
            })
          }
        />
        <span><IconHealth size={18} /> Ukazovat zdravotní poznámky na taháku</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Zdravotní poznámky se ukážou jen na taháku v tomto telefonu. Nikam se
        neposílají. Když povolení vypnete, text poznámek se smaže.
      </p>
      {value.healthNotesAllowed && (
        <>
          <label htmlFor="set-health">Zdravotní poznámky</label>
          <input
            type="text"
            id="set-health"
            value={value.healthNotes}
            onChange={(e) => onChange({ healthNotes: e.target.value })}
            placeholder="např. alergie na ořechy, astma"
          />
        </>
      )}
    </>
  );
}
