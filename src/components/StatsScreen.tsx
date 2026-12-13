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
import { IconTarget } from "./MenuIcons";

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
      <h2><IconTarget size={24} /> Statistiky</h2>
      <p className="sub">Kolik se trénuje — anonymně, bez jmen a adres.</p>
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
            {typeof summary.uniqueToday === "number" && (
              <li>Unikátních připojení dnes: {summary.uniqueToday}</li>
            )}
          </ul>
          {summary.uniqueLast7Days && summary.uniqueLast7Days.length > 0 && (
            <div>
              <h3>Unikátní připojení za posledních 7 dnů</h3>
              <ul>
                {summary.uniqueLast7Days.map((row) => (
                  <li key={row.day}>
                    {new Date(`${row.day}T12:00:00`).toLocaleDateString("cs-CZ", {
                      day: "numeric",
                      month: "numeric",
                    })}{" "}
                    — {row.uniqueVisitors} unikátních připojení
                  </li>
                ))}
              </ul>
              <p className="hint-text">
                Unikátní připojení není počet lidí: domácnost nebo škola za
                jednou IP adresou se počítá jako jedno připojení a jeden
                člověk může přijít z více připojení, například z mobilních
                dat a z domácí wifi. Počítají se jen návštěvy se souhlasem
                s unikátním připojením, takže číslo je dolní odhad skutečné
                návštěvnosti. Součet jednotlivých dnů není počet
                unikátních připojení za týden.
              </p>
            </div>
          )}
          {summary.bySource && summary.bySource.length > 0 && (
            <div>
              <h3>Odkud návštěvníci přišli</h3>
              <ul>
                {summary.bySource.map((row) => (
                  <li key={row.source}>
                    {row.source === "direct" ? "Přímá návštěva" : row.source} — {row.visits} návštěv
                  </li>
                ))}
              </ul>
            </div>
          )}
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

      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Co se odesílá a jak se počítá</summary>
        <p className="hint-text">
        Co se odesílá: jen typ události (návštěva, zahájení a dokončení
        tréninku, stažení APK), id situace, verze aplikace a u návštěvy
        anonymní zdroj (doména odkazující stránky a UTM parametry).
        Tyto souhrnné anonymní počty se počítají u všech bez souhlasu,
        bez cookies a bez ukládání IP adresy. Žádná jména, adresy,
        telefony, e-maily ani údaje, podle kterých by šlo někoho
        poznat. Jen se souhlasem rodiče se navíc pro denní počet
        unikátních připojení z IP adresy návštěvy spočítá
        jednosměrný otisk — IP se neukládá a otisk se do 48 hodin smaže, zůstane
        jen číslo za den. Souhlas jde kdykoli změnit v nastavení
        Soukromí a data (Unikátní připojení); odmítnutí zastaví jen
        otisk IP, anonymní součty běží dál. Události se na serveru
        uchovávají nejvýš 2 roky. Lokální počítadlo na tomto zařízení
        běží dál a nikam nejde.
              </p>
      </details>

      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
