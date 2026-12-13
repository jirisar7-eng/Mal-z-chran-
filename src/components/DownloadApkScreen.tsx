/**
 * Informace o aplikaci pro Android (APK) — 1.18.17, nález P0
 * auditu 1.18.16: poslední vydaná APK 1.18.7 má kritické vady
 * (ve slovenštině se může zaseknout, AI dispečer v ní může
 * spadnout), takže se ke stažení nenabízí. Tahle obrazovka je
 * jen informační: vysvětluje vady a doporučuje webovou verzi
 * nebo PWA. Žádné tlačítko ke stažení ani odkaz na soubor APK
 * tu záměrně není, dokud nebude opravená APK.
 */

import { APP_VERSION } from "../data/changelog";
import { IconMobile } from "./MenuIcons";

interface Props {
  onBack: () => void;
}

export default function DownloadApkScreen({ onBack }: Props) {
  return (
    <div className="card help">
      <h2><IconMobile size={24} /> Aplikace pro Android (APK) zatím není ke stažení</h2>
      <p className="sub">
        Poslední vydaná APK 1.18.7 má známé vážné vady, proto jsme ji stáhli z webu a ke stažení ji nenabízíme.
      </p>
      <p>
        Verze webu: {APP_VERSION}. Webová verze a PWA fungují a vyvíjejí se dál — na Androidu je můžete používat přes prohlížeč.
      </p>

      <h3>Jaké vady APK 1.18.7 má</h3>
      <ul>
        <li>Ve slovenštině se aplikace může zaseknout a přestat reagovat.</li>
        <li>AI dispečer v ní může spadnout, takže hovor s dispečerem nemusí fungovat.</li>
        <li>Může si držet zastaralý uložený AI model, který už nemusí fungovat.</li>
      </ul>
      <p>
        Vývoj Android aplikace je dočasně pozastavený a opravená APK zatím neexistuje. O obnovení vývoje APK budeme informovat tady.
      </p>

      <h3>Co používat místo APK</h3>
      <p>
        Trénujte přímo na webu v prohlížeči, nebo si aplikaci nainstalujte jako PWA — vlastní ikona na ploše, funguje i offline a otevře se jako běžná aplikace.
      </p>
      <p>
        Pokud máte APK 1.18.7 z dřívějška nainstalovanou, doporučujeme místo ní používat webovou verzi nebo PWA.
      </p>

      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
