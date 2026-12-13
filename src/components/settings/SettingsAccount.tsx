import { useCallback, useEffect, useState } from "react";
import {
  fetchChatgptStatus,
  fetchMe,
  getApiBase,
  getKnownAccountEmail,
  getSessionToken,
  peekPendingResetToken,
  peekPendingVerifyToken,
} from "../../lib/serverAi";
import type { Settings } from "../../types";
import type { AccountForm } from "./account/accountForm";
import SettingsAccountLogin from "./account/SettingsAccountLogin";
import SettingsAccountConsent from "./account/SettingsAccountConsent";
import SettingsAccountChatgpt from "./account/SettingsAccountChatgpt";
import SettingsAccountAdmin from "./account/SettingsAccountAdmin";
import { IconPerson, IconShield } from "../MenuIcons";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
  /** Otevře nápovědu (sekce serverové cesty AI). */
  onHelp: (section?: "server-ai") => void;
  /** Otevře podmínky užití (odkaz u souhlasu při registraci). */
  onTerms?: () => void;
}

type AccountSubpage = "login" | "consent" | "chatgpt" | "admin";

/**
 * Nastavení pro rodiče — Rodič a účet (1.18.6, dřív sekce
 * v nastavení AI dispečera; 1.18.6 rozděleno do podstránek).
 * Hub + tři podstránky, každá právě jedno téma:
 * - Účet rodiče (založení a přihlášení, e-mail + heslo)
 * - Souhlas se serverovým ukládáním (souhlas + výmaz ze serveru)
 * - ChatGPT účet (připojení pro serverovou cestu AI)
 *
 * Účet zakládá jen rodič (dospělý). Děti zůstávají profily pod
 * účtem, žádný dětský login. Aplikace funguje plně i bez účtu, jen
 * lokálně. Souhlas a připojení ChatGPT se ukládají hned přes
 * serverové volání. Adresa backendu se nastavuje v AI dispečer →
 * Serverová cesta (dřív tu byla duplicitně i tady).
 *
 * Stav účtu (UCET-026) je vidět nahoře v hubu i na podstránce
 * Účet rodiče ve všech stavech. Stav se znovu načítá při návratu
 * z podstránky i po přihlášení/registraci (UCET-018), takže
 * ověřený admin vidí Administraci hned, bez reloadu stránky.
 */
