/**
 * Nápověda — Soukromí (1.15.5, dřív část jedné dlouhé nápovědy).
 * Co zůstává v zařízení a čtyři výjimky, o kterých mají rodiče vědět.
 */
export default function HelpPrivacy() {
  return (
    <div className="card help">
      <h2>Soukromí</h2>
      <p className="sub">Co zůstává v zařízení a co se odesílá.</p>

      <p>
        Pokrok, nastavení, profily a krizová karta zůstávají jen v tomto
        prohlížeči na tomto zařízení. Nejsou tu reklamy. Synchronizace
        mezi zařízeními je vypnutá, dokud ji rodič sám nezapne
        v nastavení Rodič a účet.
      </p>
      <p>Jsou výjimky, o kterých máte vědět:</p>
      <ul>
        <li>
          <b>Anonymní statistiky:</b> souhrnné počty (návštěvy, zahájené
          a dokončené tréninky, stažení APK a anonymní zdroj návštěvy —
          jen doména odkazu a UTM parametry) se počítají u všech bez
          souhlasu, bez cookies a bez ukládání IP adresy — žádná jména,
          adresy ani údaje o dětech; události se na serveru uchovávají
          nejvýš 2 roky. Jen se souhlasem rodiče v cookies liště nebo
          v nastavení Soukromí a data se navíc z IP adresy spočítá
          jednosměrný otisk pro denní počet unikátních připojení; IP
          se neukládá a otisk se do 48 hodin smaže. Odmítnutí zastaví
          jen otisk, anonymní součty běží dál.
        </li>
        <li>
          <b>Podněty:</b> když nám rodič napíše podnět a souhlasí se
          zveřejněním, odešle se jeho text a případný kontakt — jen proto,
          abychom mohli odpovědět. Veřejně se ukáže jen text, až po
          schválení. Schválený podnět se na serveru uchovává nejvýš 1 rok,
          zamítnutý se maže do 30 dnů a kontakt se po vyřízení smaže.
        </li>
        <li>
          <b>AI dispečer:</b> když ho rodič zapne, posílá se zredigovaná
          historie hovoru zvolenému poskytovateli AI (podle nastavení —
          např. Groq, Cloudflare, Gemini nebo jiný) — bez jména, telefonu
          a e-mailu. Adresa z krizové karty se poskytovateli předat může,
          ale jen když je AI zapnuté, aby dispečer vedl trénink věrněji.
          Když AI vypnete, adresa se nikam neodesílá.
        </li>
        <li>
          <b>Synchronizace (jen se souhlasem):</b> když ji přihlášený
          rodič zapne, profily včetně krizové karty a adresy, pokrok,
          odznaky, vlastní situace a nastavení se uloží na server pod
          účet rodiče a sladí se mezi zařízeními. AI klíče, rodičovský
          PIN ani aktivní profil se nikdy nesynchronizují. Odvolání
          souhlasu synchronizovaná data ze serveru okamžitě vymaže;
          export dat jde stáhnout v nastavení účtu.
        </li>
        <li>
          <b>Hlasový vstup:</b> používá Web Speech API prohlížeče, které
          může posílat audio externímu poskytovateli podle prohlížeče.
        </li>
      </ul>
      <p>
        Klíč poskytovatele AI je uložený jen v tomto zařízení, ale není před jeho
        uživatelem tajný — kdokoli, kdo má telefon v ruce, ho může
        v nastavení přečíst.
      </p>
      <h3>Rodičovský PIN</h3>
      <p>
        PIN na sekci „Více" se ukládá jen v tomto zařízení jako hash se
        solí — nikdy jako čitelný text a nikam se neposílá. Zapomenutý PIN
        jde resetovat jen přes přihlášení k rodičovskému účtu (identitu
        ověří server). Bez účtu reset nejde — jediná cesta je vymazání
        dat aplikace, které smaže i všechna lokální data.
      </p>

    </div>
  );
}
