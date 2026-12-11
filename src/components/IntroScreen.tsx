import SamMascot from "./SamMascot";
import { APP_VERSION, APP_VERSION_LABEL } from "../data/changelog";

/**
 * Úvodní obrazovka při prvním spuštění (1.18.0) — jen pro rodiče.
 *
 * Ukáže se jen při prvním spuštění; bez potvrzení „Přečetl jsem,
 * rozumím" se dál nejde a nejde ji přeskočit. Potvrzení se uloží
 * lokálně (lib/intro.ts) a při dalším spuštění se už neukazuje.
 * Znovu k nalezení v nápovědě (Začínáme → „Úvodní informace").
 *
 * Obsah je poctivý a jen v bodech: fáze vývoje, rizika a dva
 * seznamy — co stoprocentně funguje (jen to, co je opravdu ověřené
 * testy/buildem v 1.17.0) a co nefunguje / není hotové / není
 * ověřené. Nic se nepřehání, nic se nevymýšlí. Design přesně
 * 1.18.0: stejná paleta, Nunito, zaoblení 22 px, Sam.
 */

interface Props {
  /** firstRun = před prvním vstupem do aplikace (blokuje); revisit = z nápovědy (jen ke čtení). */
  mode: "firstRun" | "revisit";
  /** firstRun: uloží potvrzení a zavře; revisit: jen zavře. */
  onDone: () => void;
}

/** Co je ověřené testy/buildem v 1.17.0 — smí do seznamu „funguje". */
export const INTRO_WORKS: string[] = [
  "10 tréninkových situací, číselník a simulovaný hovor s dispečerem",
  "AI dispečer (vlastní klíč rodiče) i volný hovor bez scénáře, se všemi pojistkami",
  "Cvičné osobnosti dispečera (Hasič Tom, Zdravotnice Lucka, Policistka Ema, Operátor Sam)",
  "Krizová karta (tahák), brzda Nevím co říct, hvězdičky a odznaky",
  "Kvíz na adresu, profily dětí, avatary, varianty pro kluky, holky a dospělé",
  "Hlasové odpovídání, piktogramy u odpovědí, denní tip, tmavý režim",
  "Menu, landing, tipy, statistiky, podněty rodičů, Podpora a podmínky užití",
  "Registrace rodiče a souhlas se serverovým hovorem; automatické aktualizace",
  "Vlastní AI endpoint (BYOAI) a tabulka modelů s trénováním",
];

/** Co nefunguje / není hotové / není ověřené — poctivě sem, ne do „funguje". */
export const INTRO_NOT_WORKING: string[] = [
  "Synchronizace dat mezi zařízeními — chybí úplně (žádný sync endpoint ani logika v aplikaci)",
  "Živé testy AI s reálným klíčem — neproběhly, zůstávají na Jiřím",
  "Vizuální kontrola na reálném telefonu — neproběhla",
  "Odborná revize zdravotnických scénářů a tipů — neproběhla",
  "Reset hesla e-mailem — neběží, není SMTP (požadavek se jen uloží)",
  "Nasazení na server a sjednocení jedné platformy — není dokončené ani ověřené",
];

export default function IntroScreen({ mode, onDone }: Props) {
  return (
    <div className="card intro-card">
      <div className="intro-hero">
        <SamMascot width={96} />
        <div>
          <span className="train-badge">BETA · {APP_VERSION}</span>
          <h2>Než začnete trénovat</h2>
          <p className="sub">
            Tohle je zkušební verze, ne hotový produkt. Přečtěte si prosím,
            co aplikace umí — a co zatím neumí.
          </p>
        </div>
      </div>

      <h3>Verze {APP_VERSION_LABEL}</h3>
      <p>
        Bezpečně se Samem je pořád ve vývoji a testuje se s prvními rodinami.
        Některé věci už fungují spolehlivě, jiné se teprve dokončují
        a ověřují. Nic tu není hotové „napořád" — aplikace se bude měnit.
      </p>

      <h3>Na co si dát pozor</h3>
      <ul className="intro-list">
        <li>Zdravotnické scénáře a tipy čekají na odbornou revizi — neberte je jako schválené návody.</li>
        <li>AI dispečer je jen trénink a nikdy netvrdí, že pomoc je na cestě.</li>
        <li>Aplikace nenahrazuje skutečné volání ani první pomoc — v krizi volejte 112.</li>
        <li>Reset hesla e-mailem neběží (není SMTP). Nasazení na server a sjednocení jedné platformy není dokončené ani ověřené.</li>
        <li>Živé testy AI s reálným klíčem nejsou hotové.</li>
      </ul>

      <h3>Co stoprocentně funguje</h3>
      <ul className="intro-list intro-works">
        {INTRO_WORKS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h3>Co nefunguje, není hotové nebo není ověřené</h3>
      <ul className="intro-list intro-not-working">
        {INTRO_NOT_WORKING.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <p className="hint-text">
        Bezpečně se Samem je práce studia Synthesis, součást projektu Táta má
        právo. Podrobnosti jsou v podmínkách užití a v nápovědě.
      </p>

      <button type="button" className="btn" onClick={onDone}>
        {mode === "firstRun" ? "Přečetl jsem, rozumím" : "Zavřít"}
      </button>
      {mode === "firstRun" && (
        <p className="small-note">Bez potvrzení se do aplikace nedostanete — úvodní informace nejdou přeskočit.</p>
      )}
    </div>
  );
}
