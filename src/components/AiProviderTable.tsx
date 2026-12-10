/**
 * Tabulka poskytovatelů a modelů AI (1.17.0) — jedno zobrazení
 * stejných dat pro nastavení AI, nápovědu i podmínky užití.
 *
 * Data berou z aiProviderCatalog.ts (jediný zdroj pravdy) — když
 * se změní katalog, změní se tabulka všude najednou. Texty jsou
 * psané pro rodiče, ne technickým žargonem.
 */
import {
  AI_PROVIDER_CATALOG,
  NO_FREE_TIER_NOTE,
  productionShort,
  trainingShort,
} from "../lib/aiProviderCatalog";

/**
 * Kompaktní přehled pro rodiče: který poskytovatel trénuje
 * na datech, jestli je vhodný pro běžné používání a jaké má
 * limity zdarma. Výchozí zdarma (Groq, Cloudflare) jsou označené.
 */
export default function AiProviderTable() {
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="provider-table">
        <thead>
          <tr>
            <th>Poskytovatel</th>
            <th>Model (výchozí)</th>
            <th>Trénuje na datech?</th>
            <th>Použití</th>
            <th>Limity zdarma</th>
          </tr>
        </thead>
        <tbody>
          {AI_PROVIDER_CATALOG.map((p) => (
            <tr key={p.id}>
              <td>
                <b>{p.label}</b>
                {p.defaultFree ? (
                  <>
                    <br />
                    <span className="hint-text">✓ výchozí zdarma</span>
                  </>
                ) : null}
              </td>
              <td>
                {p.defaultModel ? <code>{p.defaultModel}</code> : "—"}
                {p.models.length > 1 ? (
                  <>
                    <br />
                    <span className="hint-text">
                      další: {p.models.slice(1).join(", ")}
                    </span>
                  </>
                ) : null}
                {p.id === "custom" ? (
                  <span className="hint-text">zadává rodič</span>
                ) : null}
              </td>
              <td>
                <b>{trainingShort(p.training)}</b>
                {p.training === "no" ? " 🙂" : p.training === "yes" ? " ⚠️" : " ❓"}
              </td>
              <td>{productionShort(p.production)}</td>
              <td>{p.limits}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="hint-text">
        Některé modely můžou číst data z hovoru — jejich užití je na
        zvážení rodiče. Výchozí Groq a Cloudflare netrénují na vašich
        datech. „Neověřeno" znamená, že výrobce to nepotvrdil ani
        nevyvrátil — berte to, jako by trénovat mohl. {NO_FREE_TIER_NOTE}
      </p>
    </div>
  );
}
