/**
 * „Kdy volat které číslo" (1.18.7) — piktogramové dlaždice situací
 * podle linek. Situace jsou odvozené přesně z 23 scénářů a jejich
 * linek (scenarioId odkazuje na scénář), nic navíc. Barvy linek jsou
 * stálé: 112 #18332E, 150 #D96A4E, 155 #C23B4E, 158 #3E7FB8.
 * 116 111 sem nepatří — není to tísňové číslo (viz Linka bezpečí).
 */

export interface NumberTile {
  /** Krátký popisek situace (pro dítě, min. 17 px). */
  label: string;
  /** Ilustrace dlaždice (public/illustrations/). */
  illustration: string;
  /** Scénář, ze kterého situace vychází; null = obecná rada 112. */
  scenarioId: string | null;
}

export interface NumberSection {
  number: string;
  name: string;
  color: string;
  tiles: NumberTile[];
}

export const NUMBER_SECTIONS: NumberSection[] = [
  {
    number: "150",
    name: "Hasiči",
    color: "#D96A4E",
    tiles: [
      { label: "Hoří", illustration: "illustrations/fire.svg", scenarioId: "pozar" },
      { label: "Zápach plynu", illustration: "illustrations/gas.svg", scenarioId: "plyn" },
      { label: "Bouřka a povodeň", illustration: "illustrations/bourka.svg", scenarioId: "bourka" },
    ],
  },
  {
    number: "155",
    name: "Záchranka",
    color: "#C23B4E",
    tiles: [
      { label: "Někdo se zranil", illustration: "illustrations/injury.svg", scenarioId: "uraz" },
      { label: "Někdo nereaguje", illustration: "illustrations/unresponsive.svg", scenarioId: "bezvedomi" },
      { label: "Dopravní nehoda", illustration: "illustrations/accident.svg", scenarioId: "nehoda" },
      { label: "Popálenina", illustration: "illustrations/burn.svg", scenarioId: "popalenina" },
      { label: "Silné krvácení", illustration: "illustrations/bleeding.svg", scenarioId: "krvaceni" },
      { label: "Dusí se", illustration: "illustrations/choking.svg", scenarioId: "dusi-se" },
      { label: "Topí se", illustration: "illustrations/drowning.svg", scenarioId: "topi-se" },
      { label: "Alergická reakce", illustration: "illustrations/allergy.svg", scenarioId: "alergie" },
      { label: "Zlomenina / pád z výšky", illustration: "illustrations/fracture.svg", scenarioId: "zlomenina" },
      { label: "Epileptický záchvat", illustration: "illustrations/seizure.svg", scenarioId: "zachvat" },
      { label: "Otrava", illustration: "illustrations/poisoning.svg", scenarioId: "otrava" },
      { label: "Kousnutí zvířetem", illustration: "illustrations/bite.svg", scenarioId: "kousnuti" },
      { label: "Pořezání", illustration: "illustrations/cut.svg", scenarioId: "porezani" },
    ],
  },
  {
    number: "158",
    name: "Policie",
    color: "#3E7FB8",
    tiles: [
      { label: "Ztratil jsem se", illustration: "illustrations/lost.svg", scenarioId: "ztraceny" },
      { label: "Cizí člověk", illustration: "illustrations/stranger.svg", scenarioId: "cizinec" },
      { label: "Vloupání", illustration: "illustrations/vloupani.svg", scenarioId: "vloupani" },
      { label: "Cizí člověk nabízí odvoz", illustration: "illustrations/cizinec-odvoz.svg", scenarioId: "cizinec-odvoz" },
      { label: "Šikana — ubližují právě teď", illustration: "illustrations/sikana.svg", scenarioId: "sikana" },
    ],
  },
  {
    number: "112",
    name: "Tísňová linka",
    color: "#18332E",
    tiles: [
      { label: "Rodič není doma a něco se rozbilo", illustration: "illustrations/alone.svg", scenarioId: "rodic-nedoma" },
      { label: "Dítě samo doma", illustration: "illustrations/dite-samo-doma.svg", scenarioId: "dite-samo-doma" },
      { label: "Nevím, co se stalo", illustration: "illustrations/linka-bezpeci.svg", scenarioId: null },
      { label: "Víc věcí najednou", illustration: "illustrations/accident.svg", scenarioId: null },
      { label: "Když si nejsi jistý/á", illustration: "illustrations/stranger.svg", scenarioId: null },
    ],
  },
];
