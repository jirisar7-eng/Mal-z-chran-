/**
 * Stránka ke stažení aplikace pro Android (1.11.0) — APK, návod
 * na instalaci a vysvětlení, proč je aplikace bezpečná i mimo
 * Google Play. Jen informace pro rodiče, žádné osobní údaje,
 * žádné volání, žádné vyskakovací okno.
 *
 * Název souboru obsahuje verzi (maly-zachranar-1.15.0.apk), aby se
 * po stažení nestávalo „maly-zachranar-android-debug.apk (1)".
 */

import { APP_VERSION } from "../data/changelog";
import { recordApkDownload } from "../lib/stats";

/** Verze Android aplikace, kterou stránka nabízí ke stažení. */
export const APK_VERSION = "1.15.0";

interface Props {
  onBack: () => void;
}

export default function DownloadApkScreen({ onBack }: Props) {
  return (
    <div className="card help">
      <h2>📱 Stáhnout aplikaci pro Android</h2>
      <p className="sub">
        Malý záchranář jako aplikace do telefonu — soubor má asi 10&nbsp;MB.
      </p>
      <p>
        Verze webu: {APP_VERSION}. Verze APK ke stažení: {APK_VERSION} — je to
        aktuální postavená verze Android aplikace.
      </p>

      <a
        className="btn blue"
        href={`/maly-zachranar-${APK_VERSION}.apk`}
        download
        onClick={() => void recordApkDownload()}
      >
        ⬇️ Stáhnout APK (verze {APK_VERSION})
      </a>
      <p>
        Stažení bude fungovat po nasazení této verze na web — soubor se pak
        objeví na této adrese. Stejná aplikace dál funguje i tady v prohlížeči,
        instalace není povinná.
      </p>

      <h3>Co je APK</h3>
      <p>
        APK je instalační soubor pro Android — stejná aplikace, jakou znáte
        z tohoto webu, jen zabalená do telefonu. Po instalaci má Malý
        záchranář vlastní ikonu na ploše a otevře se jako běžná aplikace,
        bez adresního řádku.
      </p>
      <p>
        V Google Play zatím není, protože je to zkušební verze pro
        naši skupinu. Do obchodu půjde později, až bude hotová a
        otestovaná.
      </p>

      <h3>Proč je bezpečná, i když není z Google Play</h3>
      <ul>
        <li>
          Aplikace je postavená z veřejného zdrojového kódu na GitHubu —{" "}
          <a
            href="https://github.com/jirisar7-eng/Mal-z-chran-"
            target="_blank"
            rel="noreferrer"
          >
            github.com/jirisar7-eng/Mal-z-chran-
          </a>
          . Kdokoliv se může podívat, co aplikace dělá.
        </li>
        <li>Neobsahuje reklamy a nesbírá žádná data o dítěti.</li>
        <li>
          Sama aplikace nic neodesílá — výjimka je jen AI dispečer, když
          ho rodič zapne (zredigovaná historie hovoru na Google Gemini),
          a hlasový vstup (audio může jít přes Web Speech API
          prohlížeče). Pokrok, nastavení i krizová karta zůstávají jen
          v telefonu.
        </li>
        <li>
          Nepotřebuje žádná zbytečná oprávnění. Internet používá jen pro
          AI dispečera, a jen když ho rodič v nastavení zapne. Mikrofon
          jen pro hlasové odpovídání, a jen když ho rodič povolí.
        </li>
        <li>
          Je to jen tréninková aplikace — z ní se doopravdy nikam nevolá.
        </li>
      </ul>

      <h3>Jak nainstalovat — krok za krokem</h3>
      <ol>
        <li>Stáhněte APK tlačítkem nahoře.</li>
        <li>Otevřete stažený soubor (v oznámení, nebo ve stažených souborech).</li>
        <li>
          Když telefon řekne, že instalace z neznámých zdrojů je
          zablokována: povolte instalaci z prohlížeče — Nastavení →
          Aplikace → Chrome (nebo váš prohlížeč) → Povolit instalaci
          z neznámých zdrojů.
        </li>
        <li>Potvrďte „Instalovat".</li>
        <li>Otevřete aplikaci „Malý záchranář".</li>
      </ol>
      <p>
        Po instalaci můžete povolení instalace z neznámých zdrojů zase
        vypnout — aplikace bude dál fungovat.
      </p>

      <h3>Co dělat, když telefon varuje</h3>
      <p>
        Android varuje u každé aplikace, která není z Google Play — je to
        normální a neznamená to, že je se souborem něco špatně. Telefon
        jen upozorňuje, že aplikaci nezkontroloval obchod.
      </p>
      <p>
        Že je soubor ten pravý, poznáte podle dvou věcí: soubor se jmenuje{" "}
        <b>maly-zachranar-{APK_VERSION}.apk</b> a stahujete ho z oficiálního webu{" "}
        <b>zachranar.tatovacesta.cz</b>. Nestahujte ho z jiných stránek
        ani z odkazů, které vám někdo pošle.
      </p>

      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
