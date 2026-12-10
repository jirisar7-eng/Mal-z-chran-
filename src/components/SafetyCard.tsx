import CategoryIcon from "./CategoryIcon";

interface Props {
  /** Bezpečnostní krok před voláním (např. „Jdi ven a zavři dveře."). */
  text: string;
  /** Potvrzení dítěte, že je v bezpečí — teprve pak se ukáže číselník. */
  onConfirm: () => void;
}

/** Bezpečnostní krok „Nejdřív bezpečí" před číselníkem (specifikace 4.5). */
export default function SafetyCard({ text, onConfirm }: Props) {
  return (
    <div className="safety-card">
      <h3>
        <CategoryIcon category="bezpecnost" size={22} />
        Nejdřív bezpečí
      </h3>
      <p>{text}</p>
      <button className="btn" onClick={onConfirm}>
        Jsem v bezpečí, chci volat
      </button>
    </div>
  );
}
