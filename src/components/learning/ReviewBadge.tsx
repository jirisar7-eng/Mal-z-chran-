import { REVIEW_BADGE_TEXT } from "../../data/learning185";

/**
 * Odznak „Čeká na odborné schválení" (1.18.5) — stejné znění jako
 * u stávajících zdravotnických tipů. Ukazuje se v seznamu i v detailu
 * položky, která čeká na odbornou revizi (zdraví / požární bezpečnost).
 */
export default function ReviewBadge() {
  return <span className="review-badge">{REVIEW_BADGE_TEXT}</span>;
}
