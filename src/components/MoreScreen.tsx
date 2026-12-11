import { APP_VERSION_LABEL } from "../data/changelog";

/**
 * Obrazovka „Více" (1.12.0) — všechno, co se nevešlo na zkrácený domov:
 * nastavení, vlastní situace, přehled pro rodiče, kontakt,
 * stažení APK, podpora a nápověda. Každá položka má vlastní obrazovku,
 * nic se tu nerozbaluje na místě. Zpět vede na Trénink.
 */
interface Props {
  onSettings: () => void;
  /** Otevře Nastavení rovnou na sekci AI dispečera (1.15.1). */
  onAiSettings: () => void;
  onCustom: () => void;
  onParents: () => void;
  onDownloadApk: () => void;
  onSupport: () => void;
  onStats: () => void;
  onFeedback: () => void;
  onContact: () => void;
  onHelp: () => void;
  onChangelog: () => void;
  onLanding: () => void;
  /** Podmínky užití (1.15.4) — obrazovka jen ke čtení. */
  onTerms: () => void;
}

export default function MoreScreen({
  onSettings,
  onAiSettings,
  onCustom,
  onParents,
  onDownloadApk,
  onSupport,
  onStats,
  onFeedback,
  onContact,
  onHelp,
  onChangelog,
  onLanding,
  onTerms,
}: Props) {
  return (
    <div>
      <h2>Více</h2>
      <p className="sub">Nastavení, přehledy a všechno ostatní na jednom místě.</p>

      <h3 className="menu-title">Pro rodiče</h3>
      <button type="button" className="menu-row" onClick={onSettings}>
        <span className="menu-ico" aria-hidden="true">⚙️</span>
        <span className="menu-text">
          Nastavení pro rodiče
          <small className="menu-sub">Adresa, AI dispečer, zvuk, vzhled</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      {/* Přímá cesta k AI dispečerovi (1.15.1) — dřív schovaný
          v nastavení na konci dlouhé stránky. */}
      <button type="button" className="menu-row" onClick={onAiSettings}>
        <span className="menu-ico" aria-hidden="true">🤖</span>
        <span className="menu-text">
          AI dispečer
          <small className="menu-sub">Živé odpovědi místo předpřipravených — klíč zdarma</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onCustom}>
        <span className="menu-ico" aria-hidden="true">✏️</span>
        <span className="menu-text">
          Vlastní situace (pro rodiče)
          <small className="menu-sub">Vytvořit situaci na míru svému dítěti</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onParents}>
        <span className="menu-ico" aria-hidden="true">👨‍👩‍👧</span>
        <span className="menu-text">
          Pro rodiče — přehled pokroku
          <small className="menu-sub">Hvězdičky, dovednosti a denní tip</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>

      <h3 className="menu-title">Aplikace</h3>
      <button type="button" className="menu-row" onClick={onDownloadApk}>
        <span className="menu-ico" aria-hidden="true">📱</span>
        <span className="menu-text">
          Stáhnout aplikaci (APK)
          <small className="menu-sub">Vývoj APK je dočasně pozastavený — poslední verze 1.18.7 a návod</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onSupport}>
        <span className="menu-ico" aria-hidden="true">❤️</span>
        <span className="menu-text">
          Podpořit vývoj
          <small className="menu-sub">Jak pomoct dalšímu vývoji programu Bezpečně se Samem</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onStats}>
        <span className="menu-ico" aria-hidden="true">📊</span>
        <span className="menu-text">
          Statistiky
          <small className="menu-sub">Kolik se trénuje — anonymně, bez jmen a adres</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onFeedback}>
        <span className="menu-ico" aria-hidden="true">💬</span>
        <span className="menu-text">
          Podnět pro nás
          <small className="menu-sub">Nápad, co zlepšit — ukáže se po schválení</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onContact}>
        <span className="menu-ico" aria-hidden="true">✉️</span>
        <span className="menu-text">
          Kontakt
          <small className="menu-sub">Nahlásit chybu, zeptat se nebo poslat nápad</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onHelp}>
        <span className="menu-ico" aria-hidden="true">❓</span>
        <span className="menu-text">
          Nápověda
          <small className="menu-sub">Jak aplikace funguje, čísla a soukromí</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onChangelog}>
        <span className="menu-ico" aria-hidden="true">📋</span>
        <span className="menu-text">
          Co je nového
          <small className="menu-sub">Seznam změn v jednotlivých verzích</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onTerms}>
        <span className="menu-ico" aria-hidden="true">📜</span>
        <span className="menu-text">
          Podmínky užití
          <small className="menu-sub">Jen trénink, soukromí, AI dispečer, odpovědnost</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onLanding}>
        <span className="menu-ico" aria-hidden="true">🏠</span>
        <span className="menu-text">
          Zpět na úvod
          <small className="menu-sub">Úvodní stránka — informace a volba, jak aplikaci používat</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>

      <div className="card parents">
        <h3>Pro rodiče</h3>
        <p>
          Aplikace učí děti celý postup volání na tísňovou linku: vytočit správné
          číslo, říct co se stalo, říct kde jsou a poslouchat dispečera. Všechno je
          to jen simulace — hovor nikam nevede.
        </p>
        <p style={{ marginTop: 8 }}>
          Nejdůležitější je, aby dítě znalo svou adresu — proto je tu i kvíz „Nauč
          se svou adresu" a nastavení, kde adresu vyplníte. Nácvik je klidný, bez
          časového tlaku a bez známek. Všechno zůstává jen v tomto prohlížeči na
          tomto zařízení — nesynchronizuje se s Android aplikací. Aplikace není
          náhrada nácviku s dospělým — trénujte společně.
        </p>
      </div>

      <p className="menu-version">Bezpečně se Samem • verze {APP_VERSION_LABEL}</p>
      <p className="menu-version">
        Práce studia Synthesis, součást projektu Táta má právo.{" "}
        <button type="button" className="footer-link" onClick={onTerms}>
          Podmínky užití
        </button>
      </p>
    </div>
  );
}
