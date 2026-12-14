/**
 * Kontakt (1.18.4) — obrazovka ve „Více" pro rodiče: nahlášení chyby,
 * dotaz nebo nápad na zlepšení.
 *
 * Jedno téma, jedna obrazovka. E-mail je povinný (jinak nejde
 * odpovědět), jméno nepovinné. Zpráva se nikdy nezveřejňuje
 * a e-mail se po vyřízení smaže — viz podmínky užití.
 * Když backend není dostupný, zpráva se uloží jako koncept
 * a rodič ji může zkusit odeslat znovu.
 */

import { useState } from "react";
import {
  CONTACT_CATEGORIES,
  CONTACT_MESSAGE_MAX_LENGTH,
  CONTACT_MESSAGE_MIN_LENGTH,
  CONTACT_NAME_MAX_LENGTH,
  clearContactDraft,
  loadContactDraft,
  saveContactDraft,
  submitContact,
  validateContact,
} from "../lib/contact";
import type { ContactCategoryId } from "../lib/contact";

interface Props {
  onBack: () => void;
}

export default function ContactScreen({ onBack }: Props) {
  const [draft] = useState(() => loadContactDraft());
  const [name, setName] = useState(draft?.name ?? "");
  const [email, setEmail] = useState(draft?.email ?? "");
  const [category, setCategory] = useState<ContactCategoryId>(draft?.category ?? "bug");
  const [message, setMessage] = useState(draft?.message ?? "");
  const [errors, setErrors] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const [savedOffline, setSavedOffline] = useState(false);
  const [sending, setSending] = useState(false);

  const send = async () => {
    const validation = validateContact({ name, email, category, message });
    if (!validation.ok) {
      setErrors(validation.errors);
      return;
    }
    setErrors([]);
    setSending(true);
    const result = await submitContact({ name, email, category, message });
    setSending(false);
    if (result.ok) {
      clearContactDraft();
      setSent(true);
      setSavedOffline(false);
      setName("");
      setEmail("");
      setCategory("bug");
      setMessage("");
    } else if (result.error === "backend") {
      saveContactDraft({ name, email, category, message });
      setSavedOffline(true);
    } else {
      setErrors(["Zprávu se nepodařilo odeslat — zkontroluj vyplnění a zkus to znovu."]);
    }
  };

  return (
    <div className="card help">
      <h2>Kontakt</h2>
      <p className="sub">
        Našel jsi chybu, máš dotaz, nebo nápad, co zlepšit? Napiš nám —
        odpovíme na e-mail, který zadáš.
      </p>

      {sent ? (
        <div className="check" role="status">
          Děkujeme! Zpráva je odeslaná, ozveme se na zadaný e-mail.
          <div style={{ marginTop: 12 }}>
            <button type="button" className="btn blue" onClick={onBack}>
              Zpět
            </button>
          </div>
        </div>
      ) : (
        <div>
          <label htmlFor="contact-name">
            Jméno (nepovinné, max. {CONTACT_NAME_MAX_LENGTH} znaků)
          </label>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            value={name}
            maxLength={CONTACT_NAME_MAX_LENGTH}
            onChange={(e) => setName(e.target.value)}
            placeholder="Třeba Jana"
            style={{ width: "100%", marginTop: 6, marginBottom: 12 }}
          />
          <label htmlFor="contact-email">E-mail (povinný — jinak ti nemůžeme odpovědět)</label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={errors.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || undefined}
            aria-describedby={errors.length > 0 ? "contact-errors" : undefined}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tvoj@email.cz"
            style={{ width: "100%", marginTop: 6, marginBottom: 12 }}
          />
          <label htmlFor="contact-category">Kategorie</label>
          <select
            id="contact-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ContactCategoryId)}
            style={{ width: "100%", marginTop: 6, marginBottom: 12 }}
          >
            {CONTACT_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <label htmlFor="contact-message">
            Zpráva ({CONTACT_MESSAGE_MIN_LENGTH}–{CONTACT_MESSAGE_MAX_LENGTH} znaků, povinná)
          </label>
          <textarea
            id="contact-message"
            required
            aria-invalid={errors.length > 0 && message.trim().length < CONTACT_MESSAGE_MIN_LENGTH || undefined}
            aria-describedby={errors.length > 0 ? "contact-errors" : undefined}
            value={message}
            maxLength={CONTACT_MESSAGE_MAX_LENGTH}
            rows={5}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Například: V kvízu na adresu se mi nedaří odeslat odpověď…"
            style={{ width: "100%", marginTop: 6, marginBottom: 12 }}
          />
          <p className="sub">
            E-mail použijeme jen na odpověď. Po vyřízení zprávy ho smažeme.
            Text zprávy u nás zůstane pro evidenci a nikde se nezveřejňuje.
            Podrobněji v podmínkách užití.
          </p>
          {errors.length > 0 && (
            <div role="alert" id="contact-errors" style={{ marginBottom: 12 }}>
              {errors.map((err) => (
                <div key={err}>⚠️ {err}</div>
              ))}
            </div>
          )}
          {savedOffline && (
            <div role="status" style={{ marginBottom: 12 }}>
              Odeslání se teď nepovedlo — server není dostupný. Zprávu jsme
              uložili do tohoto zařízení, nic se neztratilo.
              <div style={{ marginTop: 8 }}>
                <button type="button" className="btn blue small" onClick={() => void send()} disabled={sending}>
                  Zkusit odeslat znovu
                </button>
              </div>
            </div>
          )}
          <button type="button" className="btn blue" onClick={() => void send()} disabled={sending || !email.trim() || message.trim().length < 10}>
            {sending ? "Odesílám…" : "Odeslat zprávu"}
          </button>
          <button type="button" className="btn ghost" onClick={onBack} style={{ marginLeft: 8 }}>
            Zpět
          </button>
        </div>
      )}
    </div>
  );
}
