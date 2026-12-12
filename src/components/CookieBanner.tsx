import { useState } from "react";
import { readConsent, writeConsent, type CookieConsent } from "../lib/consent";
import { recordVisit } from "../lib/stats";
import type { AppLanguage } from "../types";

interface Props {
  language?: AppLanguage;
  /** Promítne volbu i do nastavení statistik (rodičovská část). */
  onChoice: (accepted: boolean) => void;
}

/**
 * Cookies lišta (1.18.11) — pro rodiče. Bez souhlasu žádné
 * analytické sledování, jen nezbytné uložení volby a nastavení
 * v zařízení. Obě tlačítka stejně výrazná. Volbu lze kdykoli
 * změnit v nastavení Soukromí a data.
 */
export default function CookieBanner({ language, onChoice }: Props) {
  const [choice, setChoice] = useState<CookieConsent | null>(() => readConsent());
  if (choice !== null) return null;
  const sk = language === "sk";

  const decide = (accepted: boolean) => {
    const value: CookieConsent = accepted ? "accepted" : "rejected";
    writeConsent(value);
    setChoice(value);
    onChoice(accepted);
    // Po souhlasu se návštěva započítá i se zdrojem; bez souhlasu nic.
    if (accepted) void recordVisit();
  };

  return (
    <div className="cookie-banner" role="region" aria-label={sk ? "Súhlas s cookies" : "Souhlas s cookies"}>
      <p>
        {sk
          ? "Pre rodičov: používame len nevyhnutné uloženie v zariadení. S vaším súhlasom budeme anonymne počítať návštevy a odkiaľ návštevníci prišli (len doména odkazu a UTM parametre, bez identifikácie osoby). So súhlasom sa z IP adresy vypočíta len jednosmerný odtlačok pre denný počet unikátnych pripojení — IP sa neukladá a odtlačok sa do 48 hodín vymaže. Bez súhlasu nič analytické neodosielame."
          : "Pro rodiče: používáme jen nezbytné uložení v zařízení. S vaším souhlasem budeme anonymně počítat návštěvy a odkud návštěvníci přišli (jen doména odkazu a UTM parametry, bez identifikace osoby). Se souhlasem se z IP adresy spočítá jen jednosměrný otisk pro denní počet unikátních připojení — IP se neukládá a otisk se do 48 hodin smaže. Bez souhlasu nic analytického neodesíláme."}
      </p>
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
