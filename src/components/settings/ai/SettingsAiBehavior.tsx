interface Props {
  onBack: () => void;
}

/**
 * Podstránka AI dispečera — Chování dispečera (1.18.6). Právě jedno
 * téma: jak se AI dispečer chová (volný hovor, co nikdy netvrdí,
 * co se do AI posílá a co ne). Jen popis — žádné přepínače, nic se
 * tu neukládá.
 */
export default function SettingsAiBehavior({ onBack }: Props) {
  return (
    <div className="card">
      <h2>Chování dispečera</h2>
      <p className="sub">
        Jak AI dispečer vede hovor a co s daty dítěte dělá — a co nikdy.
      </p>
      <p className="hint-text">
        <b>Volný hovor:</b> Volný hovor je v této verzi dočasně vypnutý pro všechny; scénáře a trénink dál fungují. Safety Core je posílené, ale odborná revize a živý retest stále čekají. Když bude znovu povolený a AI zapnutá a klíč vložený (nebo
        serverová cesta s účtem a souhlasem), dítě si může z domova
        pustit volný hovor s AI dispečerem — povídá si volně, bez
        scénáře a bez hodnocení hvězdičkami. AI může chybovat: její
        odpovědi nejsou odborným doporučením a nikdy netvrdí, že pomoc
        je na cestě. Jde pořád jen o trénink — nikomu se doopravdy
        nevolá.
      </p>
      <p className="hint-text">
        <b>Soukromí:</b> jméno, telefon a e-mail dítěte se do AI nikdy
        neposílají — ani přímo, ani přes server. Adresa z krizové karty se AI předat může, ale jen když je AI dispečer zapnutý — aby dispečer vedl trénink věrněji. Když AI vypnete, adresa se nikam
        neodesílá. Podrobnosti jsou v podmínkách užití (nápověda →
        Podmínky užití).
      </p>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na AI dispečera
      </button>
    </div>
  );
}
