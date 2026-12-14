import { useEffect, useRef, useState } from "react";
import { readConsent, writeConsent, type CookieConsent } from "../lib/consent";
import type { AppLanguage } from "../types";

interface Props {
  language?: AppLanguage;
  /** Promítne volbu i do nastavení statistik (rodičovská část). */
  onChoice: (accepted: boolean) => void;
}

/**
 * Cookies lišta (1.18.11, změna 1.18.21, zkrácení 1.18.22 podle
 * auditu UX 13. 12. 2026) — pro rodiče. Krátká věta a tlačítka
 * hned viditelná, celý právní text pod „Více informací“.
 * Souhrnné anonymní statistiky běží všem bez souhlasu; souhlas
 * se týká jen denního otisku IP pro unikátní připojení — logika
 * souhlasu se zkrácením nemění. Obě tlačítka stejně výrazná.
 * Volbu lze kdykoli změnit v nastavení Soukromí a data.
 */
export default function CookieBanner({ language, onChoice }: Props) {
  const [choice, setChoice] = useState<CookieConsent | null>(() => readConsent());
  const bannerRef = useRef<HTMLDivElement | null>(null);

  // Banner nesmí překrývat obsah ani spodní navigaci: sedí nad
  // navigací (styles.css) a stránce se přidá spodní rezerva podle
  // jeho skutečné výšky (i po rozbalení „Více informací"), aby šel
  // všechen obsah doscrollovat nad banner. Po volbě rezerva zmizí.
  useEffect(() => {
    if (choice !== null) return;
    const el = bannerRef.current;
    if (!el) return;
    document.body.classList.add("has-cookie-banner");
    const apply = () => {
      document.documentElement.style.setProperty(
        "--cookie-banner-height",
        `${Math.ceil(el.getBoundingClientRect().height)}px`,
      );
    };
    apply();
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(apply) : null;
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      document.body.classList.remove("has-cookie-banner");
      document.documentElement.style.removeProperty("--cookie-banner-height");
    };
  }, [choice]);

  if (choice !== null) return null;
  const sk = language === "sk";

  const decide = (accepted: boolean) => {
    const value: CookieConsent = accepted ? "accepted" : "rejected";
    writeConsent(value);
    setChoice(value);
    onChoice(accepted);
    // Návštěva už je započítaná anonymně při startu aplikace
    // (1.18.21) — znovu se nepočítá, aby součet nebyl dvojnásobný.
    // Unikátní připojení se se souhlasem započítá od další návštěvy.
  };

  return (
    <div ref={bannerRef} className="cookie-banner" role="region" aria-label={sk ? "Súhlas s cookies" : "Souhlas s cookies"}>
      <p>
        {sk
          ? "Pre rodičov: anonymné štatistiky počítame u všetkých; unikátne pripojenia (odtlačok IP) len s vaším súhlasom."
          : "Pro rodiče: anonymní statistiky počítáme u všech; unikátní připojení (otisk IP) jen s vaším souhlasem."}
      </p>
      <details style={{ marginBottom: 12 }}>
        <summary style={{ cursor: "pointer", fontWeight: 700, display: "list-item", padding: "10px 0" }}>
          {sk ? "Viac informácií" : "Více informací"}
        </summary>
        <p style={{ marginTop: 8 }}>
          {sk
            ? "Pre rodičov: používame len nevyhnutné uloženie v zariadení. Návštevy, začaté a dokončené tréningy a odkiaľ návštevníci prišli (len doména odkazu a UTM parametre) počítame anonymne u všetkých — bez cookies, bez identifikácie osoby a bez ukladania IP adresy. Len s vaším súhlasom sa navyše z IP adresy vypočíta jednosmerný odtlačok pre denný počet unikátnych pripojení — IP sa neukladá a odtlačok sa do 48 hodín vymaže. Odmietnutie anonymné súčty nezastaví, zastaví len unikátne pripojenia."
            : "Pro rodiče: používáme jen nezbytné uložení v zařízení. Návštěvy, zahájené a dokončené tréninky a odkud návštěvníci přišli (jen doména odkazu a UTM parametry) počítáme anonymně u všech — bez cookies, bez identifikace osoby a bez ukládání IP adresy. Jen s vaším souhlasem se navíc z IP adresy spočítá jednosměrný otisk pro denní počet unikátních připojení — IP se neukládá a otisk se do 48 hodin smaže. Odmítnutí anonymní součty nezastaví, zastaví jen unikátní připojení."}
        </p>
      </details>
      <div className="cookie-banner-actions">
        <button className="btn" onClick={() => decide(true)}>
          {sk ? "Súhlasím" : "Souhlasím"}
        </button>
        <button className="btn ghost" onClick={() => decide(false)}>
          {sk ? "Nesúhlasím" : "Nesouhlasím"}
        </button>
      </div>
    </div>
  );
}
