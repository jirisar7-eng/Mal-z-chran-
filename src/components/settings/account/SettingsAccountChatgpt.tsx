import { disconnectChatgpt, getChatgptAuthorizeUrl, getSessionToken } from "../../../lib/serverAi";
import type { AccountForm } from "./accountForm";

interface Props {
  form: AccountForm;
  onBack: () => void;
}

/**
 * Podstránka „Rodič a účet" — ChatGPT účet (1.18.6). Právě jedno
 * téma: připojení ChatGPT účtu pro serverovou cestu AI dispečera.
 */
export default function SettingsAccountChatgpt({ form, onBack }: Props) {
  const {
    base,
    accountBusy,
    accountMsg,
    chatgptConnected,
    setChatgptConnected,
    chatgptEmail,
    setChatgptEmail,
    withAccountBusy,
    persistServerState,
    onHelp,
  } = form;
  return (
    <div className="card">
      <h2>💬 ChatGPT účet (serverová cesta)</h2>
      <p className="sub">
        Připojený ChatGPT účet volá server místo svého klíče.
      </p>
      <p className="hint-text">
        Stav:{" "}
        <b>
          {chatgptConnected
            ? `Připojeno${chatgptEmail ? ` (${chatgptEmail})` : ""}`
            : "Nepřipojeno"}
        </b>
        . Jen Plus/Pro, jen Responses API, vyžaduje schválení OpenAI
        (limited trial pro hostované aplikace). Claude přes účet nejde —
        jen přes API klíč z Console (ten v této verzi nepřidáváme).
      </p>
      {!getSessionToken() && (
        <p className="hint-text">
          Tlačítka jsou zatím neaktivní: nejdřív se přihlaste
          k rodičovskému účtu (podstránka Přihlášení) a udělte souhlas
          se serverovým ukládáním. Bez účtu a souhlasu ChatGPT účet
          připojit nejde.
        </p>
      )}
      {getSessionToken() && chatgptConnected && (
        <p className="hint-text">Účet je připojený — připojit znovu jde až po odpojení.</p>
      )}
      <div className="row">
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          disabled={accountBusy || !getSessionToken() || chatgptConnected}
          onClick={() =>
            withAccountBusy(async () => {
              const url = await getChatgptAuthorizeUrl(base);
              window.open(url, "_blank", "noopener");
              return "Otevřeli jsme přihlášení k ChatGPT — po schválení se vraťte sem a stav se obnoví při dalším otevření nastavení.";
            })
          }
        >
          Připojit ChatGPT účet
        </button>
        <button
          type="button"
          className="btn ghost small"
          style={{ flex: 1, marginTop: 0 }}
          disabled={accountBusy || !getSessionToken() || !chatgptConnected}
          onClick={() =>
            withAccountBusy(async () => {
              await disconnectChatgpt(base);
              setChatgptConnected(false);
              setChatgptEmail(null);
              persistServerState({ chatgptConnected: false });
              return "ChatGPT účet odpojen — tokeny smazány ze serveru.";
            })
          }
        >
          Odpojit ChatGPT účet
        </button>
      </div>
      {accountMsg && (
        <p className="hint" style={{ marginTop: 12 }}>
          {accountMsg}
        </p>
      )}
      <p style={{ marginTop: 12 }}>
        <button type="button" className="footer-link" onClick={() => onHelp("server-ai")}>
          Jak funguje serverová cesta →
        </button>
      </p>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na Rodič a účet
      </button>
    </div>
  );
}
