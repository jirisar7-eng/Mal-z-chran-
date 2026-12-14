import { useState } from "react";
import { IconBook, IconCalm, IconFamily, IconGear, IconHelp, IconHome, IconLock, IconPalette, IconPerson, IconRobot, IconShield, IconSound } from "./MenuIcons";
import SettingsAi from "./settings/SettingsAi";
import SettingsAccount from "./settings/SettingsAccount";
import SettingsAddress from "./settings/SettingsAddress";
import SettingsAppearance from "./settings/SettingsAppearance";
import SettingsPrivacy from "./settings/SettingsPrivacy";
import SettingsPermissions from "./settings/SettingsPermissions";
import SettingsSound from "./settings/SettingsSound";
import SettingsTopics from "./settings/SettingsTopics";
import SettingsUpdates from "./settings/SettingsUpdates";
import SettingsVoice from "./settings/SettingsVoice";
import SettingsLanguage from "./settings/SettingsLanguage";
import { APP_VERSION_LABEL } from "../data/changelog";
import type { Settings } from "../types";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  /** Okamžité uložení vzhledu bez toastu (1.18.20). */
  onSettingsChange?: (settings: Settings) => void;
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
   * pro rodiče, 1.18.6 pro účet): "ai" otevře nastavení rovnou na AI dispečerovi,
   * ostatní hodnoty na stejnojmenné podstránce — volá se z menu Více,
   * z landingu a z průvodce pro rodiče.
   */
  initialSection?: "ai" | "address" | "appearance" | "sound" | "privacy" | "topics" | "account" | "voice" | "language" | "updates" | "permissions";
  /** Otevře vlastní situace. */
  onCustom?: () => void;
  /** Otevře seznam změn (verze aplikace). */
  onChangelog?: () => void;
  /** Otevře nápovědu. */
  onAppHelp?: () => void;
  /** Otevře podmínky užití. */
  onTerms?: () => void;
  /** Otevře podporu. */
  onSupport?: () => void;
  /** Otevře kontakt. */
  onContact?: () => void;
  /** Otevře záznamy hovorů pro rodiče (1.18.23 odkaz z AI dispečera). */
  onCallLogs?: () => void;
  /** Veřejný vstup (vzhled/zvuk/jazyk/aktualizace): zpět neotevře celý hub za PINem. */
  publicEntry?: boolean;
}

/** Podstránky nastavení — každá právě jedno téma (1.15.5, 1.18.6). */
type SettingsPage = "ai" | "address" | "appearance" | "sound" | "privacy" | "topics" | "account" | "voice" | "language" | "updates" | "permissions";

/**
 * Rozcestník „Nastavení pro rodiče" (1.15.5, přeskupeno 1.18.6):
 * dřív jedna dlouhá stránka se vším, pak šest krátkých podstránek
 * podle témat, teď hub s oddíly — každý oddíl jedno téma, každá
 * podstránka právě jedno téma. Nic se neztratilo — nastavení se jen
 * přeskládalo, každá podstránka ukládá celé nastavení jako dřív.
 *
 * Mapa staré → nové struktury (1.18.6):
 * - Klidný režim (přepínač v hubu) → oddíl Vzhled (přepínač zůstává
 *   v hubu, plné nastavení je na stránce Zvuk a hovor)
 * - AI dispečer → oddíl Volání a AI (stejná stránka, bez účtu)
 * - Adresa a tahák → oddíl Dítě a rodina (stejná stránka)
 * - Vzhled → oddíl Vzhled (stejná stránka)
 * - Zvuk a hovor → oddíl Zvuk a hovor (stejná stránka)
 * - Témata výuky → oddíl Výuka (stejná stránka); vlastní situace
 *   jsou ve stejném oddílu (dřív ve Více)
 * - Profily → oddíl Dítě a rodina (stejná obrazovka)
 * - Soukromí a data → oddíl Data a soukromí (stejná stránka)
 * - Rodičovský PIN → oddíl Rodič a účet (stejná změna PINu)
 * - Účet rodiče, souhlas a ChatGPT účet (dřív sekce v AI dispečerovi)
 *   → nová stránka „Rodič a účet" v oddílu Rodič a účet
 * - Verze, nápověda, podmínky, podpora a kontakt (dřív ve Více)
 *   → oddíl Aplikace (odkazy ven z nastavení, nic se nemazalo)
 */
