import { IconBranch, IconFamily, IconMic, IconPhone, IconPin, IconSearch, IconSpeak } from "./MenuIcons";
import { FEATURE_DISABLED_MESSAGE, featureDisabledClassName } from "../lib/featureFlags";

/**
 * Další trénink (1.19.2, Jiří 13. 12. 2026): vlastní sekce
 * přímo na Domově, žádná záložka v Situacích. Jen tréninkové
 * aktivity ve skupinách s tematickými ikonami a barevnými
 * kartami; odznaky patří do Profilů, písničky a vybarvování
 * do Více (a na Domov).
 */
interface Props {
  aiReady: boolean;
  /** Přepínač správce (1.19.3): vypnutý volný hovor zešedne. */
  freeCallEnabled: boolean;
  aiHint: string;
  onFreeCall: () => void;
  onAiSettings: () => void;
  onAddress: () => void;
  onSpotDanger: () => void;
  onDecisionStories: () => void;
  onSocialStories: () => void;
  onWhichNumber: () => void;
  onLinkaBezpeci: () => void;
}

export default function MoreTrainingSection({ aiReady, freeCallEnabled, aiHint, onFreeCall, onAiSettings, onAddress, onSpotDanger, onDecisionStories, onSocialStories, onWhichNumber, onLinkaBezpeci }: Props) {
  return (
    <section aria-label="Další trénink">
      <h3 className="home-section-title">Další trénink</h3>
  <div className="train-more">
    {/* Jen tréninkové aktivity (Jiří 13. 12. 2026): odznaky
        patří do Profilů, písničky a vybarvování do Více
        (a na Domov). Tady zůstává jen cvičení. */}
    {[
      {
        title: "Volání a pomoc",
        cards: [
          {
            id: "which-number", accent: "sky", icon: <IconPhone size={30} />,
            title: "Kdy volat které číslo",
            sub: "Obrázky situací podle čísel 150, 155, 158 a 112",
            onClick: onWhichNumber,
          },
          {
            id: "linka", accent: "lilac", icon: <IconSpeak size={30} />,
            title: "Jak mluvit s Linkou bezpečí",
            sub: "Trénink rozhovoru na 116 111 — zdarma, nonstop, anonymní",
            onClick: onLinkaBezpeci,
          },
        ],
      },
      {
        title: "Poznej a pamatuj si",
        cards: [
          {
            id: "address", accent: "coral", icon: <IconPin size={30} />,
            title: "Nauč se svou adresu",
            sub: "Kvíz na adresu a nácvik „Najdi a řekni“",
            onClick: onAddress,
          },
          {
            id: "spot-danger", accent: "sun", icon: <IconSearch size={30} />,
            title: "Najdi nebezpečí",
            sub: "Najdi na obrázku nebezpečná místa",
            onClick: onSpotDanger,
          },
        ],
      },
      {
        title: "Příběhy",
        cards: [
          {
            id: "decision", accent: "blue", icon: <IconBranch size={30} />,
            title: "Rozhodovací příběhy",
            sub: "Rozhodni sám, co uděláš",
            onClick: onDecisionStories,
          },
          {
            id: "social", accent: "sky", icon: <IconFamily size={30} />,
            title: "Sociální příběhy",
            sub: "Klidné příběhy krok za krokem",
            onClick: onSocialStories,
          },
        ],
      },
    ].map((group) => (
      <div key={group.title} className="train-group">
        <h2 className="train-group-title">{group.title}</h2>
        <div className="train-grid">
          {group.cards.map((card) => (
            <button
              key={card.id}
              type="button"
              className={`train-card accent-${card.accent}`}
              onClick={card.onClick}
            >
              <span className="train-card-ico" aria-hidden="true">{card.icon}</span>
              <span className="train-card-text">
                <span className="train-card-title">{card.title}</span>
                <small className="train-card-sub">{card.sub}</small>
              </span>
              <span className="chev" aria-hidden="true">›</span>
            </button>
          ))}
        </div>
      </div>
    ))}
    <div className="train-group">
      <h2 className="train-group-title">Nebo si povídej volně:</h2>
      <div className={`train-freecall ${featureDisabledClassName(freeCallEnabled)}`.trim()}>
        <span className="train-card-ico" aria-hidden="true">
          <IconMic size={30} />
        </span>
        <div className="train-freecall-text">
          <p className="train-card-title">Volný hovor s AI dispečerem</p>
          <p
            className={`train-card-sub${!freeCallEnabled ? " feature-disabled-note" : ""}`}
            id={!freeCallEnabled ? "train-freecall-disabled" : undefined}
          >
            {!freeCallEnabled
              ? FEATURE_DISABLED_MESSAGE
              : aiReady
                ? "Povídej si s dispečerem volně, bez scénáře — píšeš nebo mluvíš a dispečer se ptá podle toho, co řekneš. Jen trénink — nikomu se doopravdy nevolá. AI může chybovat."
                : `Povídej si s dispečerem volně, bez scénáře. ${aiHint.replace("Volný hovor s AI — ", "")}.`}
          </p>
          {!freeCallEnabled ? (
            <button
              type="button"
              className="btn ghost feature-disabled"
              disabled
              aria-disabled="true"
              aria-describedby="train-freecall-disabled"
            >
              Volný hovor s AI dispečerem
            </button>
          ) : aiReady ? (
            <button className="btn blue" onClick={onFreeCall}>
              Volný hovor s AI dispečerem
            </button>
          ) : (
            <button className="btn ghost" onClick={onAiSettings}>
              Nastavit AI dispečera
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
    </section>
  );
}
