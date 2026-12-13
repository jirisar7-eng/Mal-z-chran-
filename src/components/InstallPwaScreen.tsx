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

export default function InstallPwaScreen({ onBack, onWeb }: Props) {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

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

      <h3>Android — Chrome</h3>
      <ol>
        <li>Otevřete tuto stránku v Chrome.</li>
        <li>Klepněte na ⋮ vpravo nahoře.</li>
        <li>Zvolte „Nainstalovat aplikaci" (nebo „Přidat na plochu").</li>
        <li>Potvrďte „Nainstalovat".</li>
      </ol>

      <h3>iPhone — Safari</h3>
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

      <h3>Počítač — Chrome nebo Edge</h3>
      <ol>
        <li>Otevřete tuto stránku v Chrome nebo Edge.</li>
        <li>Klikněte na ikonu instalace v adresním řádku (monitor se šipkou).</li>
        <li>Potvrďte „Nainstalovat".</li>
      </ol>

      <p>
        Po instalaci se aplikace otevírá jako běžná aplikace s ikonou a
        funguje i offline — trénink, tahák i pokrok jsou v ní stejně jako
        tady na webu. Instalace není povinná: trénovat jde i přímo tady.
      </p>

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