export default function SettingsScreen({ settings, onSave, onSettingsChange, onBack, onHelp, onProfiles, onPinChange, initialSection, onCustom, onChangelog, onAppHelp, onTerms, onSupport, onContact, onCallLogs, publicEntry }: Props) {
  const [page, setPage] = useState<SettingsPage | null>(initialSection ?? null);
  const [category, setCategory] = useState<string | null>(null);
  const backToHub = () => (publicEntry ? onBack() : setPage(null));

  if (page === "ai") {
    return <SettingsAi settings={settings} onSave={onSave} onBack={backToHub} onHelp={onHelp} onCallLogs={onCallLogs} />;
  }
  if (page === "account") {
    return <SettingsAccount settings={settings} onSave={onSave} onBack={backToHub} onHelp={(section) => onHelp(section)} onTerms={onTerms} />;
  }
  if (page === "address") {
    return <SettingsAddress settings={settings} onSave={onSave} onBack={backToHub} />;
  }
  if (page === "appearance") {
    return <SettingsAppearance settings={settings} onSave={onSave} onAutoSave={onSettingsChange} onBack={backToHub} />;
  }
  if (page === "sound") {
    return <SettingsSound settings={settings} onSave={onSave} onBack={backToHub} />;
  }
  if (page === "privacy") {
    return <SettingsPrivacy settings={settings} onSave={onSave} onBack={backToHub} />;
  }
  if (page === "permissions") {
    return <SettingsPermissions onBack={backToHub} />;
  }
  if (page === "topics") {
    return <SettingsTopics settings={settings} onSave={onSave} onBack={backToHub} />;
  }
  if (page === "voice") {
    return <SettingsVoice settings={settings} onSave={onSave} onBack={backToHub} />;
  }
  if (page === "updates") {
    return <SettingsUpdates settings={settings} onSave={onSave} onBack={backToHub} />;
  }
  if (page === "language") {
    return <SettingsLanguage settings={settings} onSave={onSave} onBack={backToHub} />;
  }

  return (
    <div>
      <h2>Nastavení</h2>
      <p className="sub">Vyber kategorii — nastavení není rozbalené celé najednou.</p>
      <div className="settings-categories" role="list">
        {[
          ["vyuka", "Výuka"], ["ai", "Volání a AI"], ["zvuk", "Zvuk a jazyk"],
          ["vzhled", "Klid a vzhled"], ["rodina", "Dítě a rodina"],
          ["data", "Data a soukromí"], ["aplikace", "Aplikace"],
        ].map(([id, label]) => (
          <button key={id} type="button" className={`settings-category${category === id ? " active" : ""}`}
            aria-expanded={category === id} onClick={() => setCategory(category === id ? null : id)}>
            {label}<span aria-hidden="true">{" ›"}</span>
          </button>
        ))}
      </div>

      {category === "vyuka" && (<><h3 className="section-title">Výuka</h3>
      <button type="button" className="menu-row" onClick={() => setPage("topics")}>
        <span className="menu-ico" aria-hidden="true"><IconBook size={22} /></span>
        <span className="menu-text">
          Témata výuky
          <small className="menu-sub">Která témata se ukazují v Tréninku</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      {onCustom && (
        <button type="button" className="menu-row" onClick={onCustom}>
          <span className="menu-ico" aria-hidden="true"><IconBook size={22} /></span>
          <span className="menu-text">
            Vlastní situace
            <small className="menu-sub">Vytvořit, upravit, smazat</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      )}

      </>)}
      {category === "ai" && (<><h3 className="section-title">Volání a AI</h3>
      <button type="button" className="menu-row" onClick={() => setPage("ai")}>
        <span className="menu-ico" aria-hidden="true"><IconRobot size={22} /></span>
        <span className="menu-text">
          AI dispečer
          <small className="menu-sub">Živé odpovědi a volný hovor</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>

      </>)}
      {category === "zvuk" && (<><h3 className="section-title">Zvuk a hovor</h3>
      <button type="button" className="menu-row" onClick={() => setPage("sound")}>
        <span className="menu-ico" aria-hidden="true"><IconSound size={22} /></span>
        <span className="menu-text">
          Zvuk a hovor
          <small className="menu-sub">Předčítání, klidný režim, hudba</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>

      <button type="button" className="menu-row" onClick={() => setPage("voice")}>
        <span className="menu-ico" aria-hidden="true"><IconSound size={22} /></span>
        <span className="menu-text">
          Hlas předčítání
          <small className="menu-sub">Systémový nebo AI hlas, rychlost a tón</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={() => setPage("language")}>
        <span className="menu-ico" aria-hidden="true"><IconBook size={22} /></span>
        <span className="menu-text">
          Jazyk
          <small className="menu-sub">Čeština / slovenština celé aplikace</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>

      </>)}
      {category === "vzhled" && (<><h3 className="section-title">Klid a vzhled</h3>
      <div className="menu-row">
        <span className="menu-ico" aria-hidden="true"><IconCalm size={22} /></span>
        <span className="menu-text">
          Klidný režim
          <small className="menu-sub">Bez animací a hudby — na hlas nemá vliv</small>
        </span>
        <button
          type="button"
          className={`toggle${settings.calmMode ? " on" : ""}`}
          role="switch"
          aria-checked={settings.calmMode}
          aria-label="Klidný režim"
          onClick={() => onSave({ ...settings, calmMode: !(settings.calmMode ?? true) })}
        />
      </div>
      <button type="button" className="menu-row" onClick={() => setPage("appearance")}>
        <span className="menu-ico" aria-hidden="true"><IconPalette size={22} /></span>
        <span className="menu-text">
          Vzhled
          <small className="menu-sub">Motiv, barvy a velikost textu</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>

      </>)}
      {category === "rodina" && (<><h3 className="section-title">Dítě a rodina</h3>
      <button type="button" className="menu-row" onClick={onProfiles}>
        <span className="menu-ico" aria-hidden="true"><IconFamily size={22} /></span>
        <span className="menu-text">
          Profily
          <small className="menu-sub">Profily dětí — jména, avataři, pokrok</small>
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

      </>)}
      {category === "rodina" && (<><h3 className="section-title">Rodič a účet</h3>
      <button type="button" className="menu-row" onClick={onPinChange}>
        <span className="menu-ico" aria-hidden="true"><IconLock size={22} /></span>
        <span className="menu-text">
          Rodičovský PIN
          <small className="menu-sub">Zámek na sekci „Více" — změnit PIN</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={() => setPage("account")}>
        <span className="menu-ico" aria-hidden="true"><IconPerson size={22} /></span>
        <span className="menu-text">
          Rodič a účet
          <small className="menu-sub">Účet rodiče, souhlas a ChatGPT účet</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>

      </>)}
      {category === "data" && (<><h3 className="section-title">Data a soukromí</h3>
      <button type="button" className="menu-row" onClick={() => setPage("privacy")}>
        <span className="menu-ico" aria-hidden="true"><IconLock size={22} /></span>
        <span className="menu-text">
          Soukromí a data
          <small className="menu-sub">Unikátní připojení a smazání dat</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={() => setPage("permissions")}>
        <span className="menu-ico" aria-hidden="true"><IconShield size={22} /></span>
        <span className="menu-text">
          Oprávnění zařízení
          <small className="menu-sub">Poloha, notifikace, úložiště, mikrofon a kamera</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>

      </>)}
      {category === "aplikace" && (<><h3 className="section-title">Aplikace</h3>
      <button type="button" className="menu-row" onClick={() => setPage("updates")}>
        <span className="menu-ico" aria-hidden="true"><IconGear size={22} /></span>
        <span className="menu-text">
          Aktualizace
          <small className="menu-sub">Kontrola nové verze</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      {onChangelog && (
        <button type="button" className="menu-row" onClick={onChangelog}>
          <span className="menu-ico" aria-hidden="true"><IconGear size={22} /></span>
          <span className="menu-text">
            Co je nového
            <small className="menu-sub">verze {APP_VERSION_LABEL} — seznam změn</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      )}
      {onAppHelp && (
        <button type="button" className="menu-row" onClick={onAppHelp}>
          <span className="menu-ico" aria-hidden="true"><IconHelp size={22} /></span>
          <span className="menu-text">
            Nápověda
            <small className="menu-sub">Jak trénink funguje, návody a odpovědi</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      )}
      {onTerms && (
        <button type="button" className="menu-row" onClick={onTerms}>
          <span className="menu-ico" aria-hidden="true"><IconBook size={22} /></span>
          <span className="menu-text">
            Podmínky užití
            <small className="menu-sub">Pravidla používání aplikace</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      )}
      {onSupport && (
        <button type="button" className="menu-row" onClick={onSupport}>
          <span className="menu-ico" aria-hidden="true"><IconHelp size={22} /></span>
          <span className="menu-text">
            Podpora
            <small className="menu-sub">Pomoc a tipy pro rodiče</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      )}
      {onContact && (
        <button type="button" className="menu-row" onClick={onContact}>
          <span className="menu-ico" aria-hidden="true"><IconPerson size={22} /></span>
          <span className="menu-text">
            Kontakt
            <small className="menu-sub">Nahlásit chybu, dotaz nebo nápad</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      )}

      </>)}
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
