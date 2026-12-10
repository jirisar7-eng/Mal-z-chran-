/**
 * Stránka Podpora (1.11.0) — jak rodiče můžou podpořit další vývoj
 * Malého záchranáře a dalších aplikací pro děti. Klidný tón, žádný
 * nátlak, podpora je dobrovolná a žádná částka není „správná".
 *
 * Účet pro podporu je zveřejněný záměrně — rodiče na něj posílají
 * dobrovolné příspěvky bankovním převodem. Měna je česká koruna (CZK).
 */

/** Údaje k platbě bankovním převodem (určeno ke zveřejnění). */
export const SUPPORT_ACCOUNT = {
  recipient: "Jiří Šár",
  iban: "LT20 3250 0279 5466 6874",
  bic: "REVOLT21",
  bank: "Revolut Bank UAB, Konstitucijos ave. 21B, 08130 Vilnius, Lithuania",
  currency: "CZK",
};

interface Props {
  onBack: () => void;
}

export default function SupportScreen({ onBack }: Props) {
  return (
    <div className="card help">
      <h2>❤️ Podpora</h2>
      <p className="sub">
        Malý záchranář je zdarma, bez reklam a bez sběru osobních údajů. Když
        vám pomáhá, můžete podpořit jeho další vývoj — nebo vznik
        dalších aplikací pro děti.
      </p>

      <h3>Proč podpořit</h3>
      <p>
        Vaše podpora jde na další vývoj Záchranáře — nové situace k
        nácviku, nové hlasy a jazyky — a na další aplikace pro děti,
        třeba nácvik volání pro další věkové skupiny nebo další
        pomůcky pro děti s PAS a ADHD.
      </p>
      <p>
        Podpora je dobrovolná. Aplikace zůstane zdarma pro všechny,
        ať už podpoříte, nebo ne. Žádná částka není „správná" —
        pomůže každá.
      </p>

      <h3>Podpora bankovním převodem</h3>
      <p>
        Příjemce: <b>{SUPPORT_ACCOUNT.recipient}</b>
        <br />
        IBAN: <b>{SUPPORT_ACCOUNT.iban}</b>
        <br />
        BIC / SWIFT: <b>{SUPPORT_ACCOUNT.bic}</b>
        <br />
        Banka: {SUPPORT_ACCOUNT.bank}
        <br />
        Měna: česká koruna ({SUPPORT_ACCOUNT.currency})
      </p>
      <p>
        Stačí poslat libovolnou částku. Do zprávy pro příjemce
        můžete napsat „Malý záchranář" — nepovinné, jen aby bylo
        poznat, že podpora jde na Záchranáře.
      </p>

      <h3>Jiná podpora než peníze</h3>
      <ul>
        <li>
          <b>Zpětná vazba</b> — napište, co vašemu dítěti pomohlo
          a co mu v aplikaci chybí. Pomůže to víc než peníze.
        </li>
        <li>
          <b>Sdílení</b> — řekněte o aplikaci dalším rodičům, třeba
          ve skupině, kde jste se o ní dozvěděli.
        </li>
        <li>
          <b>Nápad na další aplikaci</b> — co by vašemu dítěti
          pomohlo nacvičit nebo se naučit? Napište nám.
        </li>
      </ul>

      <button className="btn ghost" onClick={onBack}>
        ← Zpět na domov
      </button>
    </div>
  );
}
