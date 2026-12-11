/**
 * Tipy k situacím (1.15.0) — co dělat v dané situaci, zobrazené po
 * dokončení hovoru na ScoreScreen.
 *
 * Tipy vycházejí JEN z toho, co už je ve scénářích: bezpečnostní kroky
 * před hovorem (safetyBefore), kroky po hovoru (safetyAfter) a protokol
 * hovoru (říct, co se stalo, říct adresu, nechat telefon zapnutý,
 * nezavěsit první). Nevymýšlejí žádné nové lékařské postupy.
 *
 * `medical: true` = tip patří ke zdravotnickému scénáři. Zdravotnické
 * scénáře (plyn, bezvědomí, krvácení, popálenina, úraz) zatím nebyly
 * odborně revidovány — jejich tipy se proto na obrazovce hodnocení
 * označují „Čeká na odborné schválení".
 */

export interface ScenarioTip {
  text: string;
  /** true = zdravotnický tip, čeká na odborné schválení. */
  medical: boolean;
}

/** Id zdravotnických scénářů — jejich tipy jsou označené jako zdravotnické. */
export const MEDICAL_SCENARIO_IDS = [
  "plyn",
  "bezvedomi",
  "krvaceni",
  "popalenina",
  "uraz",
  // Nové zdravotnické scénáře 1.18.7 (11–18) — čekají na odborné schválení.
  "dusi-se",
  "topi-se",
  "alergie",
  "zlomenina",
  "zachvat",
  "otrava",
  "kousnuti",
  "porezani",
] as const;

export type MedicalScenarioId = (typeof MEDICAL_SCENARIO_IDS)[number];

export function isMedicalScenario(scenarioId: string): boolean {
  return (MEDICAL_SCENARIO_IDS as readonly string[]).includes(scenarioId);
}

