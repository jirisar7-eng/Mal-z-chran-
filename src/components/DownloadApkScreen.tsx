/**
 * Stránka ke stažení aplikace pro Android (1.11.0) — APK, návod
 * na instalaci a vysvětlení, proč je aplikace bezpečná i mimo
 * Google Play. Jen informace pro rodiče, žádné osobní údaje,
 * žádné volání, žádné vyskakovací okno.
 *
 * Název souboru obsahuje verzi (maly-zachranar-1.18.2.apk), aby se
 * po stažení nestávalo „maly-zachranar-android-debug.apk (1)".
 */

import { useEffect, useState } from "react";
import { APP_VERSION } from "../data/changelog";
import { checkApkAvailable } from "../lib/updateManager";
import { recordApkDownload } from "../lib/stats";

/** Verze Android aplikace, kterou stránka nabízí ke stažení. */
export const APK_VERSION = "1.18.7";

/**
 * Původ APK 1.18.7: postaví se z Android stromu (versionName 1.18.7,
 * versionCode 23). Podpisový certifikát zůstává stejný
 * debug klíč jako od 1.15.3 (SHA-256 5e9d6ffb…4cef).
 * SHA-256 souboru APK 1.18.7.
 */
export const APK_PROVENANCE = {
  versionName: "1.18.7",
  versionCode: 23,
  /** SHA-256 souboru maly-zachranar-1.18.7.apk. */
  fileSha256: "904d5a9e0f3a90283dc979afa2cfc19740ab27a3be41a1ee7cbc080ba3c4ab9b",
  /** SHA-256 podpisového certifikátu (debug klíč, od 1.15.3 nový). */
  certificateSha256:
    "5e9d6ffbef13341c63b192abe2d73e6cc0edbf2590d2634b5cf75a7e84104cef",
  /** Commit webu, ze kterého APK vychází (GitHub, ověřeno) — doplní se po pushi 1.18.7. */
  commit: "",
  /** Upozornění: od 1.15.3 je APK podepsaná novým debug klíčem —
      instalace přes 1.15.2 nejde, starou verzi je potřeba odinstalovat. */
  signatureNote:
    "Od verze 1.15.3 nový podpisový klíč — aktualizace z 1.15.2 nejde, je potřeba odinstalovat starou verzi.",
};

interface Props {
  onBack: () => void;
}

