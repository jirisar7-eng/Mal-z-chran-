import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";

/**
 * Kvíz na adresu 1.18.6 — regresní test na pád po kliknutí na
 * „Jdu na to!“ (audit živého webu 1.18.6 tvrdil, že stránka 3×
 * spadne do úplně prázdné bílé stránky bez možnosti návratu).
 *
 * V aktuálním kódu se pád NEPOTVRDIL: příčina byla opravena už
 * v 1.8.0 — všechny hooky (useMemo, useEffect) jsou NAD early
 * returny, takže se při přechodu mezi fázemi nemění počet hooků
 * a React nespadne (error #310). Audit běžel na zastaralé verzi
 * z cache prohlížeče (service worker), kde ta oprava ještě nebyla.
 * Tenhle test zamyká opravené chování: celý průběh kvízu
 * (úvod → 3 otázky → hodnocení → znovu) v jsdom, plus cestu
 * bez adresy a nácvik „Najdi a řekni“.
 *
 * Běží přes `npm test` (run-tests.mjs bundluje esbuildem a pouští
 * `node --test`). Skutečný build (dist/) navíc prochází
 * `scripts/jsdom-address-quiz.mjs`.
 *
 * POZOR (technika): jsdom se tu NEIMPORTUJE staticky — esbuild ho
 * neumí zbundlovat do ESM (dynamický require uvnitř jsdom).
 * Načítá se přes createRequire z package.json v kořeni projektu
 * (npm test běží z kořene, takže rozlišení najde node_modules
 * projektu). A nepoužívá se `act` z react-dom/test-utils — jeho
 * asynchronní implementace nechá v node:test viset nevyřešený
 * promise a runner pak nikdy neskončí; místo toho se po každém
 * kliku čeká, až React sám spláchne (sleep), a na konci testu
 * se root odmontuje a okno zavře (afterEach — i při selhání).
 */

const projectRequire = createRequire(join(process.cwd(), "package.json"));
const { JSDOM } = projectRequire("jsdom") as typeof import("jsdom");

const ADDRESS = {
  street: "Javorová",
  houseNumber: "12",
  city: "Pardubice",
} as const;

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

interface Rendered {
  container: HTMLElement;
  clickButton: (label: string) => Promise<void>;
  clickExactOption: (text: string) => Promise<void>;
  text: () => string;
  perfectCount: () => number;
  close: () => void;
}

const open: Rendered[] = [];
afterEach(() => {
  for (const r of open.splice(0)) r.close();
});

async function renderQuiz(settingsOverrides: Record<string, unknown>): Promise<Rendered> {
  const dom = new JSDOM(
    "<!doctype html><html><body><div id=\"root\"></div></body></html>",
    { url: "http://localhost/", pretendToBeVisual: true },
  );
  const { window } = dom;
  // defineProperty (configurable): React si při prvním renderu
  // některé globály (např. navigator) předefinuje jen s getterem —
  // prosté přiřazení by u druhého testu spadlo.
  const setGlobal = (key: string, value: unknown) => {
    Object.defineProperty(globalThis, key, { value, writable: true, configurable: true });
  };
  setGlobal("window", window);
  setGlobal("document", window.document);
  setGlobal("navigator", window.navigator);
  setGlobal("HTMLElement", window.HTMLElement);
  setGlobal("Element", window.Element);
  setGlobal("Node", window.Node);
  setGlobal("Event", window.Event);

  const { createRoot } = await import("react-dom/client");
  const React = await import("react");
  const { default: AddressQuiz } = await import("../src/components/AddressQuiz");
  const { DEFAULT_SETTINGS } = await import("../src/lib/storage");

  const settings = { ...DEFAULT_SETTINGS, ...settingsOverrides };
  let perfect = 0;
  const container = window.document.getElementById("root") as unknown as HTMLElement;
  const root = createRoot(container);
  root.render(
    React.createElement(AddressQuiz, {
      settings,
      onBack: () => {},
      onPerfect: () => {
        perfect += 1;
      },
    }),
  );
  await sleep(100);

  const text = () => container.textContent ?? "";
  const findButton = (label: string) => {
    const btns = [...container.querySelectorAll("button")];
    return btns.find((b) => (b.textContent ?? "").includes(label));
  };
  const rendered: Rendered = {
    container,
    text,
    perfectCount: () => perfect,
    clickButton: async (label: string) => {
      const btn = findButton(label);
      assert.ok(btn, `tlačítko „${label}“ nenalezeno; na stránce je: ${text().slice(0, 200)}`);
      (btn as HTMLButtonElement).click();
      await sleep(100);
    },
    clickExactOption: async (optionText: string) => {
      const btns = [...container.querySelectorAll("button.opt")];
      const btn = btns.find((b) => (b.textContent ?? "").trim() === optionText);
      assert.ok(btn, `možnost „${optionText}“ nenalezena; možnosti: ${btns.map((b) => b.textContent).join(", ")}`);
      (btn as HTMLButtonElement).click();
      await sleep(100);
    },
    close: () => {
      root.unmount();
      dom.window.close();
    },
  };
  open.push(rendered);
  return rendered;
}

