/**
 * Podněty od rodičů (1.15.0) — formulář + veřejný seznam schválených
 * podnětů.
 *
 * Souhlas se zveřejněním je nepovinný: bez něj podnět zůstane
 * soukromý, se souhlasem se veřejně ukáže až po schválení. Kontakt je nepovinný a nikdy se
 * veřejně nezobrazuje. Když backend není dostupný, podnět se uloží
 * jako koncept a rodič ho může zkusit odeslat znovu. Schválené
 * podněty se vypisují Reactem (escapované), nikdy přes
 * dangerouslySetInnerHTML.
 */

import { useEffect, useState } from "react";
import {
  FEEDBACK_CONTACT_MAX_LENGTH,
  FEEDBACK_MAX_LENGTH,
  FEEDBACK_MIN_LENGTH,
  clearFeedbackDraft,
  loadApprovedFeedback,
  loadFeedbackDraft,
  saveFeedbackDraft,
  submitFeedback,
  validateFeedback,
} from "../lib/feedback";
import type { FeedbackItem } from "../lib/feedback";
import { IconSpeak } from "./MenuIcons";

interface Props {
  onBack: () => void;
}

export default function FeedbackScreen({ onBack }: Props) {
  const [draft] = useState(() => loadFeedbackDraft());
  const [text, setText] = useState(draft?.text ?? "");
  const [contact, setContact] = useState(draft?.contact ?? "");
  const [publishConsent, setPublishConsent] = useState(draft?.publishConsent ?? false);
  const [errors, setErrors] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const [sentPublishConsent, setSentPublishConsent] = useState(false);
  const [savedOffline, setSavedOffline] = useState(false);
  const [sending, setSending] = useState(false);
  const [approved, setApproved] = useState<FeedbackItem[] | null>(null);
  const [listLoaded, setListLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    void loadApprovedFeedback().then((items) => {
      if (!alive) return;
      setApproved(items);
      setListLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const send = async () => {
    const validation = validateFeedback(text, contact, publishConsent);
    if (!validation.ok) {
      setErrors(validation.errors);
      return;
    }
    setErrors([]);
    setSending(true);
    const result = await submitFeedback({ text, contact, publishConsent });
    setSending(false);
    if (result.ok) {
      clearFeedbackDraft();
      setSentPublishConsent(publishConsent);
      setSent(true);
      setSavedOffline(false);
      setText("");
      setContact("");
      setPublishConsent(false);
    } else if (result.error === "backend") {
      saveFeedbackDraft({ text, contact, publishConsent });
      setSavedOffline(true);
    } else {
      setErrors(["Podnět se nepodařilo odeslat — zkontroluj vyplnění a zkus to znovu."]);
    }
  };

  return (
    <div className="card help">
      <h2><IconSpeak size={24} /> Podnět pro nás</h2>
      <p className="sub">
        Máš nápad, co zlepšit, nebo nám chceš něco říct? Napiš nám — podněty
        od rodičů nám pomáhají program Bezpečně se Samem vylepšovat.
      </p>

      {sent ? (
        <div className="check" role="status">
          {sentPublishConsent
            ? "Děkujeme! Podnět jsme přijali se souhlasem se zveřejněním — veřejně se může ukázat až po schválení."
            : "Děkujeme! Podnět jsme přijali jako soukromý — bez souhlasu se zveřejněním se veřejně neukáže."}
        </div>
      ) : (
        <div>
          <label htmlFor="feedback-text">
            Tvůj podnět ({FEEDBACK_MIN_LENGTH}–{FEEDBACK_MAX_LENGTH} znaků, povinný)
          </label>
          <textarea
            id="feedback-text"
            required
            aria-invalid={errors.length > 0 && text.trim().length < FEEDBACK_MIN_LENGTH || undefined}
            aria-describedby={errors.length > 0 ? "feedback-errors" : undefined}
            value={text}
            maxLength={FEEDBACK_MAX_LENGTH}
            rows={5}
            onChange={(e) => setText(e.target.value)}
            placeholder="Například: Přidejte situaci, kdy se dítě ztratí v obchodě…"
            style={{ width: "100%", marginTop: 6, marginBottom: 12 }}
          />
          <label htmlFor="feedback-contact">
            Kontakt na tebe (nepovinný, max. {FEEDBACK_CONTACT_MAX_LENGTH} znaků)
          </label>
          <input
            id="feedback-contact"
            type="text"
            autoComplete="email"
            value={contact}
            maxLength={FEEDBACK_CONTACT_MAX_LENGTH}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Třeba e-mail — jen pro nás, veřejně se neukáže"
            style={{ width: "100%", marginTop: 6, marginBottom: 12 }}
          />
          <label style={{ display: "block", marginBottom: 12 }}>
            <input
              type="checkbox"
              checked={publishConsent}
              onChange={(e) => setPublishConsent(e.target.checked)}
            />{" "}
            Souhlasím se zveřejněním podnětu (nepovinné)
          </label>
          <p className="sub">
            Bez souhlasu podnět zůstane soukromý. Se souhlasem se může
            ukázat veřejně na této stránce, až po schválení. Kontakt se
            veřejně nikdy neukáže.
          </p>
          <details className="song-lyrics">
            <summary style={{ display: "list-item", padding: "10px 0" }}>Jak dlouho podnět uchováváme</summary>
            <p className="sub">
              Schválený podnět se na serveru uchovává nejvýš 1 rok, zamítnutý
              se maže do 30 dnů a kontakt se po vyřízení podnětu smaže.
              Souhlas se zveřejněním jde odvolat — napište nám přes nový
              podnět nebo kontaktem v podmínkách užití.
            </p>
          </details>
          {errors.length > 0 && (
            <div role="alert" id="feedback-errors" style={{ marginBottom: 12 }}>
              {errors.map((err) => (
                <div key={err}>⚠️ {err}</div>
              ))}
            </div>
          )}
          {savedOffline && (
            <div role="status" style={{ marginBottom: 12 }}>
              Odeslání se teď nepovedlo — server není dostupný. Podnět jsme
              uložili do tohoto zařízení, nic se neztratilo.
              <div style={{ marginTop: 8 }}>
                <button type="button" className="btn blue small" onClick={() => void send()} disabled={sending}>
                  Zkusit odeslat znovu
                </button>
              </div>
            </div>
          )}
          <button type="button" className="btn blue" onClick={() => void send()} disabled={sending || text.trim().length < FEEDBACK_MIN_LENGTH}>
            {sending ? "Odesílám…" : "Odeslat podnět"}
          </button>
        </div>
      )}

      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)", marginTop: 16 }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Schválené podněty od rodičů</summary>
      {!listLoaded && <p>Načítám podněty…</p>}
      {listLoaded && approved === null && (
        <p>
          Seznam schválených podnětů se teď nenačetl — server není dostupný.
          Zkus to prosím později.
        </p>
      )}
      {listLoaded && approved !== null && approved.length === 0 && (
        <p>Zatím tu žádné schválené podněty nejsou — buď první, kdo nám napíše.</p>
      )}
      {listLoaded && approved !== null && approved.length > 0 && (
        <ul>
          {approved.map((item) => (
            <li key={item.id}>
              {item.text}
              <br />
              <small>{new Date(item.createdAt).toLocaleDateString("cs-CZ")}</small>
            </li>
          ))}
        </ul>
      )}

      </details>

      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
