/**
 * Denní tip pro rodiče (1.8.0) — krátký tip k nácviku, každý den jiný.
 * Zobrazuje se jen v přehledu pro rodiče, nikdy u dítěte. Rotace podle
 * dne v roce, takže se tipy opakují po týdnu. Žádné hodnocení, jen nápad
 * na společný trénink.
 */

export const PARENT_TIPS: string[] = [
  "Dnes si s dítětem jen řekněte adresu nahlas — ulice, číslo domu, město. Stačí jedna minuta.",
  "Zahrajte si, že jste dispečer vy: zavolejte dítěti „na zkoušku“ a nechte ho, ať vám řekne, co se stalo.",
  "Zeptejte se dítěte, co by udělalo, kdyby hořelo v kuchyni. Pak si to spolu projděte krok za krokem.",
  "Dnes trénujte jen jednu věc: říct celé jméno a kolik je dítěti let. Opakování dělá jistotu.",
  "Ukažte dítěti, kde je v domě telefon a že ho má nechat zapnutý, když volá o pomoc.",
  "Povídejte si o tom, kdy volat 112 a kdy stačí říct dospělému. Dítě se nemusí bát zeptat.",
  "Zkuste dnes jinou situaci než včera — i malá změna učí dítě, že každá situace je jiná.",
];

/** Tip na daný den (výchozí dnes). */
export function tipForDate(date: Date = new Date()): string {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  return PARENT_TIPS[dayOfYear % PARENT_TIPS.length];
}