/** Tipy pro každý z 23 vestavěných scénářů (2–4 na scénář). */
export const TIPS: Record<string, ScenarioTip[]> = {
  pozar: [
    { text: "Nejdřív jdi ven a zavři za sebou dveře. Nikdy se nevracej dovnitř pro věci.", medical: false },
    { text: "Dispečerovi řekni, co hoří a kde — celou adresu: ulice, číslo domu a město.", medical: false },
    { text: "Zůstaň venku a nech telefon zapnutý — dispečer může volat zpátky.", medical: false },
  ],
  uraz: [
    { text: "Nejdřív se podívej, jestli je kolem tebe bezpečno.", medical: true },
    { text: "Zůstaň u něj a nech telefon zapnutý.", medical: true },
    { text: "Dispečerovi řekni, co se stalo a kde jste — celou adresu.", medical: true },
  ],
  bezvedomi: [
    { text: "Zůstaň u člověka, ale nic mu nedávej jíst ani pít.", medical: true },
    { text: "Zkus zjistit, jestli dýchá — polož ucho k jeho ústům a poslouchej.", medical: true },
    { text: "Když dýchá, polož ho na bok a zůstaň u něj.", medical: true },
    { text: "Nech telefon zapnutý — dispečer může volat zpátky.", medical: true },
  ],
  ztraceny: [
    { text: "Zůstaň, kde jsi. Nikam nechoď.", medical: false },
    { text: "Zavolej 158 a řekni, kde jsi a že nemůžeš najít nikoho známého.", medical: false },
    { text: "Zůstaň na místě a nech telefon zapnutý.", medical: false },
  ],
  nehoda: [
    { text: "Nechoď na silnici. Jdi na chodník a dávej na sebe pozor.", medical: false },
    { text: "Dispečerovi řekni, co se stalo a kde jste — celou adresu.", medical: false },
    { text: "Zůstaň na chodníku a nech telefon zapnutý.", medical: false },
  ],
  cizinec: [
    { text: "Neotvírej cizím lidem. Zůstaň v bytě.", medical: false },
    { text: "Když se bojíš, zavolej 158 a řekni, že jsi doma sám nebo sama.", medical: false },
    { text: "Neotvírej nikomu, koho neznáš, a nech telefon zapnutý.", medical: false },
  ],
  popalenina: [
    { text: "Nesahej na horkou vodu ani na konvici. Jdi kousek dál a pak volej.", medical: true },
    { text: "Na popáleninu nic nedávej, jen ji chlaď studenou vodou, když ti to dispečer řekne.", medical: true },
    { text: "Nech telefon u sebe a zapnutý.", medical: true },
  ],
  krvaceni: [
    { text: "Nesahej do rány. Přitlač na ni čistý kapesník nebo ručník.", medical: true },
    { text: "Nepouštěj kapesník z rány a nech telefon zapnutý.", medical: true },
    { text: "Dispečerovi řekni, kde jste a že ten člověk hodně krvácí.", medical: true },
  ],
  plyn: [
    { text: "Otevři okno, jdi ven a nic nezapínej ani nevypínej — ani světlo. Pak volej zvenku.", medical: true },
    { text: "Zůstaň venku a nechoď dovnitř, dokud hasiči neřeknou, že je to bezpečné.", medical: true },
    { text: "Nech telefon zapnutý.", medical: true },
  ],
  "dusi-se": [
    { text: "Zůstaň u něj a mluv na něj.", medical: true },
    { text: "Dispečerovi řekni, co se stalo a kde jste — celou adresu.", medical: true },
    { text: "Zkus zjistit, jestli dýchá — poslouchej u jeho úst.", medical: true },
    { text: "Nech telefon zapnutý — dispečer může volat zpátky.", medical: true },
  ],
  "topi-se": [
    { text: "Do vody za ním nechoď. Zůstaň na břehu.", medical: true },
    { text: "Zůstaň u něj na břehu a mluv na něj.", medical: true },
    { text: "Dispečerovi řekni, co se stalo a kde jste — celou adresu.", medical: true },
    { text: "Nech telefon zapnutý — dispečer může volat zpátky.", medical: true },
  ],
  alergie: [
    { text: "Zůstaň u něj a zavolej na někoho dospělého.", medical: true },
    { text: "Dispečerovi řekni, co se stalo a kde jste — celou adresu.", medical: true },
    { text: "Zkus zjistit, jestli dýchá — poslouchej u jeho úst.", medical: true },
    { text: "Nech telefon zapnutý — dispečer může volat zpátky.", medical: true },
  ],
  zlomenina: [
    { text: "Nejdřív se podívej, jestli je kolem tebe bezpečno.", medical: true },
    { text: "Řekni mu, ať se nehýbe, a zůstaň u něj.", medical: true },
    { text: "Dispečerovi řekni, co se stalo a kde jste — celou adresu.", medical: true },
    { text: "Nech telefon zapnutý.", medical: true },
  ],
  zachvat: [
    { text: "Nic mu nedávej do úst.", medical: true },
    { text: "Zůstaň u něj a zavolej na někoho dospělého.", medical: true },
    { text: "Dispečerovi řekni, co se stalo a kde jste — celou adresu.", medical: true },
    { text: "Nech telefon zapnutý — dispečer může volat zpátky.", medical: true },
  ],
  otrava: [
    { text: "Nic mu nedávej jíst ani pít.", medical: true },
    { text: "Zůstaň u něj a zavolej na někoho dospělého.", medical: true },
    { text: "Dispečerovi řekni, co se stalo a kde jste — celou adresu.", medical: true },
    { text: "Nech telefon zapnutý — dispečer může volat zpátky.", medical: true },
  ],
  kousnuti: [
    { text: "Odejdi od zvířete kousek dál, kde je bezpečno.", medical: true },
    { text: "Přitlač mu na ránu kapesník a nepouštěj.", medical: true },
    { text: "Dispečerovi řekni, co se stalo a kde jste — celou adresu.", medical: true },
    { text: "Nech telefon zapnutý — dispečer může volat zpátky.", medical: true },
  ],
  porezani: [
    { text: "Nesahej do rány. Přitlač na ni čistý kapesník.", medical: true },
    { text: "Nepouštěj kapesník z rány a nech telefon zapnutý.", medical: true },
    { text: "Dispečerovi řekni, kde jste a že ten člověk krvácí.", medical: true },
  ],
  vloupani: [
    { text: "Když je u vás doma někdo cizí, zůstaň, kde jsi, a nechoď k němu.", medical: false },
    { text: "Zamkni se, kde jsi, a nechoď ven, když je u dveří.", medical: false },
    { text: "Dispečerovi řekni celou adresu a nech telefon zapnutý.", medical: false },
  ],
  "cizinec-odvoz": [
    { text: "K cizímu autu nechoď a nikdy si nesedej.", medical: false },
    { text: "Jdi pryč, k lidem nebo do obchodu, a řekni to někomu dospělému.", medical: false },
    { text: "Dispečerovi popiš auto a člověka a řekni, kde jsi.", medical: false },
  ],
  sikana: [
    { text: "Když ti někdo ubližuje nebo vyhrožuje, řekni to hned někomu dospělému.", medical: false },
    { text: "Jdi pryč od něj, k lidem, a zůstaň u nich.", medical: false },
    { text: "Když jsi v nebezpečí právě teď, zavolej 158 a řekni, kde jsi.", medical: false },
    { text: "Linka bezpečí 116 111: bezplatná linka pro děti a studenty do 26 let, zdarma, nonstop, anonymní. Není to tísňové číslo — když ti někdo ubližuje právě teď, volej 158.", medical: false },
  ],
  bourka: [
    { text: "Při bouřce jdi dovnitř a nechoď pod stromy.", medical: false },
    { text: "Do vody nikdy nechoď a zůstaň na suchém místě.", medical: false },
    { text: "Dispečerovi řekni, kde jsi — adresu nebo místo — a nech telefon zapnutý.", medical: false },
    { text: "112 funguje vždy — když si nejsi jistý/á, kterou složku volat, volej 112.", medical: false },
  ],
  "dite-samo-doma": [
    { text: "Když jsi doma sám nebo sama a bojíš se, zůstaň uvnitř.", medical: false },
    { text: "Neotvírej nikomu cizímu.", medical: false },
    { text: "Zavolej 112 nebo někomu dospělému a řekni, kde jsi.", medical: false },
  ],
  "rodic-nedoma": [
    { text: "Zůstaň, kde jsi. Nesahej na rozbité věci — ani na vodu, když teče.", medical: false },
    { text: "Když nevíš, co dělat, zavolej 112 a zeptej se dispečera.", medical: false },
    { text: "Nech telefon u sebe. Když ti dispečer řekne, zavolej někomu dospělému.", medical: false },
  ],
};

/** Tipy pro daný scénář; pro neznámé (vlastní) scénáře prázdné pole. */
export function getTipsForScenario(scenarioId: string): ScenarioTip[] {
  return TIPS[scenarioId] ?? [];
}
