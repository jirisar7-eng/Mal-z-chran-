import { useState } from "react";
import { IconBook, IconCalm, IconFamily, IconHome, IconLock, IconPalette, IconRobot, IconSound } from "./MenuIcons";
import SettingsAi from "./settings/SettingsAi";
import SettingsAddress from "./settings/SettingsAddress";
import SettingsAppearance from "./settings/SettingsAppearance";
import SettingsSound from "./settings/SettingsSound";
import SettingsPrivacy from "./settings/SettingsPrivacy";
import SettingsTopics from "./settings/SettingsTopics";
import type { Settings } from "../types";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
  /** Otevře nápovědu (sekce AI dispečer — návod na klíč, tabulka modelů). */
  onHelp: (
    section?:
      | "gemini-key"
      | "groq-key"
      | "cloudflare-key"
      | "openrouter-key"
      | "custom-endpoint"
      | "providers-table"
      | "server-ai",
  ) => void;
  /** Otevře obrazovku Profily dětí (1.15.5). */
  onProfiles: () => void;
  /** Otevře změnu rodičovského PINu (1.18.0) — jen po odemčení „Více". */
  onPinChange: () => void;
  /**
   * Přímý vstup do podstránky (1.15.1, rozšířeno 1.18.3 pro průvodce
   * pro rodiče): "ai" otevře nastavení rovnou na AI dispečerovi,
   * ostatní hodnoty na stejnojmenné podstránce — volá se z menu Více,
   * z landingu a z průvodce pro rodiče.
   */
  initialSection?: "ai" | "address" | "appearance" | "sound" | "privacy" | "topics";
}

/** Podstránky nastavení — každá právě jedno téma (1.15.5). */
type SettingsPage = "ai" | "address" | "appearance" | "sound" | "privacy" | "topics";

/**
 * Rozcestník „Nastavení pro rodiče" (1.15.5): dřív jedna dlouhá
 * stránka se vším, teď šest krátkých podstránek podle témat.
 * Nic se neztratilo — nastavení se jen přeskládalo, každá
 * podstránka ukládá celé nastavení jako dřív.
 */
export default function SettingsScreen({ settings, onSave, onBack, onHelp, onProfiles, onPinChange, initialSection }: Props) {
  const [page, setPage] = useState<SettingsPage | null>(initialSection ?? null);
  const backToHub = () => setPage(null);

  if (page === "ai") {
    return <SettingsAi settings={settings} onSave={onSave} onBack={backToHub} onHelp={onHelp} />;
  }
  if (page === "address") {
    return <SettingsAddress settings={settings} onSave={onSave} onBack={backToHub} />;
  }
  if (page === "appearance") {
    return <SettingsAppearance settings={settings} onSave={onSave} onBack={backToHub} />;
  }
  if (page === "sound") {
    return <SettingsSound settings={settings} onSave={onSave} onBack={backToHub} />;
  }
  if (page === "privacy") {
    return <SettingsPrivacy settings={settings} onSave={onSave} onBack={backToHub} />;
  }
  if (page === "topics") {
    return <SettingsTopics settings={settings} onSave={onSave} onBack={backToHub} />;
  }

  return (
    <div>
      <h2>Nastavení pro rodiče</h2>
      <p className="sub">Vyber téma — každé má vlastní krátkou stránku.</p>

      <div className="menu-row">
        <span className="menu-ico" aria-hidden="true"><IconCalm size={22} /></span>
        <span className="menu-text">
          Klidný režim
          <small className="menu-sub">Méně zvuků, žádné animace — platí pro všechny profily</small>
        </span>
        <button
          type="button"
          className={`toggle${settings.calmMode ? " on" : ""}`}
          role="switch"
          aria-checked={settings.calmMode ?? true}
          aria-label="Klidný režim"
          onClick={() => onSave({ ...settings, calmMode: !(settings.calmMode ?? true) })}
        />
      </div>

      <button type="button" className="menu-row" onClick={() => setPage("ai")}>
        <span className="menu-ico" aria-hidden="true"><IconRobot size={22} /></span>
        <span className="menu-text">
          AI dispečer
          <small className="menu-sub">Živé odpovědi zdarma (Groq a Cloudflare)</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={() => setPage("address")}>
        <span className="menu-ico" aria-hidden="true"><IconHome size={22} /></span>
        <span className="menu-text">
          Adresa a tahák
          <small className="menu-sub">Jméno, adresa a krizová karta</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={() => setPage("appearance")}>
        <span className="menu-ico" aria-hidden="true"><IconPalette size={22} /></span>
        <span className="menu-text">
          Vzhled
          <small className="menu-sub">Motiv, barvy a velikost textu</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={() => setPage("sound")}>
        <span className="menu-ico" aria-hidden="true"><IconSound size={22} /></span>
        <span className="menu-text">
          Zvuk a hovor
          <small className="menu-sub">Předčítání, klidný režim, hlasové odpovídání</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={() => setPage("topics")}>
        <span className="menu-ico" aria-hidden="true"><IconBook size={22} /></span>
        <span className="menu-text">
          Témata výuky
          <small className="menu-sub">Která témata se ukazují v Tréninku</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onProfiles}>
        <span className="menu-ico" aria-hidden="true"><IconFamily size={22} /></span>
        <span className="menu-text">
          Profily
          <small className="menu-sub">Profily dětí — jména, avataři, pokrok</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={() => setPage("privacy")}>
        <span className="menu-ico" aria-hidden="true"><IconLock size={22} /></span>
        <span className="menu-text">
          Soukromí a data
          <small className="menu-sub">Anonymní statistiky a smazání dat</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>

      <button type="button" className="menu-row" onClick={onPinChange}>
        <span className="menu-ico" aria-hidden="true"><IconLock size={22} /></span>
        <span className="menu-text">
          Rodičovský PIN
          <small className="menu-sub">Zámek na sekci „Více" — změnit PIN</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>

      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
