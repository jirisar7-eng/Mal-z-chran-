/**
 * Vánoční vzhled — jemný, klidný, statický.
 * Výchozí zapnutý v prosinci; rodič ho může v nastavení Vzhled
 * kdykoli zapnout/vypnout a volba pak platí celý rok.
 * Žádné animace ani blikání: jen statické vločky v pozadí,
 * čepice na Samovi a zeleno-červené akcenty (styles.css).
 * Klidný režim ani prefers-reduced-motion tím nejsou dotčeny,
 * protože se nic nehýbe.
 */
export function isChristmasSeason(date: Date = new Date()): boolean {
  return date.getMonth() === 11; // prosinec
}

/** undefined = automaticky podle měsíce, jinak volba rodiče. */
export function resolveChristmasTheme(
  setting: boolean | undefined,
  date: Date = new Date(),
): boolean {
  return setting ?? isChristmasSeason(date);
}
