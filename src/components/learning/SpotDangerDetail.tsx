import { assetUrl } from "../../lib/assetUrl";
import { useState } from "react";
import type { SpotDangerScene } from "../../data/learning185";
import { spotChoices, spotImage } from "../../data/spotDangerChoices";
import type { SpotChoice } from "../../data/spotDangerChoices";

interface Props {
  scene: SpotDangerScene;
  onBack: () => void;
}

/**
 * Detail scény „Najdi nebezpečí" (1.18.5; přepracováno 1.18.9,
 * opraveno 1.18.10 po retestu): obrázek je ilustrace prostředí
 * bez klikacích značek — značky v mřížce neseděly na předmětech.
 * 4 nebezpečná místa a 4 bezpečné věci jako textové volby — dítě
 * musí rozlišovat, ne jen odklikávat. Špatná volba laskavě vysvětlí, že
 * věc je bezpečná, a hledá se dál. Žádné časové omezení,
 * žádné hodnocení hvězdičkami.
 */
export default function SpotDangerDetail({ scene, onBack }: Props) {
  const choices = spotChoices(scene);
  const [found, setFound] = useState<string[]>([]);
  const [open, setOpen] = useState<SpotChoice | null>(null);
  const allFound = found.length === scene.spots.length;
  const tap = (choice: SpotChoice) => {
    setOpen(choice);
    if (choice.danger && !found.includes(choice.label)) {
      setFound([...found, choice.label]);
    }
  };

  return (
    <div>
      <h2>
        {scene.id} — {scene.title}
      </h2>
      <p className="sub">{scene.environment}</p>
      <div className="card" style={{ marginTop: 0 }}>
        <div className="spot-stage">
          <img
            className="spot-img"
            src={assetUrl(spotImage(scene))}
            alt={`Ilustrace prostředí: ${scene.environment}`}
          />
        </div>
        <p className="hint-text" style={{ marginBottom: 0 }}>
          Obrázek ukazuje prostředí. Nebezpečí hledej v možnostech pod ním.
        </p>
      </div>
      <p>
        Najdi 4 nebezpečná místa. Vyber z možností pod obrázkem.
        Ne všechno je nebezpečné.
      </p>
      <p className="hint-text">
        Našel jsi {found.length} ze {scene.spots.length}. Nikam nespěcháme.
      </p>
      {open && (
        <div className="card" style={{ marginTop: 0 }} aria-live="polite">
          <p style={{ margin: 0 }}>
            <b>{open.label}:</b> {open.text}
          </p>
        </div>
      )}
      <div className="path">
        {choices.map((choice) => {
          const isFound = choice.danger && found.includes(choice.label);
          return (
            <button
              key={choice.label}
              type="button"
              className="scen"
              aria-pressed={isFound}
              onClick={() => tap(choice)}
            >
              <span className="scen-text">
                <span className="scen-title">
                  {isFound ? "✓ " : ""}
                  {choice.label}
                </span>
              </span>
              <span className="chev" aria-hidden="true">›</span>
            </button>
          );
        })}
      </div>
      {allFound && (
        <div className="card">
          <p style={{ marginTop: 0 }}>
            <b>Zvládl jsi to, nebezpečí bys poznal.</b>
          </p>
          <p style={{ marginBottom: 0 }}>
            Našel jsi všechna 4 nebezpečná místa. Když něco takového
            uvidíš doopravdy, nedotýkej se toho, odejdi a zavolej dospělého.
          </p>
        </div>
      )}
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na seznam
      </button>
    </div>
  );
}
