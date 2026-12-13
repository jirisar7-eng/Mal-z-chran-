import { useCallback, useEffect, useState } from "react";
import {
  fetchAdminFeatureFlags,
  setAdminFeatureFlag,
  type FeatureFlag,
  type FeatureFlagAuditEntry,
} from "../../../lib/featureFlags";

interface Props { base: string; }

/**
 * Administrace přepínačů funkcí (1.19.0) — jen role admin
 * (obrazovku ukazuje jen admin a server roli ověřuje znovu).
 * Citlivá funkce se mění až po výslovném potvrzení; každá změna
 * se zapisuje do audit logu na serveru.
 */
export default function AdminFeatureFlags({ base }: Props) {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [audit, setAudit] = useState<FeatureFlagAuditEntry[]>([]);
  const [pending, setPending] = useState<FeatureFlag | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await fetchAdminFeatureFlags(base);
      setFlags(data.flags);
      setAudit(data.audit);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Přepínače se nepodařilo načíst.");
    }
  }, [base]);

  useEffect(() => { void load(); }, [load]);

  const apply = async (flag: FeatureFlag, confirm: boolean) => {
    if (busy) return;
    setBusy(true); setMsg(null);
    try {
      await setAdminFeatureFlag(base, flag.key, !flag.enabled, confirm);
      setPending(null);
      setMsg(`Funkce ${flag.name} je teď ${!flag.enabled ? "zapnutá" : "vypnutá"} pro všechny uživatele.`);
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Změna se nezdařila.");
    } finally { setBusy(false); }
  };

  const toggle = (flag: FeatureFlag) => {
    if (flag.sensitive) setPending(flag);
    else void apply(flag, false);
  };

  return (
    <section aria-label="Přepínače funkcí">
      <h3>Přepínače funkcí</h3>
      <p className="sub">
        Zapnutí a vypnutí platí pro všechny uživatele. Aplikace si stav stáhne ze serveru;
        bez spojení platí bezpečné výchozí hodnoty.
      </p>
      {msg && <p className="sub" role="status">{msg}</p>}
      {flags.length === 0 && <p className="sub">Načítám přepínače…</p>}
      {flags.map((flag) => (
        <div key={flag.key} className="card">
          <p>
            <b>{flag.name}</b> — {flag.enabled ? "zapnuto" : "vypnuto"}
            {flag.sensitive && <> · citlivá funkce</>}
          </p>
          <p className="sub">{flag.description}</p>
          {flag.updatedAt && (
            <p className="sub">Poslední změna: {flag.updatedAt}{flag.updatedBy ? ` (${flag.updatedBy})` : ""}</p>
          )}
          <button
            type="button"
            className={flag.enabled ? "btn ghost" : "btn"}
            disabled={busy}
            aria-pressed={flag.enabled}
            onClick={() => toggle(flag)}
          >
            {flag.enabled ? `Vypnout: ${flag.name}` : `Zapnout: ${flag.name}`}
          </button>
        </div>
      ))}

      {pending && (
        <div className="card" role="alertdialog" aria-label="Potvrzení citlivé funkce">
          <p>
            <b>Opravdu {pending.enabled ? "vypnout" : "zapnout"} citlivou funkci {pending.name}?</b>
          </p>
          <p className="sub">
            {pending.description} Změna platí pro všechny uživatele a zapíše se do audit logu.
          </p>
          <button type="button" className="btn" disabled={busy} onClick={() => void apply(pending, true)}>
            Ano, potvrdit změnu
          </button>
          <button type="button" className="btn ghost" disabled={busy} onClick={() => setPending(null)}>
            Ne, zpět
          </button>
        </div>
      )}

      <h3>Audit log přepínačů</h3>
      {audit.length === 0 && <p className="sub">Zatím žádná změna přepínače.</p>}
      {audit.map((entry) => (
        <p key={entry.id} className="sub">
          {entry.createdAt} · {entry.actor} · {entry.target} · {entry.detail === "on" ? "zapnuto" : "vypnuto"}
        </p>
      ))}
    </section>
  );
}