/** Po zodpovězení otázky čeká 1 200 ms zpoždění kvízu + rezerva a spláchnutí. */
async function waitForNext() {
  await sleep(1600);
}

test("1.18.6 kvíz: po „Jdu na to!“ se ukáže první otázka, ne bílá stránka", async () => {
  const r = await renderQuiz(ADDRESS);
  assert.ok(r.text().includes("Přečti si adresu pozorně"), "úvod kvízu se nevykreslil");
  await r.clickButton("Jdu na to!");
  assert.ok(r.text().trim().length > 0, "stránka je po startu kvízu prázdná!");
  assert.ok(
    r.text().includes("Jak se jmenuje tvoje ulice?"),
    `první otázka chybí; na stránce je: ${r.text().slice(0, 200)}`,
  );
});

test("1.18.6 kvíz: celý průběh — 3 správné odpovědi až do hodnocení, odznak jen jednou", async () => {
  const r = await renderQuiz(ADDRESS);
  await r.clickButton("Jdu na to!");
  await r.clickExactOption("Javorová");
  assert.ok(r.text().includes("Správně!"), "po správné odpovědi chybí pochvala");
  await waitForNext();
  assert.ok(r.text().includes("Jaké je číslo tvého domu?"), "druhá otázka se neukázala");
  await r.clickExactOption("12");
  await waitForNext();
  assert.ok(r.text().includes("Ve kterém městě bydlíš?"), "třetí otázka se neukázala");
  await r.clickExactOption("Pardubice");
  await waitForNext();
  assert.ok(r.text().trim().length > 0, "stránka je po poslední otázce prázdná!");
  assert.ok(r.text().includes("Umíš to celou!"), `hodnocení chybí; na stránce je: ${r.text().slice(0, 200)}`);
  assert.ok(r.text().includes("Správně: 3 ze 3"), "skóre 3 ze 3 chybí");
  assert.equal(r.perfectCount(), 1, "odznak „Zná svou adresu“ se měl udělit právě jednou");
});

test("1.18.6 kvíz: špatná odpověď ukáže správnou a kvíz pokračuje dál", async () => {
  const r = await renderQuiz(ADDRESS);
  await r.clickButton("Jdu na to!");
  await r.clickExactOption("Slunečná");
  assert.ok(r.text().includes("Správně je: Javorová"), "po špatné odpovědi chybí správná adresa");
  await waitForNext();
  assert.ok(r.text().includes("Jaké je číslo tvého domu?"), "po špatné odpovědi kvíz nepokračuje");
  assert.equal(r.perfectCount(), 0, "po chybě se odznak nesmí udělit");
});

test("1.18.6 kvíz: „Zkusit znovu“ vrátí na úvod a kvíz jde projít znovu", async () => {
  const r = await renderQuiz(ADDRESS);
  await r.clickButton("Jdu na to!");
  await r.clickExactOption("Javorová");
  await waitForNext();
  await r.clickExactOption("12");
  await waitForNext();
  await r.clickExactOption("Pardubice");
  await waitForNext();
  assert.ok(r.text().includes("Umíš to celou!"), "hodnocení se neukázalo");
  await r.clickButton("Zkusit znovu");
  assert.ok(r.text().includes("Přečti si adresu pozorně"), "po „Zkusit znovu“ chybí úvod");
  await r.clickButton("Jdu na to!");
  assert.ok(r.text().includes("Jak se jmenuje tvoje ulice?"), "druhý průchod kvízem nezačal");
});

test("1.18.6 kvíz: bez vyplněné adresy ukáže návod, ne bílou stránku", async () => {
  const r = await renderQuiz({ street: "", houseNumber: "", city: "" });
  assert.ok(r.text().trim().length > 0, "stránka je bez adresy prázdná!");
  assert.ok(r.text().includes("Nejdřív vyplň adresu"), "bez adresy chybí návod do nastavení");
});

test("1.18.6 kvíz: nácvik „Najdi a řekni“ a zpět na úvod bez pádu", async () => {
  const r = await renderQuiz(ADDRESS);
  await r.clickButton("Procvičit, co řeknu dispečerovi");
  assert.ok(r.text().includes("Najdi a řekni"), "nácvik se neotevřel");
  assert.ok(r.text().trim().length > 0, "stránka nácviku je prázdná!");
  await r.clickButton("Ukaž, co říct");
  assert.ok(r.text().includes("Polož ucho k ústům"), "odpověď nácviku se neukázala");
  await r.clickButton("← Zpět");
  assert.ok(r.text().includes("Přečti si adresu pozorně"), "návrat z nácviku na úvod nefunguje");
  await r.clickButton("Jdu na to!");
  assert.ok(r.text().includes("Jak se jmenuje tvoje ulice?"), "po návratu z nácviku kvíz nezačal");
});
