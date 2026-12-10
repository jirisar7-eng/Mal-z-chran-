interface Props {
  /** Dítě odešle záchrannou větu dispečerovi (nepočítá se jako chyba). */
  onSaySentence: () => void;
  /** Zpátky k otázce hovoru (hovor se nepřeruší). */
  onBack: () => void;
}

/** Věta, kterou dítě může dispečerovi říct, když se bojí (záchranná brzda). */
export const FEAR_SENTENCE = "Bojím se. Můžete mi prosím pomalu říct, co mám dělat?";
export const FEAR_REPLY =
  "To je v pořádku, bát se můžeš. Zůstaň na lince, pomůžu ti krok za krokem.";

/**
 * Záchranná brzda „Bojím se" (1.18.2) — stejný vzor jako
 * RescueCard („Nevím, co říct"): klidná karta uvnitř hovoru,
 * ne vyskakovací okno. Použití se nepočítá jako chyba, neubírá
 * hvězdičku, krok se neposouvá — dítě pak odpoví samo.
 * Texty přesně podle rozhodnutí Jiřího 10. 12. 2026, bez emoji.
 */
export default function FearCard({ onSaySentence, onBack }: Props) {
  return (
    <div className="rescue-card">
      <h3>To je v pořádku, bát se můžeš.</h3>
      <p>
        Zastav se. Nadechni se. Tohle je jen trénink, nic se doopravdy
        neděje. Jsi statečný/á, že trénuješ.
      </p>
      <p>
        Můžeš říct: <b>„{FEAR_SENTENCE}"</b> Dispečer ti pomůže.
      </p>
      <button className="btn" onClick={onSaySentence}>
        Říct dispečerovi: „{FEAR_SENTENCE}"
      </button>
      <button className="btn ghost" onClick={onBack}>
        Zpátky k hovoru
      </button>
    </div>
  );
}
