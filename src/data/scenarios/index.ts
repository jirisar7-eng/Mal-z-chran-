import { POZAR } from "./pozar";
import { URAZ } from "./uraz";
import { BEZVEDOMI } from "./bezvedomi";
import { ZTRACENY } from "./ztraceny";
import { NEHODA } from "./nehoda";
import { CIZINEC } from "./cizinec";
import { POPALENINA } from "./popalenina";
import { KRVACENI } from "./krvaceni";
import { PLYN } from "./plyn";
import { RODIC_NEDOMA } from "./rodic-nedoma";
import { DUSI_SE } from "./dusi-se";
import { TOPI_SE } from "./topi-se";
import { ALERGIE } from "./alergie";
import { ZLOMENINA } from "./zlomenina";
import { ZACHVAT } from "./zachvat";
import { OTRAVA } from "./otrava";
import { KOUSNUTI } from "./kousnuti";
import { POREZANI } from "./porezani";
import { VLOUPANI } from "./vloupani";
import { CIZINEC_ODVOZ } from "./cizinec-odvoz";
import { SIKANA } from "./sikana";
import { BOURKA } from "./bourka";
import { DITE_SAMO_DOMA } from "./dite-samo-doma";

/**
 * Vestavěné scénáře tréninku (23). Každý scénář je ve vlastním
 * malém souboru v tomto adresáři a nese pevné pořadové číslo
 * `seq` 1–23 (na kartě v seznamu Tréninku; pozice v seznamu se
 * po rozbalení „Více témat scénářů" může lišit). V textech se
 * používá zástupný text `{ADDR}`, který se při zobrazení nahradí
 * domácí adresou z nastavení (nebo ukázkovou adresou, když adresa
 * není vyplněná). Výpadek proudu mezi scénáře nepatří — není to
 * tísňová situace (rozhodnutí z výzkumu, návrh 1.18.7 §8).
 *
 * Otázky a odpovědi jsou od 1.18.24 větvený graf (Jiří
 * 13. 12. 2026): situace → vlastní bezpečí → volba čísla
 * (číselník) → co se stalo → kde → stav s větvemi podle
 * pozorování dítěte včetně poctivého „Nevím" → pokyn dispečera
 * podle větve → uklidnění → závěr v podmiňovacím způsobu →
 * výuková karta. Žádná past pravdy, špatná volba nekončí
 * prohrou. Obsah čeká na odbornou revizi (pendingReview).
 */
export const SCENARIOS = [
  POZAR,
  URAZ,
  BEZVEDOMI,
  ZTRACENY,
  NEHODA,
  CIZINEC,
  POPALENINA,
  KRVACENI,
  PLYN,
  RODIC_NEDOMA,
  DUSI_SE,
  TOPI_SE,
  ALERGIE,
  ZLOMENINA,
  ZACHVAT,
  OTRAVA,
  KOUSNUTI,
  POREZANI,
  VLOUPANI,
  CIZINEC_ODVOZ,
  SIKANA,
  BOURKA,
  DITE_SAMO_DOMA,
];

/** Pět nejčastějších scénářů nahoře v seznamu Tréninku (1.18.7). */
export const TOP_SCENARIO_IDS = ["pozar", "uraz", "bezvedomi", "ztraceny", "nehoda"] as const;

/** Počet scénářů za tlačítkem „Více témat scénářů" (23 − 5). */
export const HIDDEN_SCENARIO_COUNT = SCENARIOS.length - TOP_SCENARIO_IDS.length;
