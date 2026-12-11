import { useState } from "react";
import type { SpotDangerScene } from "../../data/learning185";
import { REVIEW_LABELS } from "../../data/learning185";
import ReviewBadge from "./ReviewBadge";
import SpotDangerArt from "./SpotDangerArt";

interface Props {
  scene: SpotDangerScene;
  onBack: () => void;
}

/**
 * Detail scény „Najdi nebezpečí" (1.18.5): obrázek, 4 nebezpečná
 * místa jako tlačítka. Ťuknutí na místo ukáže, proč je nebezpečné
 * a co má dítě udělat. Když dítě najde všechna 4, přijde shrnutí
 * s pochvalou v podmiňovacím způsobu. Žádné časové omezení,
 * žádné hodnocení hvězdičkami.
 */
export default function SpotDangerDetail({ scene, onBack }: Props) {
  const [found, setFound] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const allFound = found.length === scene.spots.length;

  const tap = (label: string) => {
    setOpen(label);
    if (!found.includes(label)) setFound([...found, label]);
  };

  return (
    <div>
      <h2>
        {scene.id} — {scene.title}
      </h2>
      <p className="sub">{scene.environment}</p>
      {scene.review.length > 0 && (
        <p>
          <ReviewBadge />{" "}
          <small>
            ({scene.review.map((r) => REVIEW_LABELS[r]).join(", ")})
          </small>
        </p>
      )}
      <div className="card" style={{ marginTop: 0 }}>
        <SpotDangerArt environment={scene.environment} description={scene.illustration} large />
        <p className="hint-text" style={{ marginBottom: 0 }}>
          {scene.illustration}
        </p>
      </div>
      <p>
        Najdi 4 nebezpečná místa. Ťukni na místo, které je nebezpečné.
      </p>
      <p className="hint-text">
        Našel jsi {found.length} ze {scene.spots.length}. Nikam nespěcháme.
      </p>
      <div className="path">
        {scene.spots.map((spot) => {
          const isFound = found.includes(spot.label);
          const isOpen = open === spot.label;
          return (
            <div key={spot.label}>
              <button
                type="button"
                className="scen"
                aria-pressed={isFound}
                onClick={() => tap(spot.label)}
              >
                <span className="scen-text">
                  <span className="scen-title">
                    {isFound ? "✓ " : ""}
                    {spot.label}
                  </span>
                </span>
                <span className="chev" aria-hidden="true">›</span>
              </button>
              {isOpen && (
                <div className="card" style={{ marginTop: 0 }}>
                  <p style={{ margin: 0 }}>
                    <b>{spot.label}:</b> {spot.text}
                  </p>
                </div>
              )}
            </div>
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
