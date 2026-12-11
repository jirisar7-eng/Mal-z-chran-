/**
 * Veřejná stránka statistik (1.15.0) — souhrny tréninku.
 *
 * Když je backend dostupný, ukáže souhrn ze všech zařízení
 * (GET /api/stats/summary). Když není, ukáže lokální počítadla
 * tohoto zařízení a poctivě to napíše. Všechno anonymní — žádné
 * jména, adresy ani údaje o dětech.
 */

import { useEffect, useState } from "react";
import { fetchStatsSummary, loadLocalStats } from "../lib/stats";
import type { LocalStats, StatsSummary } from "../lib/stats";
import { SCENARIOS } from "../data/scenarios";

interface Props {
  onBack: () => void;
}

export default function StatsScreen({ onBack }: Props) {
  const [summary, setSummary] = useState<StatsSummary | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [local] = useState<LocalStats>(() => loadLocalStats());

  useEffect(() => {
    let alive = true;
    void fetchStatsSummary().then((result) => {
      if (!alive) return;
      setSummary(result);
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const scenarioTitle = (id: string): string =>
    SCENARIOS.find((s) => s.id === id)?.title ?? id;

  return (
    <div className="card help">
      <h2>📊 Statistiky</h2>
      <p className="sub">Kolik se trénuje — anonymně, bez jmen a adres.</p>
      <p className="hint-text">
        Co se odesílá: jen typ události (návštěva, zahájení a dokončení
        tréninku, stažení APK), id situace a verze aplikace. Žádná jména,
        adresy, telefony, e-maily ani údaje, podle kterých by šlo někoho
        poznat. Události se na serveru uchovávají nejvýš 2 roky. Odesílání
        jde vypnout v nastavení (Anonymní statistiky) — pak se neodešle
        nic, ani dřív uložená fronta. Lokální počítadlo na tomto zařízení
        běží dál a nikam nejde.
      </p>

      {!loaded && <p>Načítám statistiky…</p>}

      {loaded && summary && (
        <div>
          <p>
            Souhrnné anonymní údaje ze všech zařízení. Aktualizováno{" "}
            {new Date(summary.updatedAt).toLocaleString("cs-CZ", { timeZone: "Europe/Prague" })} (čas Europe/Prague).
          </p>
          <ul>
            <li>Návštěv: {summary.visits}</li>
            <li>Zahájených tréninků: {summary.trainingsStarted}</li>
            <li>Dokončených tréninků: {summary.trainingsCompleted}</li>
            <li>Stažení aplikace pro Android: {summary.apkDownloads}</li>
          </ul>
          {summary.byScenario.length > 0 && (
            <div>
              <h3>Podle situace</h3>
              <ul>
                {summary.byScenario.map((row) => (
                  <li key={row.scenarioId}>
                    {scenarioTitle(row.scenarioId)} — zahájeno {row.started}, dokončeno{" "}
                    {row.completed}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {loaded && !summary && (
        <div>
          <p>
            Zatím jen z tohoto zařízení — souhrn ze všech zařízení se načte,
            až bude dostupný.
          </p>
          <ul>
            <li>Návštěv na tomto zařízení: {local.visits}</li>
            <li>Zahájených tréninků: {local.trainingsStarted}</li>
            <li>Dokončených tréninků: {local.trainingsCompleted}</li>
          </ul>
          {Object.keys(local.byScenario).length > 0 && (
            <div>
              <h3>Podle situace (toto zařízení)</h3>
              <ul>
                {Object.entries(local.byScenario).map(([id, row]) => (
                  <li key={id}>
                    {scenarioTitle(id)} — zahájeno {row.started}, dokončeno {row.completed}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p>
            Počítá se jen to, kolikrát se trénovalo — nic o tom, kdo trénoval.
          </p>
        </div>
      )}

      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
