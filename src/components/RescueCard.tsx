interface Props {
  /** Dítě odešle záchrannou větu dispečerovi (nepočítá se jako chyba). */
  onSaySentence: () => void;
  /** Zpátky k otázce hovoru (hovor se nepřeruší). */
  onBack: () => void;
}

/** Věta, kterou dítě může dispečerovi říct, když zamrzne (záchranná brzda). */
export const RESCUE_SENTENCE = "Nevím, co se stalo, ale potřebuju pomoc.";
export const RESCUE_REPLY =
  "To je v pořádku. Nemusíš to zvládnout dokonale. Řekni mi, co vidíš — pomůžu ti.";

/**
 * Záchranná brzda „Nevím, co říct" — klidná karta uvnitř hovoru,
 * ne vyskakovací okno. Použití se nepočítá jako chyba.
 */
export default function RescueCard({ onSaySentence, onBack }: Props) {
  return (
    <div className="rescue-card">
      <h3>😟 To je v pořádku, nic se neděje.</h3>
      <p>
        Zastav se. Nadechni se. Nemusíš to zvládnout dokonale. Stačí
        zvednout telefon a říct, co vidíš.
      </p>
      <p>
        Můžeš říct: <b>„{RESCUE_SENTENCE}"</b> Dispečer ti pomůže.
      </p>
      <button className="btn" onClick={onSaySentence}>
        Říct dispečerovi: „{RESCUE_SENTENCE}"
      </button>
      <button className="btn ghost" onClick={onBack}>
        Zpátky k hovoru
      </button>
    </div>
  );
}