export default function DownloadApkScreen({ onBack }: Props) {
  /**
   * Dostupnost APK (1.18.7): soubor `/maly-zachranar-<verze>.apk`
   * se na web nasazuje až s touto verzí — dokud tam není, stránka
   * to poctivě řekne a tlačítko ke stažení se neukáže (místo
   * nefunkčního odkazu a rozporu „soubor se objeví" vs. „stáhněte
   * tlačítkem"). Kontrola je HEAD požadavek (updateManager,
   * stejný vzor jako kontrola aktualizací): žádný fetch v prostředí
   * nebo chyba sítě = nedostupné. `null` = zatím se zjišťuje.
   */
  const [apkAvailable, setApkAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    if (typeof fetch !== "function") {
      setApkAvailable(false);
      return;
    }
    let alive = true;
    void checkApkAvailable(fetch, `/maly-zachranar-${APK_VERSION}.apk`).then((ok) => {
      if (alive) setApkAvailable(ok);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="card help">
      <h2>📱 Stáhnout aplikaci pro Android</h2>
      <p className="sub">
        Vývoj Android aplikace (APK) je dočasně pozastavený. Webová verze
        a PWA fungují a vyvíjejí se dál — na Androidu je můžete používat
        přes prohlížeč. O obnovení vývoje APK budeme informovat tady.
        Poslední vydané APK 1.18.7 je dál ke stažení níže.
      </p>
      <p>
        Verze webu: {APP_VERSION}. Verze APK ke stažení: {APK_VERSION} —{" "}
        {apkAvailable === null
          ? "zjišťuji, jestli je soubor APK už na webu…"
          : apkAvailable
            ? "soubor APK je k dispozici ke stažení."
            : "soubor APK se objeví po nasazení této verze na web."}
      </p>

      {apkAvailable ? (
        <>
          <a
            className="btn blue"
            href={`/maly-zachranar-${APK_VERSION}.apk`}
            download
            onClick={() => void recordApkDownload()}
          >
            ⬇️ Stáhnout APK (verze {APK_VERSION})
          </a>
          <p>
            Stažení funguje — soubor je na této adrese. Stejná aplikace dál
            funguje i tady v prohlížeči, instalace není povinná.
          </p>
        </>
      ) : apkAvailable === false ? (
        <p>
          Tlačítko ke stažení se tu objeví, až bude soubor na webu. Stejná
          aplikace dál funguje i tady v prohlížeči, instalace není povinná.
        </p>
      ) : null}

      <h3>Co je APK</h3>
      <p>
        APK je instalační soubor pro Android — stejná aplikace, jakou znáte
        z tohoto webu, jen zabalená do telefonu. Po instalaci má Bezpečně se Samem vlastní ikonu na ploše a otevře se jako běžná aplikace,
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
        <li>
          Neobsahuje reklamy. Osobní údaje dítěte (jméno, adresa, pokrok)
          zůstávají jen v telefonu — s výjimkami v dalším bodě.
        </li>
        <li>
          Aplikace sama neodesílá žádná osobní data — pokrok, nastavení
          i krizová karta zůstávají jen v telefonu. Výjimky, o kterých
          mají rodiče vědět: AI dispečer, když ho rodič zapne (zredigovaná
          historie hovoru na Google Gemini — bez jména, telefonu
          a e-mailu; adresa z krizové karty se předat může, jen když je
          AI zapnuté), hlasový vstup (audio může jít přes Web Speech API
          prohlížeče) a anonymní statistiky (jen počty, bez jmen a adres;
          jdou vypnout v nastavení).
        </li>
        <li>
          Nepotřebuje žádná zbytečná oprávnění. Internet používá pro AI
          dispečera (jen když ho rodič zapne) a pro anonymní statistiky
          a podněty (statistiky jdou vypnout). Mikrofon jen pro hlasové
          odpovídání, a jen když ho rodič povolí.
        </li>
        <li>
          Je to jen tréninková aplikace — z ní se doopravdy nikam nevolá.
        </li>
      </ul>

      <h3>Jak nainstalovat — krok za krokem</h3>
      <ol>
        <li>{apkAvailable === false ? "Až bude soubor na webu, stáhněte ho tlačítkem nahoře." : "Stáhněte APK tlačítkem nahoře."}</li>
        <li>Otevřete stažený soubor (v oznámení, nebo ve stažených souborech).</li>
        <li>
          Když telefon řekne, že instalace z neznámých zdrojů je
          zablokována: povolte instalaci z prohlížeče — Nastavení →
          Aplikace → Chrome (nebo váš prohlížeč) → Povolit instalaci
          z neznámých zdrojů.
        </li>
        <li>Potvrďte „Instalovat".</li>
        <li>Otevřete aplikaci „Bezpečně se Samem".</li>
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
      <p className="hint-text">
        Původ této APK: verze {APK_PROVENANCE.versionName} (versionCode{" "}
        {APK_PROVENANCE.versionCode})
        {APK_PROVENANCE.fileSha256 ? (
          <>
            , SHA-256 souboru <code>{APK_PROVENANCE.fileSha256}</code>
          </>
        ) : (
          " — APK této verze zatím není postavená, otisk souboru se doplní po buildu"
        )}
        , SHA-256 podpisového certifikátu{" "}
        <code>{APK_PROVENANCE.certificateSha256}</code>.{" "}
        {APK_PROVENANCE.signatureNote}
      </p>

      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
