import { useState } from "react";
import DeleteAllData from "../DeleteAllData";
import type { Settings } from "../../types";
import { readConsent, writeConsent } from "../../lib/consent";
import { IconLock } from "../MenuIcons";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
}

/**
 * Nastavení pro rodiče — Soukromí a data (1.15.5, dřív sekce
 * v jednom dlouhém nastavení). Právě jedno téma: co aplikace
 * odesílá (anonymní statistiky) a smazání všech dat.
 */
export default function SettingsPrivacy({ settings, onSave, onBack }: Props) {
  const [statsEnabled, setStatsEnabled] = useState(
    readConsent() === "accepted" || (readConsent() === null && (settings.statsEnabled ?? false)),
  );

  return (
    <div className="card">
      <h2><IconLock size={24} /> Soukromí a data</h2>
      <p className="sub">
        Co aplikace odesílá a jak všechna data smazat. Pokrok, nastavení
        a profily jinak zůstávají jen v tomto zařízení.
      </p>
      <div className="row">
        <button
          className={`toggle${statsEnabled ? " on" : ""}`}
          role="switch"
          aria-checked={statsEnabled}
          aria-label="Unikátní připojení (otisk IP)"
          onClick={() => setStatsEnabled((v) => !v)}
        />
        <span>Unikátní připojení (otisk IP)</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Anonymní součty běží všem bez souhlasu; otisk IP jen se souhlasem.
      </p>
      <details className="song-lyrics">
        <summary style={{ display: "list-item", padding: "14px 0" }}>Podrobnosti o statistikách a otisku IP</summary>
        <p className="hint-text" style={{ marginTop: 4 }}>
        Souhrnné anonymní statistiky běží všem bez souhlasu: aplikace
        pošle na náš server jen anonymní počty — typ události
        (návštěva, zahájení a dokončení tréninku, stažení APK), id
        situace, verzi aplikace a u návštěvy anonymní zdroj (doménu
        odkazující stránky a UTM parametry odkazu, bez cesty a bez
        identifikace osoby). Bez cookies a bez ukládání IP adresy;
        žádná jména, adresy ani údaje o dítěti. Tento přepínač je
        souhlas navíc jen s denním počtem unikátních připojení: když
        je zapnutý, server z IP adresy návštěvy spočítá jen
        jednosměrný otisk — IP se neukládá a otisk se do 48 hodin
        smaže, zůstane jen číslo za den (totéž jako cookies lišta;
        volba se pamatuje v nezbytné cookie mz_cookie_consent na
        12 měsíců). Výchozí je vypnuto. Když vypnete nebo souhlas
        odmítnete, anonymní součty běží dál, ale otisk IP se
        nepočítá. Události se na serveru uchovávají nejvýš 2 roky.
          Lokální počítadlo na tomto zařízení běží dál, to nikam nejde.
        </p>
      </details>

      <div className="row">
        <button
          className="toggle"
          role="switch"
          aria-checked={false}
          aria-label="Volání skutečné pomoci z aplikace"
          disabled
        />
        <span>Volání skutečné pomoci z aplikace</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Připraveno, zatím neaktivní. Dítě východ z tréninku neuvidí,
        zapnout ho zatím nejde a aplikace žádné skutečné číslo
        nevytočí ani neotevře dialer. Až po právní a odborné revizi
        půjde volat jen s povolením rodiče za PINem, výchozí
        vypnuté a vždy s potvrzením před vytočením.
      </p>

      <DeleteAllData />

      <div
        style={{
          position: "sticky",
          bottom: "calc(var(--bottom-nav-clearance, 78px) + 8px)",
          zIndex: 20,
          display: "flex",
          gap: 8,
          marginTop: 16,
          padding: "8px 0",
          background: "var(--surface)",
        }}
      >
        <button className="btn ghost" style={{ flex: 1, marginTop: 0 }} onClick={onBack}>
          ← Zpět
        </button>
        <button className="btn" style={{ flex: 2, marginTop: 0 }} onClick={() => { writeConsent(statsEnabled ? "accepted" : "rejected"); onSave({ ...settings, statsEnabled }); }}>
          Uložit
        </button>
      </div>
    </div>
  );
}
