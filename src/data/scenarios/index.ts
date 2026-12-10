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

/**
 * Vestavěné scénáře tréninku (10). Každý scénář je ve vlastním malém
 * souboru v tomto adresáři. V textech se používá zástupný text `{ADDR}`,
 * který se při zobrazení nahradí domácí adresou z nastavení
 * (nebo ukázkovou adresou, když adresa není vyplněná).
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
];
