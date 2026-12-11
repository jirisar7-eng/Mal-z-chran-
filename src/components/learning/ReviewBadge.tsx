import { REVIEW_BADGE_TEXT } from "../../data/learning185";

/**
 * Odznak „Čeká na odborné schválení" — jen v rodičovských částech
 * (nastavení „Témata výuky"). Dítěti se od 1.18.8 nezobrazuje:
 * štítek mu nic neříká a mate; informace o čekání na odbornou
 * revizi patří rodičům (nápověda, průvodce pro rodiče).
 */
export default function ReviewBadge() {
  return <span className="review-badge">{REVIEW_BADGE_TEXT}</span>;
}
