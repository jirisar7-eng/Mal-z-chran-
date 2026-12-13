import { useCallback, useEffect, useState } from "react";
import { IconShield } from "../../MenuIcons";
import {
  decideFeedback,
  fetchAdminStats,
  fetchAdminUsers,
  fetchPendingFeedback,
  deleteCallLogReport,
  fetchCallLogReport,
  fetchCallLogReports,
  fetchPendingTickets,
  setTicketStatus,
  setUserRole,
  type AdminStats,
  type AdminUser,
  type PendingFeedback,
  type CallLogReportSummary,
  type PendingTicket,
} from "../../../lib/admin";
import AdminFeatureFlags from "./AdminFeatureFlags";
import AdminLicenses from "./AdminLicenses";
import { CONTROL_BASE_URL } from "../../../lib/control";

interface Props {
  base: string;
  onBack: () => void;
}

/**
 * Administrace (RBAC, 1.18.15) — vidí ji jen účet s rolí admin.
 * Jedna obrazovka: statistiky, čekající podněty, tickety a role
 * účtů. Server roli ověřuje při každém požadavku; kdyby mezitím
 * byla odebraná, server vrátí 403 a tady se ukáže chyba.
 */
export default function SettingsAccountAdmin({ base, onBack }: Props) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [feedback, setFeedback] = useState<PendingFeedback[]>([]);
  const [tickets, setTickets] = useState<PendingTicket[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [logReports, setLogReports] = useState<CallLogReportSummary[]>([]);
  const [logDetail, setLogDetail] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, f, t, u, lr] = await Promise.all([
        fetchAdminStats(base),
        fetchPendingFeedback(base),
        fetchPendingTickets(base),
        fetchAdminUsers(base),
        fetchCallLogReports(base).catch(() => []),
      ]);
      setStats(s);
      setFeedback(f);
      setTickets(t);
      setUsers(u);
      setLogReports(lr);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Načtení se nezdařilo.");
    }
  }, [base]);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (fn: () => Promise<void>, done: string) => {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg(done);
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Akce se nezdařila.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <h2><IconShield size={24} /> Administrace</h2>
      <p className="sub">Jen pro administrátory. Přepínače funkcí, licence, podněty, tickety, statistiky a role účtů.</p>
      {msg && <p className="sub" role="status">{msg}</p>}

      <h3>Synthesis Control</h3>
      <p className="sub">
        Aktivní klíče instalací a přepínače funkcí všech aplikací Synthesis
        jsou v univerzální administraci Synthesis Control. Přepínače a
        licence Sama níže zůstávají a platí dál pro tuto aplikaci.
      </p>
      <p className="sub">
        <a
          href={`${CONTROL_BASE_URL}/admin`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Otevřít administraci Synthesis Control
        </a>
      </p>

      <AdminFeatureFlags base={base} />

      <AdminLicenses base={base} />

      <h3>Záznamy hovorů od rodičů ({logReports.length})</h3>
      <p className="sub">Anonymizované záznamy odeslané rodiči se souhlasem k vylepšení odpovědí dispečera. Mažou se nejpozději po 180 dnech.</p>
      {logReports.length === 0 && <p className="sub">Žádná hlášení záznamů.</p>}
      {logReports.map((r) => (
        <div key={r.id} className="card">
          <p className="sub">#{r.id} · {r.createdAt} · verze {r.appVersion} · {r.language} · hovorů: {r.logCount}</p>
          <div className="row">
            <button type="button" className="btn ghost small" style={{ flex: 1 }} disabled={busy}
              onClick={() => void act(async () => setLogDetail(JSON.stringify(await fetchCallLogReport(base, r.id), null, 2)), "Detail načten.")}>
              Zobrazit záznamy
            </button>
            <button type="button" className="btn ghost small" style={{ flex: 1 }} disabled={busy}
              onClick={() => void act(() => deleteCallLogReport(base, r.id), "Hlášení smazáno.")}>
              Smazat hlášení
            </button>
          </div>
        </div>
      ))}
      {logDetail && <pre data-no-translate style={{ whiteSpace: "pre-wrap", fontSize: 14 }}>{logDetail}</pre>}

      <h3>Statistiky</h3>
      {stats ? (
        <p className="sub">
          Návštěvy: {stats.visits} · zahájené tréninky: {stats.trainingsStarted} · dokončené:{" "}
          {stats.trainingsCompleted}
          {stats.uniqueToday !== null && <> · unikátních připojení dnes: {stats.uniqueToday}</>}
        </p>
      ) : (
        <p className="sub">Načítám…</p>
      )}

      <h3>Čekající podněty ({feedback.length})</h3>
      {feedback.length === 0 && <p className="sub">Žádné čekající podněty.</p>}
      {feedback.map((f) => (
        <div key={f.id} className="card">
          <p>{f.text}</p>
          <p className="sub">
            {f.publishConsent
              ? "Se souhlasem ke zveřejnění — po schválení se může ukázat veřejně."
              : "Soukromý podnět — bez souhlasu se zveřejněním, veřejně se neukáže ani po schválení."}
          </p>
          {f.contact && <p className="sub">Kontakt: {f.contact}</p>}
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => void act(() => decideFeedback(base, f.id, "approve"), "Podnět schválený.")}
          >
            Schválit
          </button>
          <button
            type="button"
            className="btn ghost"
            disabled={busy}
            onClick={() => void act(() => decideFeedback(base, f.id, "reject"), "Podnět zamítnutý.")}
          >
            Zamítnout
          </button>
        </div>
      ))}

      <h3>Čekající tickety ({tickets.length})</h3>
      {tickets.length === 0 && <p className="sub">Žádné čekající tickety.</p>}
      {tickets.map((t) => (
        <div key={t.id} className="card">
          <p>
            <b>{t.category}</b> — {t.message}
          </p>
          <p className="sub">
            {t.name ?? ""} {t.email ?? ""} · stav: {t.status}
          </p>
          <button
            type="button"
            className="btn ghost"
            disabled={busy}
            onClick={() => void act(() => setTicketStatus(base, t.id, "in_progress"), "Ticket se vyřizuje.")}
          >
            Vyřizuju
          </button>
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => void act(() => setTicketStatus(base, t.id, "resolved"), "Ticket vyřízený.")}
          >
            Vyřízeno
          </button>
        </div>
      ))}

      <h3>Účty a role ({users.length})</h3>
      {users.map((u) => (
        <div key={u.id} className="card">
          <p>
            {u.email} — <b>{u.role === "admin" ? "administrátor" : "uživatel"}</b>
          </p>
          {u.role === "admin" ? (
            <button
              type="button"
              className="btn ghost"
              disabled={busy}
              onClick={() => void act(() => setUserRole(base, u.id, "user"), "Role změněná na uživatele.")}
            >
              Odebrat admina
            </button>
          ) : (
            <button
              type="button"
              className="btn ghost"
              disabled={busy}
              onClick={() => void act(() => setUserRole(base, u.id, "admin"), "Účet je teď administrátor.")}
            >
              Udělat admina
            </button>
          )}
        </div>
      ))}

      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
