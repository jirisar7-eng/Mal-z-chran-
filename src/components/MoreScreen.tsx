import { useState, type ReactNode } from "react";
import { APP_VERSION_LABEL } from "../data/changelog";
import { FEATURE_DISABLED_MESSAGE, featureDisabledClassName } from "../lib/featureFlags";
import {
  IconBook, IconFamily, IconGear, IconHelp, IconHome, IconLock, IconMusic,
  IconPalette, IconPerson, IconPhone, IconRobot, IconShield, IconSound, IconStar,
} from "./MenuIcons";

/**
 * Nová sekce „Více" (P2 1.18.21) podle schváleného návrhu
 * nova-sekce-vice-navrh: místo dlouhého seznamu karet přehledný
 * rozcestník pro rodiče — karta stavu účtu nahoře, vyhledávání
 * v nastavení a čtyři jasné skupiny (Dítě a trénink / Nastavení /
 * Pomoc a informace / Komunita). Jedna řádka na položku s ikonou,
 * hodnotou vpravo a šipkou; dlouhé popisy patří dovnitř stránky.
 * Celá sekce je za rodičovským PINem (brána v App.tsx), každá
 * položka otevírá vlastní obrazovku s právě jedním tématem.
 */
interface Props {
  /** Stav účtu pro kartu nahoře (přihlášený / nepřihlášený). */
  accountStatus: string;
  /** Detail stavu účtu (e-mail, ověření) — bez tajemství. */
  accountDetail: string;
  profileCount: number;
  languageLabel: string;
  schemeLabel: string;
  aiEnabled: boolean;
  onAccount: () => void;
  onProfiles: () => void;
  onParents: () => void;
  onCallLogs: () => void;
  onCustom: () => void;
  onAppearance: () => void;
  onSound: () => void;
  onLanguage: () => void;
  onAiSettings: () => void;
  onAddress: () => void;
  onPin: () => void;
  /** Témata výuky, hlas, soukromí/data a aktualizace (UX 1.18.23:
      dřív jen přes hub nastavení, hledání ve Více je nenašlo). */
  onTopics: () => void;
  onVoice: () => void;
  onPrivacy: () => void;
  onPermissions: () => void;
  onUpdates: () => void;
  onHelp: () => void;
  onLinkaBezpeci: () => void;
  onTerms: () => void;
  onChangelog: () => void;
  onFeedback: () => void;
  /** Přepínač správce pro podněty (1.19.3): vypnutý = řádek
      zešedne s údržbovou hláškou a nejde otevřít. */
  feedbackEnabled: boolean;
  onStats: () => void;
  onContact: () => void;
  onLanding: () => void;
  /** Zábava mimo trénink (1.19.2: přesunuto z Dalšího tréninku). */
  onSongs: () => void;
  onColoring: () => void;
}

interface Row {
  id: string;
  title: string;
  value?: string;
  /** Podtitulek řádku (údržbová hláška vypnuté funkce, 1.19.3). */
  sub?: string;
  /** Vypnutá funkce správcem: řádek zešedne a nejde otevřít. */
  disabled?: boolean;
  keywords: string;
  icon: ReactNode;
  onClick: () => void;
}

