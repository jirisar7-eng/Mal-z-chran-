/**
 * Přímé odkazy do Účtu rodiče (1.18.17, nález P1-2 auditu 1.18.16).
 *
 * - `?ucet=1` (nebo `#ucet`) z prezentačního webu,
 * - `?reset=<token>` z e-mailu na reset hesla (1.18.16),
 * - `#overeni=<token>` z e-mailu na ověření e-mailu (1.18.17) —
 *   token je ve fragmentu, ne v query, takže se neposílá na
 *   server a neskončí v logu proxy; backend tak odkaz posílá.
 *
 * Reset a ověření z tokenu běží od 1.18.21 (ROD-269/273) na úzké
 * obrazovce bez PIN brány (AccountTokenScreen) — neodemyká PIN
 * ani nastavení. ?ucet=1 bez tokenu dál jde přes PIN jako jinde.
 * Při takové návštěvě se úvodní obrazovka ani průvodce pro rodiče
 * nesmí postavit před akci z odkazu — dřív se
 * při nepotvrzeném intru ukázalo intro a průvodce a klik na krok
 * průvodce čekající účet/reset přepsal. Potlačení intra/průvodce
 * platí jen pro tuhle návštěvu: potvrzení intra se nezapisuje,
 * takže příští běžná návštěva intro ukáže jako obvykle.
 *
 * Čisté funkce bez DOM, aby šly testovat v node; App je volá
 * už v useState initializeru podle URL, takže intro ani neblikne.
 */

export interface AccountDeepLink {
  /** Token z odkazu ?reset=… (null = odkaz není reset). */
  resetToken: string | null;
  /** Token z odkazu #overeni=… (null = odkaz není ověření e-mailu). */
  verifyToken: string | null;
}

/**
 * Rozpozná přímý odkaz do Účtu rodiče z query stringu a hashe.
 * Vrací null, když adresa žádný takový odkaz nenese.
 */
export function parseAccountDeepLink(search: string, hash: string): AccountDeepLink | null {
  const params = new URLSearchParams(search);
  const resetToken = params.get("reset") || null;
  // Ověření e-mailu chodí jen fragmentem #overeni=<token> (backend
  // ho tak posílá); ?verify= se záměrně nepodporuje, aby token
  // nikdy nešel v query stringu na server / do logů.
  let verifyToken: string | null = null;
  if (hash.startsWith("#overeni=")) {
    const raw = hash.slice("#overeni=".length);
    try {
      verifyToken = decodeURIComponent(raw) || null;
    } catch {
      verifyToken = raw || null;
    }
  }
  if (params.get("ucet") === null && !resetToken && !verifyToken && hash !== "#ucet") {
    return null;
  }
  return { resetToken, verifyToken };
}

/** Akce z tokenu v odkazu: reset má přednost před ověřením. */
export function deepLinkTokenKind(
  deepLink: AccountDeepLink | null,
): "reset" | "verify" | null {
  if (!deepLink) return null;
  if (deepLink.resetToken) return "reset";
  if (deepLink.verifyToken) return "verify";
  return null;
}

/**
 * Vyžaduje přímý odkaz PIN bránu? Jen ?ucet=1 bez tokenu —
 * reset/ověření z e-mailu PIN nevyžadují (ROD-269/273).
 */
export function requiresPinForDeepLink(deepLink: AccountDeepLink | null): boolean {
  return deepLink !== null && deepLinkTokenKind(deepLink) === null;
}

/**
 * Má se při načtení ukázat úvodní obrazovka? Jen když ještě není
 * potvrzená A návštěva nepřišla přes přímý odkaz do Účtu rodiče.
 * Potlačení je jen pro tuhle návštěvu — potvrzení se nezapisuje.
 */
export function shouldOpenIntroOnLoad(
  introAcknowledged: boolean,
  deepLink: AccountDeepLink | null,
): boolean {
  return !introAcknowledged && deepLink === null;
}

/**
 * Smí se průvodce pro rodiče sám nabídnout po intru? Při návštěvě
 * přes přímý odkaz ne — rodič míří do Účtu rodiče, ne do průvodce.
 */
export function shouldOfferGuideOnLoad(deepLink: AccountDeepLink | null): boolean {
  return deepLink === null;
}

/**
 * Klik na krok průvodce nesmí přepsat čekající účet/reset/ověření:
 * dokud čeká token z e-mailového odkazu, vede krok průvodce do
 * Účtu rodiče (kde se reset/ověření dokončí), ne na svůj cíl.
 * Bez čekajícího tokenu platí cíl kroku beze změny.
 */
export function resolveGuideNavigation<T>(hasPendingAccountToken: boolean, target: T, accountTarget: T): T {
  return hasPendingAccountToken ? accountTarget : target;
}
