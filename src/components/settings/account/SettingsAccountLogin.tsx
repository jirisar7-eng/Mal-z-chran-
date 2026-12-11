import {
  fetchMe,
  getSessionToken,
  loginParent,
  logoutParent,
  registerParent,
  requestPasswordReset,
} from "../../../lib/serverAi";
import type { AccountForm } from "./accountForm";

interface Props {
  form: AccountForm;
  onBack: () => void;
}

/**
 * Podstránka „Rodič a účet" — Účet rodiče (1.18.6). Právě jedno
 * téma: založení a přihlášení rodičovského účtu (e-mail + heslo).
 * Adresa backendu se nastavuje v AI dispečer → Serverová cesta.
 */
export default function SettingsAccountLogin({ form, onBack }: Props) {
  const {
    base,
    accountEmail,
    setAccountEmail,
    accountPassword,
    setAccountPassword,
    accountBusy,
    accountMsg,
    withAccountBusy,
    setServerConsentState,
    setChatgptConnected,
    persistServerState,
  } = form;
  return (
    <div className="card">
      <h2>👤 Účet rodiče (volitelný)</h2>
      <p className="sub">
        Účet zakládá jen rodič (dospělý), e-mail + heslo. Děti zůstávají
        profily pod účtem, žádný dětský login. Heslo se ukládá jen jako
        otisk (hash), nikdy jako text.
      </p>
      <p className="hint-text">
        Adresu backendu nastavíte v nastavení AI dispečera → Serverová cesta.
      </p>
      <label htmlFor="set-account-email">E-mail</label>
      <input
        type="email"
        id="set-account-email"
        value={accountEmail}
        onChange={(e) => setAccountEmail(e.target.value)}
        placeholder="rodic@example.cz"
        autoComplete="email"
      />
      <label htmlFor="set-account-password">Heslo (min. 8 znaků)</label>
      <input
        type="password"
        id="set-account-password"
        value={accountPassword}
        onChange={(e) => setAccountPassword(e.target.value)}
        placeholder="Heslo"
        autoComplete="current-password"
      />
      <div className="row">
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          disabled={accountBusy || !accountEmail.trim() || accountPassword.length < 8}
          onClick={() =>
            withAccountBusy(async () => {
              await registerParent(base, accountEmail.trim(), accountPassword);
              setAccountPassword("");
              const me = await fetchMe(base);
              if (me) {
                setServerConsentState(me.serverConsent);
                setChatgptConnected(me.chatgptConnected);
                persistServerState({ serverConsent: me.serverConsent, chatgptConnected: me.chatgptConnected });
              }
              return "Účet založený a přihlášený.";
            })
          }
        >
          Založit účet
        </button>
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          disabled={accountBusy || !accountEmail.trim() || accountPassword.length < 8}
          onClick={() =>
            withAccountBusy(async () => {
              await loginParent(base, accountEmail.trim(), accountPassword);
              setAccountPassword("");
              const me = await fetchMe(base);
              if (me) {
                setServerConsentState(me.serverConsent);
                setChatgptConnected(me.chatgptConnected);
                persistServerState({ serverConsent: me.serverConsent, chatgptConnected: me.chatgptConnected });
              }
              return "Přihlášeno.";
            })
          }
        >
          Přihlásit se
        </button>
      </div>
      <div className="row">
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          disabled={accountBusy || !getSessionToken()}
          onClick={() =>
            withAccountBusy(async () => {
              await logoutParent(base);
              setChatgptConnected(false);
              persistServerState({ chatgptConnected: false });
              return "Odhlášeno.";
            })
          }
        >
          Odhlásit se
        </button>
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          disabled={accountBusy || !accountEmail.trim()}
          onClick={() =>
            withAccountBusy(async () => {
              const msg = await requestPasswordReset(base, accountEmail.trim());
              return `${msg} Reset hesla e-mailem zatím neběží (není nastavené odesílání e-mailů) — odkaz přijde, až bude SMTP.`;
            })
          }
        >
          Zapomněl/a jsem heslo
        </button>
      </div>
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