export default function SettingsAccount({ settings, onSave, onBack, onHelp, onTerms }: Props) {
  const ai = settings.ai;
  // Odkaz z e-mailu na reset hesla (1.18.16) i na ověření
  // e-mailu (1.18.17) otevře rovnou Účet rodiče, ne rozcestník.
  const [subpage, setSubpage] = useState<AccountSubpage | null>(() =>
    peekPendingResetToken() || peekPendingVerifyToken() ? "login" : null,
  );
  const [serverConsent, setServerConsentState] = useState(ai?.serverConsent ?? false);
  const [accountEmail, setAccountEmail] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountMsg, setAccountMsg] = useState<string | null>(null);
  const [chatgptConnected, setChatgptConnected] = useState(ai?.chatgptConnected ?? false);
  const [chatgptEmail, setChatgptEmail] = useState<string | null>(null);
  const [role, setRole] = useState<"user" | "admin">("user");
  const [emailVerified, setEmailVerified] = useState<boolean | null>(null);
  const [sessionPresent, setSessionPresent] = useState(!!getSessionToken());

  const base = getApiBase(ai?.apiBase);

  /**
   * Znovu načte stav účtu ze serveru (UCET-018/026). Volá se při
   * otevření hubu, při návratu z podstránky a po každém
   * přihlášení/registraci/odhlášení — role se tak nikdy nedrží
   * zastaralá z prvního načtení stránky.
   */
  const refreshAccountState = useCallback(async () => {
    if (!getSessionToken()) {
      setSessionPresent(false);
      setRole("user");
      setEmailVerified(null);
      return;
    }
    const me = await fetchMe(base);
    // fetchMe při neplatné session token smaže — pak už
    // přihlášení netvrdíme.
    setSessionPresent(!!getSessionToken());
    if (me) {
      setAccountEmail(me.email);
      setRole(me.role);
      setEmailVerified(me.emailVerified);
      setServerConsentState(me.serverConsent);
      setChatgptConnected(me.chatgptConnected);
      // SEC-022: uložit stav ověření pro bránu serverové cesty;
      // neznámý stav (null) = neověřeno (fail-closed).
      if (settings.ai?.accountEmailVerified !== (me.emailVerified === true)) {
        onSave({
          ...settings,
          ai: { ...settings.ai, accountEmailVerified: me.emailVerified === true },
        });
      }
    } else if (!getSessionToken()) {
      setRole("user");
      setEmailVerified(null);
    }
    const status = await fetchChatgptStatus(base);
    setChatgptConnected(status.connected);
    setChatgptEmail(status.email ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base]);

  useEffect(() => {
    void refreshAccountState();
  }, [refreshAccountState]);

  const withAccountBusy = async (fn: () => Promise<string>) => {
    if (accountBusy) return;
    setAccountBusy(true);
    setAccountMsg(null);
    try {
      const msg = await fn();
      setAccountMsg(msg);
    } catch (e) {
      setAccountMsg(e instanceof Error ? e.message : "Něco se nepovedlo.");
    } finally {
      setAccountBusy(false);
    }
  };

  /** Souhlas a stav ChatGPT se po úspěšném serverovém volání uloží i lokálně. */
  const persistServerState = (next: {
    serverConsent?: boolean;
    chatgptConnected?: boolean;
    accountEmailVerified?: boolean;
  }) => {
    onSave({
      ...settings,
      ai: {
        ...ai,
        serverConsent: next.serverConsent ?? serverConsent,
        chatgptConnected: next.chatgptConnected ?? chatgptConnected,
        // SEC-022: ověření e-mailu pro bránu serverové cesty AI.
        accountEmailVerified:
          next.accountEmailVerified ?? ai?.accountEmailVerified ?? false,
      },
    });
  };

  const form: AccountForm = {
    settings,
    base,
    serverConsent,
    setServerConsentState,
    accountEmail,
    setAccountEmail,
    accountPassword,
    setAccountPassword,
    accountBusy,
    accountMsg,
    chatgptConnected,
    setChatgptConnected,
    chatgptEmail,
    setChatgptEmail,
    withAccountBusy,
    persistServerState,
    onHelp,
    onTerms,
    refreshAccountState,
  };
  const backToHub = () => {
    setSubpage(null);
    void refreshAccountState();
  };

  if (subpage === "login") return <SettingsAccountLogin form={form} onBack={backToHub} />;
  if (subpage === "consent") return <SettingsAccountConsent form={form} onBack={backToHub} />;
  if (subpage === "chatgpt") return <SettingsAccountChatgpt form={form} onBack={backToHub} />;
  if (subpage === "admin" && role === "admin")
    return <SettingsAccountAdmin base={base} onBack={backToHub} />;

  const knownEmail = getKnownAccountEmail();
  return (
    <div className="card">
      <h2><IconPerson size={24} /> Rodič a účet</h2>
      <div className="check" role="status" style={{ marginBottom: 12 }}>
        {sessionPresent ? (
          <>
            <b>
              Přihlášeno{accountEmail ? ` jako ${accountEmail}` : ""}
              {role === "admin" ? " (administrátor)" : ""}
            </b>
            {emailVerified === false && (
              <> E-mail zatím není ověřený — ověřte ho odkazem z e-mailu na stránce Účet rodiče.</>
            )}
            {emailVerified === true && <> E-mail je ověřený ✓</>}
          </>
        ) : knownEmail ? (
          <>
            <b>Nejste přihlášeni.</b> Účet {knownEmail} je v tomto zařízení
            známý — přihlaste se na stránce Účet rodiče.
          </>
        ) : (
          <>
            <b>Nejste přihlášeni.</b> Aplikace funguje plně i bez účtu, jen
            lokálně. Účet si můžete založit, nebo se přihlásit, pokud už ho
            máte — na stránce Účet rodiče.
          </>
        )}
      </div>
      <p className="sub">
        Účet rodiče je volitelný — aplikace funguje plně i bez něj, jen
        lokálně. Synchronizace mezi zařízeními zatím neexistuje: profily,
        pokrok i nastavení zůstávají v tomto zařízení. Účet slouží
        k přihlášení a k serverové cestě AI dispečera.
      </p>

      <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setSubpage("login")}>
        <b>Účet rodiče</b>
        <br />
        <span className="sub">Založení a přihlášení, e-mail + heslo</span>
      </button>
      <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setSubpage("consent")}>
        <b>Souhlas se serverovým ukládáním</b>
        <br />
        <span className="sub">Souhlas zákonného zástupce a výmaz ze serveru</span>
      </button>
      <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setSubpage("chatgpt")}>
        <b>ChatGPT účet</b>
        <br />
        <span className="sub">Připojení zatím není dostupné — vysvětlení uvnitř</span>
      </button>

      {role === "admin" && sessionPresent && (
        <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setSubpage("admin")}>
          <b><IconShield size={18} /> Administrace</b>
          <br />
          <span className="sub">Podněty, tickety, statistiky a role účtů — jen pro administrátory</span>
        </button>
      )}

      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
