import { useEffect, useState } from "react";
import { getSessionToken, setConsent } from "../../../lib/serverAi";
import {
  SYNC_CONSENT_VERSION,
  exportSyncData,
  fetchSyncManifest,
  loadSyncState,
  migrateLocalIds,
  saveSyncState,
  syncNow,
  type InitialSyncMode,
  type SyncState,
} from "../../../lib/sync";
import type { AccountForm } from "./accountForm";
import { FEATURE_DISABLED_MESSAGE, featureDisabledClassName } from "../../../lib/featureFlags";
import { saveBlobDownload } from "../../../lib/androidShell";

interface Props {
  form: AccountForm;
  onBack: () => void;
  /** Přepínač správce pro synchronizaci (1.19.3): vypnutý =
      banner, synchronizaci nejde nově zapnout ani spustit;
      export dat a odvolání souhlasu zůstávají dostupné.
      Server synchronizaci odmítne tak jako tak (export ne). */
  syncEnabled?: boolean;
}

/**
 * Podstránka „Rodič a účet" — Synchronizace mezi zařízeními
 * (1.18.22). Právě jedno téma: vlastní souhlas sync_storage,
 * první zapnutí s volbou sloučit / server / zařízení, stav
 * synchronizace a export dat. Lokální data jsou primární,
 * aplikace funguje i bez synchronizace a offline.
 */
