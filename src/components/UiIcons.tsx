/**
 * Drobné UI ikony (1.15.2) — vlastní SVG místo emoji.
 * Kostka pro „Náhodná situace", výstražný trojúhelník pro
 * upozornění „Tohle je jen trénink". Barva se dědí z `currentColor`.
 */

interface Props {
  size?: number;
}

export function DiceIcon({ size = 24 }: Props) {
  return (
    <svg
      className="dice-ico"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="currentColor" fillOpacity="0.14" />
      <circle cx="8.3" cy="8.3" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="15.7" cy="8.3" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="8.3" cy="15.7" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="15.7" cy="15.7" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WarningIcon({ size = 20 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4L21 20H3L12 4z" fill="currentColor" fillOpacity="0.14" />
      <path d="M12 10v4.5" />
      <circle cx="12" cy="17.2" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}
