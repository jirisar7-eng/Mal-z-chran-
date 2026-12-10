import { homeAddress } from "../lib/storage";
import { ACCESS_LABELS } from "../types";
import type { Settings } from "../types";

/**
 * Krizová karta „Tahák" — pohled na data z nastavení, nikde se neukládá
 * zvlášť. Zobrazí jen vyplněné položky; prázdné se nevypisují.
 * Tísňová čísla jsou jen text k přečtení, nikdy klikací odkaz na volání.
 */
export default function CrisisCardContent({ settings }: { settings: Settings }) {
  const hasAddress = Boolean(settings.street && settings.houseNumber && settings.city);
  const age = settings.childAge !== null && settings.childAge !== undefined ? settings.childAge : null;
  const accessNote = settings.access?.note?.trim();
  const accessText =
    settings.access && settings.access.state !== "neuvedeno"
      ? `${ACCESS_LABELS[settings.access.state]}${accessNote ? ` — ${accessNote}` : ""}`
      : "";

  const rows: { icon: string; label: string; value: string }[] = [];
  if (hasAddress) {
    rows.push({
      icon: "📍",
      label: "Kde jsem",
      value: homeAddress(settings) + (settings.placeNote?.trim() ? ` (${settings.placeNote.trim()})` : ""),
    });
  }
  if (settings.childName?.trim() || age !== null) {
    rows.push({
      icon: "🧒",
      label: "Kdo jsem",
      value: `${settings.childName?.trim() ?? ""}${settings.childName?.trim() && age !== null ? ", " : ""}${age !== null ? `${age} let` : ""}`,
    });
  }
  if (settings.adultsAtHome?.trim()) {
    rows.push({ icon: "👨‍👩‍👧", label: "Dospělí doma", value: settings.adultsAtHome.trim() });
  }
  if (accessText) {
    rows.push({ icon: "🔑", label: "Jak se dostat dovnitř", value: accessText });
  }
  if (settings.healthNotesAllowed && settings.healthNotes?.trim()) {
    rows.push({ icon: "💊", label: "Zdravotní poznámky", value: settings.healthNotes.trim() });
  }
  if (settings.closeContact?.trim()) {
    rows.push({ icon: "📞", label: "Kontakt na blízkého", value: settings.closeContact.trim() });
  }

  return (
    <div>
      {rows.length === 0 && (
        <div className="hint">
          Tahák je zatím prázdný. Rodič ho vyplní v Nastavení pro rodiče — jméno
          a adresa dítěte, přístup do domu a další údaje.
        </div>
      )}
      {rows.map((row) => (
        <div key={row.label} className="crisis-row">
          <span className="crisis-ico">{row.icon}</span>
          <span className="crisis-text">
            <span className="crisis-label">{row.label}:</span>{" "}
            <span className="crisis-value">{row.value}</span>
          </span>
        </div>
      ))}
      <div className="crisis-numbers">
        <div className="crisis-numbers-title">Tísňová čísla</div>
        <div className="numbers">
          <span><b>155</b> — záchranka</span>
          <span><b>150</b> — hasiči</span>
          <span><b>158</b> — policie</span>
          <span><b>112</b> — tísňová linka</span>
        </div>
        <p className="hint-text">
          Čísla jsou tu jen k přečtení. Když se něco stane doopravdy, vytoč je
          na telefonu — ideálně s dospělým.
        </p>
      </div>
    </div>
  );
}