export default function SettingsAccountSync({ form, onBack, syncEnabled = true }: Props) {
  const { base, accountBusy, accountMsg, withAccountBusy } = form;
  const [state, setState] = useState<SyncState>(() => loadSyncState());
  const [choice, setChoice] = useState<InitialSyncMode | null>(null);
  const loggedIn = !!getSessionToken();

  useEffect(() => {
    setState(loadSyncState());
  }, [accountBusy]);

  const enable = (mode: InitialSyncMode) =>
    withAccountBusy(async () => {
      migrateLocalIds();
      await setConsent(base, "sync_storage", true, SYNC_CONSENT_VERSION, form.settings.language);
      const next = loadSyncState();
      next.enabled = true;
      next.accountEmail = form.accountEmail || next.accountEmail;
      saveSyncState(next);
      const done = await syncNow(base, mode);
      setState(done);
      setChoice(null);
      if (done.lastError) {
        return `Synchronizace je zapnutá, ale teď se nepodařila: ${done.lastError} Zkusí se znovu sama.`;
      }
      return "Synchronizace je zapnutá a data jsou sladěná.";
    });

  const startEnable = () =>
    withAccountBusy(async () => {
      migrateLocalIds();
      await setConsent(base, "sync_storage", true, SYNC_CONSENT_VERSION, form.settings.language);
      const manifest = await fetchSyncManifest(base);
      if (manifest.length === 0) {
        const next = loadSyncState();
        next.enabled = true;
        next.accountEmail = form.accountEmail || next.accountEmail;
        saveSyncState(next);
        const done = await syncNow(base, "merge");
        setState(done);
        return done.lastError
          ? `Synchronizace je zapnutá, ale teď se nepodařila: ${done.lastError}`
          : "Synchronizace je zapnutá a data jsou nahraná.";
      }
      setChoice("merge");
      return "Na serveru už data jsou. Vyberte, jak je spojit s tímto zařízením.";
    });

  const disable = () =>
    withAccountBusy(async () => {
      await setConsent(base, "sync_storage", false, SYNC_CONSENT_VERSION, form.settings.language);
      const next = loadSyncState();
      next.enabled = false;
      next.versions = {};
      next.dirty = [];
      next.lastSyncAt = null;
      saveSyncState(next);
      setState(next);
      setChoice(null);
      return "Synchronizace vypnutá a synchronizovaná data ze serveru vymazaná. Data v tomto zařízení zůstávají.";
    });

  const exportData = () =>
    withAccountBusy(async () => {
      const data = await exportSyncData(base);
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const saved = await saveBlobDownload(blob, "bezpecne-se-samem-export.json");
      if (!saved) throw new Error("Export se nepodařilo uložit.");
      return "Export stažený jako JSON.";
    });

  return (
    <div className="card">
      <h2>Synchronizace mezi zařízeními</h2>
      <p className="sub">
        Když synchronizaci zapnete, profily dětí včetně krizové karty a
        adresy, pokrok, odznaky, vlastní situace a nastavení se uloží na
        server pod účet rodiče a sladí se mezi zařízeními. Rozšířená
        synchronizace omalovánek a stavu průvodců běží jen při zapnutém
        přepínači správce. AI klíče, záznamy hovorů a koncepty patří do
        šifrovaného trezoru; rodičovský PIN, aktivní profil ani povolení
        skutečného volání se nikdy nesynchronizují.
        Bez zapnutí zůstává všechno jen v tomto zařízení a aplikace
        funguje plně i offline.
      </p>
      {!loggedIn && (
        <p className="hint-text">
          Nejdřív se přihlaste na stránce Účet rodiče — synchronizace je
          jen pro přihlášeného rodiče s ověřeným e-mailem.
        </p>
      )}
      {!syncEnabled && (
        <p className="feature-disabled-banner" role="status" id="sync-disabled-note">
          <span className="feature-disabled-note">{FEATURE_DISABLED_MESSAGE}</span>{" "}
          Synchronizaci nejde nově zapnout, export dat a odvolání souhlasu zůstávají dostupné.
        </p>
      )}
      <div className="row" style={{ marginTop: 12 }}>
        <button
          className={`toggle${state.enabled ? " on" : ""} ${!state.enabled ? featureDisabledClassName(syncEnabled) : ""}`.trim()}
          role="switch"
          aria-checked={state.enabled}
          aria-label="Synchronizace mezi zařízeními"
          aria-describedby={!syncEnabled ? "sync-disabled-note" : undefined}
          disabled={!loggedIn || accountBusy || (!syncEnabled && !state.enabled)}
          onClick={() => void (state.enabled ? disable() : startEnable())}
        />
        <span>
          Souhlasím jako zákonný zástupce s ukládáním a synchronizací
          dat dítěte na server
        </span>
      </div>
      {choice !== null && (
        <div style={{ marginTop: 12 }}>
          <p className="sub">
            Na serveru už synchronizovaná data jsou a v tomto zařízení
            také. Jak je spojit?
          </p>
          {(
            [
              ["merge", "Sloučit (doporučené) — nic se neztratí"],
              ["server", "Použít data ze serveru"],
              ["device", "Přepsat server daty z tohoto zařízení"],
            ] as [InitialSyncMode, string][]
          ).map(([mode, label]) => (
            <label key={mode} className="row" style={{ display: "flex", gap: 8 }}>
              <input
                type="radio"
                name="sync-initial"
                checked={choice === mode}
                onChange={() => setChoice(mode)}
              />
              <span>{label}</span>
            </label>
          ))}
          <button
            type="button"
            className={`btn ${featureDisabledClassName(syncEnabled)}`.trim()}
            disabled={accountBusy || !syncEnabled}
            aria-describedby={!syncEnabled ? "sync-disabled-note" : undefined}
            onClick={() => void enable(choice)}
          >
            Zapnout synchronizaci
          </button>
        </div>
      )}
      <p className="hint-text" role="status">
        {state.enabled
          ? state.lastError
            ? `Čeká na připojení: ${state.lastError}`
            : state.lastSyncAt
              ? `Synchronizováno ${new Date(state.lastSyncAt).toLocaleString("cs-CZ")}.`
              : "Synchronizace je zapnutá."
          : "Synchronizace je vypnutá."}
      </p>
      {state.enabled && (
        <div className="row">
          <button
            type="button"
            className={`btn ghost small ${featureDisabledClassName(syncEnabled)}`.trim()}
            disabled={accountBusy || !syncEnabled}
            aria-describedby={!syncEnabled ? "sync-disabled-note" : undefined}
            onClick={() =>
              void withAccountBusy(async () => {
                const done = await syncNow(base);
                setState(done);
                return done.lastError
                  ? `Synchronizace se teď nepodařila: ${done.lastError}`
                  : "Synchronizováno.";
              })
            }
          >
            Synchronizovat teď
          </button>
          <button
            type="button"
            className="btn ghost small"
            disabled={accountBusy}
            onClick={() => void exportData()}
          >
            Stáhnout export dat (JSON)
          </button>
        </div>
      )}
      <p className="hint-text">
        Odvolání souhlasu synchronizovaná data ze serveru okamžitě
        vymaže. Data v zařízení zůstanou. Právní revize podmínek stále
        čeká.
      </p>
      {accountMsg && (
        <p className="hint" style={{ marginTop: 12 }}>
          {accountMsg}
        </p>
      )}
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na Rodič a účet
      </button>
    </div>
  );
}