/** Hledání bez diakritiky a velikosti písmen. */
function fold(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function MoreScreen(props: Props) {
  const [query, setQuery] = useState("");
  const groups: { title: string; rows: Row[] }[] = [
    {
      title: "Dítě a trénink",
      rows: [
        { id: "profiles", title: "Profily dětí", value: `${props.profileCount} ${props.profileCount === 1 ? "profil" : "profily"}`, keywords: "profil dite deti pridat upravit smazat avatar jmeno vek", icon: <IconFamily size={22} />, onClick: props.onProfiles },
        { id: "parents", title: "Přehled pokroku", keywords: "pokrok hvezdicky dovednosti rodice prehled", icon: <IconStar size={22} />, onClick: props.onParents },
        { id: "custom", title: "Vlastní situace", keywords: "vlastni situace vytvorit upravit smazat scenar", icon: <IconBook size={22} />, onClick: props.onCustom },
        { id: "topics", title: "Témata výuky", keywords: "temata vyuky najdi nebezpecí rozhodovaci socialni pribehy zapnout vypnout", icon: <IconBook size={22} />, onClick: props.onTopics },
        { id: "songs", title: "Písničky se Samem", keywords: "pisnicky pisnicka hudba hymna cisla sam poslech", icon: <IconMusic size={22} />, onClick: props.onSongs },
        { id: "coloring", title: "Vybarvování se Samem", keywords: "vybarvovani omalovanky obrazek tisk kresleni", icon: <IconPalette size={22} />, onClick: props.onColoring },
      ],
    },
    {
      title: "Nastavení",
      rows: [
        { id: "appearance", title: "Vzhled a barvy", value: props.schemeLabel, keywords: "vzhled barvy motiv tmavy svetly oled velikost prvku textu", icon: <IconPalette size={22} />, onClick: props.onAppearance },
        { id: "sound", title: "Zvuk a hovor", keywords: "zvuk hovor predcitani hudba klidny rezim hlasitost zachranna brzda piktogramy", icon: <IconSound size={22} />, onClick: props.onSound },
        { id: "voice", title: "Hlas předčítání", keywords: "hlas predcitani systemovy ai hlas rychlost ton ukazka", icon: <IconSound size={22} />, onClick: props.onVoice },
        { id: "language", title: "Jazyk", value: props.languageLabel, keywords: "jazyk cestina slovencina language", icon: <IconBook size={22} />, onClick: props.onLanguage },
        { id: "ai", title: "AI dispečer", value: props.aiEnabled ? "Zapnuto" : "Vypnuto", keywords: "ai dispecer klic gemini groq model volny hovor", icon: <IconRobot size={22} />, onClick: props.onAiSettings },
        { id: "address", title: "Adresa a tahák", keywords: "adresa tahak krizova karta jmeno bydliste", icon: <IconHome size={22} />, onClick: props.onAddress },
        { id: "pin", title: "Rodičovský PIN", keywords: "pin rodice rodicovsky zamek zmenit heslo", icon: <IconLock size={22} />, onClick: props.onPin },
        { id: "privacy", title: "Soukromí a data", keywords: "soukromi data smazat vsechna data vymazat unikátní pripojeni otisk ip cookies souhlas", icon: <IconShield size={22} />, onClick: props.onPrivacy },
        { id: "permissions", title: "Oprávnění zařízení", keywords: "opravneni poloha gps notifikace uloziste soubory mikrofon kamera souhlas", icon: <IconShield size={22} />, onClick: props.onPermissions },
        { id: "updates", title: "Aktualizace", keywords: "aktualizace nova verze zkontrolovat automaticke", icon: <IconGear size={22} />, onClick: props.onUpdates },
      ],
    },
    {
      title: "Pomoc a informace",
      rows: [
        { id: "help", title: "Nápověda", keywords: "napoveda jak funguje cisla soukromi navod", icon: <IconHelp size={22} />, onClick: props.onHelp },
        { id: "linka", title: "Linka bezpečí", value: "116 111", keywords: "linka bezpeci 116 111 pomoc krize", icon: <IconPhone size={22} />, onClick: props.onLinkaBezpeci },
        { id: "terms", title: "Podmínky užití", keywords: "podminky soukromi gdpr data pravidla", icon: <IconShield size={22} />, onClick: props.onTerms },
        { id: "about", title: "Co je nového", value: APP_VERSION_LABEL, keywords: "o aplikaci verze co je noveho changelog zmeny", icon: <IconGear size={22} />, onClick: props.onChangelog },
        { id: "landing", title: "Úvodní stránka", keywords: "uvod zacatek instalace stahnout", icon: <IconHome size={22} />, onClick: props.onLanding },
      ],
    },
    {
      title: "Komunita",
      rows: [
        {
          id: "feedback", title: "Podnět pro nás",
          sub: props.feedbackEnabled ? undefined : FEATURE_DISABLED_MESSAGE,
          disabled: !props.feedbackEnabled,
          keywords: "podnet napad zlepsit pripominka udrzba vypnute",
          icon: <IconStar size={22} />, onClick: props.onFeedback,
        },
        { id: "stats", title: "Statistiky", keywords: "statistiky kolik trenink anonymne", icon: <IconGear size={22} />, onClick: props.onStats },
        { id: "contact", title: "Kontakt", keywords: "kontakt chyba dotaz email napsat", icon: <IconPerson size={22} />, onClick: props.onContact },
      ],
    },
  ];

  const q = fold(query.trim());
  const visible = groups
    .map((g) => ({
      ...g,
      rows: q
        ? g.rows.filter((r) => fold(`${r.title} ${r.value ?? ""} ${r.keywords}`).includes(q))
        : g.rows,
    }))
    .filter((g) => g.rows.length > 0);
  const accountMatches = !q || fold(`účet rodiče přihlášení registrace ${props.accountStatus}`).includes(q);

  return (
    <div>
      <h2>Více</h2>
      <p className="sub">Nastavení, přehledy a všechno ostatní na jednom místě.</p>

      <div className="more-search" role="search">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Hledat v nastavení"
          aria-label="Hledat v nastavení"
        />
        {query && (
          <button type="button" aria-label="Zrušit hledání" onClick={() => setQuery("")}>
            ✕
          </button>
        )}
      </div>

      {accountMatches && (
        <button type="button" className="menu-row more-account" onClick={props.onAccount}>
          <span className="menu-ico" aria-hidden="true"><IconPerson size={24} /></span>
          <span className="menu-text">
            Účet rodiče
            <small className="menu-sub" data-no-translate>{props.accountStatus}{props.accountDetail ? ` · ${props.accountDetail}` : ""}</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      )}

      {(!q || fold("záznamy hovorů log otázky odpovědi dispečer chyba export").includes(q)) && (
        <button type="button" className="menu-row more-account" onClick={props.onCallLogs}>
          <span className="menu-ico" aria-hidden="true"><IconPhone size={24} /></span>
          <span className="menu-text">
            Záznamy hovorů
            <small className="menu-sub">Otázky a odpovědi z hovorů v tomto zařízení — pro nahlášení chyby</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      )}

      {visible.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h3 className="menu-title">{group.title}</h3>
          {group.rows.map((row) => (
            <button
              key={row.id}
              type="button"
              className={`menu-row ${featureDisabledClassName(!row.disabled)}`.trim()}
              disabled={row.disabled}
              aria-disabled={row.disabled || undefined}
              aria-describedby={row.disabled ? `more-row-${row.id}-disabled` : undefined}
              onClick={row.onClick}
            >
              <span className="menu-ico" aria-hidden="true">{row.icon}</span>
              <span className="menu-text">
                {row.title}
                {row.sub && (
                  <small className="menu-sub feature-disabled-note" id={`more-row-${row.id}-disabled`}>
                    {row.sub}
                  </small>
                )}
              </span>
              {row.value && <span className="more-value">{row.value}</span>}
              {!row.disabled && <span className="chev" aria-hidden="true">›</span>}
            </button>
          ))}
        </section>
      ))}

      {visible.length === 0 && !accountMatches && (
        <p className="more-empty" role="status">
          Nic jsme nenašli. Zkuste jiné slovo, třeba „barvy“, „PIN“ nebo „adresa“.
        </p>
      )}

      <p className="menu-version">Bezpečně se Samem • verze {APP_VERSION_LABEL}</p>
      <p className="menu-version">
        Práce studia Synthesis, součást projektu Táta má právo.{" "}
        <button type="button" className="footer-link" onClick={props.onTerms}>
          Podmínky užití
        </button>
      </p>
    </div>
  );
}
