/**
 * Návod na instalaci PWA (1.13.0) — Bezpečně se Samem jako aplikace
 * na ploše, bez Google Play. Zachytí událost `beforeinstallprompt`
 * a když ji prohlížeč nabídne, ukáže tlačítko „Nainstalovat
 * aplikaci". Jinak návody pro Android Chrome, iPhone Safari
 * a počítač. Po instalaci se aplikace otevírá jako běžná aplikace
 * s ikonou a funguje i offline (service worker precachuje app shell).
 */

import { useEffect, useState } from "react";
import { IconMobile } from "./MenuIcons";

/** Událost, kterou prohlížeč pošle, když lze aplikaci nainstalovat. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface Props {
  onBack: () => void;
  onWeb: () => void;
}

/** Klíč: aplikace už byla na tomto zařízení nainstalovaná (1.18.22). */
const INSTALLED_KEY = "mz_pwa_installed";

/** Běžíme jako nainstalovaná aplikace (bez adresního řádku)? */
function isStandalone(): boolean {
  try {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as { standalone?: boolean }).standalone === true
    );
  } catch {
    return false;
  }
}

export default function InstallPwaScreen({ onBack, onWeb }: Props) {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(() => {
    try {
      return isStandalone() || localStorage.getItem(INSTALLED_KEY) === "1";
    } catch {
      return isStandalone();
    }
  });

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      // Zabráníme výchozímu banneru prohlížeče — instalaci nabídneme
      // vlastním tlačítkem, až když o ni návštěvník stojí.
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
      try {
        localStorage.setItem(INSTALLED_KEY, "1");
      } catch {
        /* úložiště nedostupné — instalace tím není dotčená */
      }
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === "accepted") setInstallEvent(null);
  };

  return (
    <div className="card help">
      <h2><IconMobile size={24} /> Nainstalovat jako aplikaci</h2>
      <p className="sub">
        Bezpečně se Samem jako aplikace na ploše — s vlastní ikonou, bez
        adresního řádku, funguje i offline.
      </p>

      {installed && (
        <p>
          <b>Aplikace je nainstalovaná.</b> Odteď ji otevírejte ikonou na
          ploše — trénink je pak přímo v ní.
        </p>
      )}

      {installEvent && !installed && (
        <div>
          <p>Váš prohlížeč instalaci nabízí — stačí jedno kliknutí:</p>
          <button type="button" className="btn blue" onClick={() => void handleInstall()}>
            Nainstalovat aplikaci
          </button>
        </div>
      )}

      <details className="song-lyrics" open style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Android — Chrome</summary>
      <ol>
        <li>Otevřete tuto stránku v Chrome.</li>
        <li>Klepněte na ⋮ vpravo nahoře.</li>
        <li>Zvolte „Nainstalovat aplikaci".</li>
        <li>Potvrďte „Nainstalovat".</li>
      </ol>
      <p>
        Pozor na rozdíl: „Přidat na plochu" vytvoří jen zástupce a při
        každém opakování další ikonu. „Nainstalovat aplikaci" nainstaluje
        jednu aplikaci — nové verze se pak aktualizují samy a ikona na
        ploše zůstává jedna.
      </p>


      </details>

      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>iPhone — Safari</summary>
      <ol>
        <li>Otevřete tuto stránku v Safari.</li>
        <li>Klepněte na tlačítko Sdílet (čtvereček se šipkou nahoru).</li>
        <li>Zvolte „Přidat na plochu".</li>
        <li>Potvrďte „Přidat".</li>
      </ol>
      <p>
        Aplikace pro iOS nebude — na iPhonu a iPadu se používá webová verze. „Přidat na plochu" v Safari vytvoří zástupce webu: ikona
        na ploše otevře trénink v prohlížeči, stejně jako tady.
      </p>

      </details>

      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Počítač — Chrome nebo Edge</summary>
      <ol>
        <li>Otevřete tuto stránku v Chrome nebo Edge.</li>
        <li>Klikněte na ikonu instalace v adresním řádku (monitor se šipkou).</li>
        <li>Potvrďte „Nainstalovat".</li>
      </ol>

      </details>

      <p>
        Po instalaci se aplikace otevírá jako běžná aplikace s ikonou a
        funguje i offline — trénink, tahák i pokrok jsou v ní stejně jako
        tady na webu. Instalace není povinná: trénovat jde i přímo tady.
      </p>

      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Máte na ploše víc ikon „Se Samem"?</summary>
      <p>
        Ikony se teď liší vzhledem i názvem: světlá ikona s odznakem WEB
        a názvem „Se Samem Web" je webová aplikace (PWA), tmavá ikona
        s odznakem APK a názvem „Se Samem APK" je Android aplikace.
        Obě jsou v pořádku. Dřívější verze a zástupce z webu mohly
        vytvořit víc ikon bez odznaku — správná ikona otevře rovnou
        aplikaci s Domovem, bez adresního řádku prohlížeče; ikona,
        která otevře úvodní stránku webu, je jen zástupce webu
        a starou aplikaci „Malý záchranář" (APK) už nepoužívejte.
      </p>
      <p>
        Stará ikona jen s názvem „Se Samem“ a obrázkem 112 bez
        odznaku WEB je pozůstatek starší instalace — prohlížeč ji
        sám nepřejmenuje ani nepřekreslí. Odeberte ji a aplikaci
        nainstalujte znovu podle návodu výše; nová ikona se jmenuje
        „Se Samem Web“ a má světlé pozadí s odznakem WEB.
      </p>
      <ol>
        <li>Otevřete ikony jednu po druhé a nechte si tu, která otevře aplikaci a kde vidíte své profily.</li>
        <li>Ostatní ikony podržte prstem a zvolte „Odebrat" nebo „Odinstalovat".</li>
        <li>Odstranění ikony ani zástupce nemaže profily, pokrok ani nastavení — data zůstávají v prohlížeči. Jen v nastavení prohlížeče nemažte data webu, tím byste o ně přišli. Pro jistotu si před úklidem můžete zapnout synchronizaci v účtu rodiče.</li>
      </ol>

      </details>

      <button type="button" className="btn blue" onClick={onWeb}>
        Učit se přímo na webu
      </button>
      <p style={{ marginTop: 12 }}>
        <button type="button" className="btn ghost" onClick={onBack}>
          ← Zpět na úvod
        </button>
      </p>
    </div>
  );
}
