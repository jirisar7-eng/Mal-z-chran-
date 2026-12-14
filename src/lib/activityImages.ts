/** Obrázky aktivit 1.20.1. Vlastní generované SVG jsou offline v aplikaci.
 * ARASAAC se načítá jen po vědomé volbě v nastavení přes oficiální API;
 * neposílá se jméno, profil, odpověď ani jiný údaj dítěte, jen pevné
 * obecné anglické klíčové slovo aktivity. Piktogramy ARASAAC:
 * autor Sergio Palao, původ ARASAAC, vlastník Gobierno de Aragón,
 * licence CC BY-NC-SA (nekomerční použití, atribuce, ShareAlike).
 */
import { assetUrl } from "./assetUrl";
import type { AppLanguage } from "../types";

export type ActivityImageSource = "generated" | "arasaac" | "none";
export const DEFAULT_ACTIVITY_IMAGE_SOURCE: ActivityImageSource = "generated";
export const ARASAAC_ATTRIBUTION =
  "Pictograms author: Sergio Palao. Origin: ARASAAC (https://arasaac.org). License: CC BY-NC-SA. Owner: Government of Aragon (Spain).";

interface ActivityImageMeta { keyword: string; alt: { cs: string; sk: string } }
export const ACTIVITY_IMAGES: Record<string, ActivityImageMeta> = {
  "pv-pozdrav": { keyword: "hello", alt: { cs: "Telefon a mávající ruka na pozdrav", sk: "Telefón a mávajúca ruka na pozdrav" } },
  "pv-co-se-stalo": { keyword: "accident", alt: { cs: "Klidná scéna s výstražným trojúhelníkem", sk: "Pokojná scéna s výstražným trojuholníkom" } },
  "pv-kde-adresa": { keyword: "house", alt: { cs: "Dům s mapovou značkou", sk: "Dom s mapovou značkou" } },
  "pv-kde-bez-adresy": { keyword: "place", alt: { cs: "Mapová značka u stromu a cesty", sk: "Mapová značka pri strome a ceste" } },
  "pv-strach": { keyword: "scared", alt: { cs: "Klidný kout s dekou a srdcem", sk: "Pokojný kút s dekou a srdcom" } },
  "pv-zaver": { keyword: "calm", alt: { cs: "Sam a klidné slunce na závěr", sk: "Sam a pokojné slnko na záver" } },
  "bd-kour": { keyword: "smoke", alt: { cs: "Kouř nad hrncem v kuchyni", sk: "Dym nad hrncom v kuchyni" } },
  "bd-lahev": { keyword: "cleaning product", alt: { cs: "Uzavřená láhev čisticího prostředku na polici", sk: "Uzavretá fľaša čistiaceho prostriedku na polici" } },
  "bd-svicka": { keyword: "candle", alt: { cs: "Svíčka v bezpečné vzdálenosti od záclony", sk: "Sviečka v bezpečnej vzdialenosti od záclony" } },
  "bd-misto-setkani": { keyword: "meeting point", alt: { cs: "Strom jako domluvené místo setkání", sk: "Strom ako dohodnuté miesto stretnutia" } },
  "bd-navstevnik": { keyword: "door", alt: { cs: "Zavřené dveře domu", sk: "Zavreté dvere domu" } },
  "bd-zapach-plynu": { keyword: "gas stove", alt: { cs: "Sporák a otevřené okno", sk: "Sporák a otvorené okno" } },
  "eh-pocit-strach": { keyword: "fear", alt: { cs: "Tvář vyjadřující strach", sk: "Tvár vyjadrujúca strach" } },
  "eh-zklidneni": { keyword: "breathe", alt: { cs: "Klidné dýchání a list ve větru", sk: "Pokojné dýchanie a list vo vetre" } },
  "eh-tajemstvi": { keyword: "secret", alt: { cs: "Uzavřená obálka jako tajemství", sk: "Uzavretá obálka ako tajomstvo" } },
  "eh-prekvapeni": { keyword: "surprise", alt: { cs: "Dárek jako příjemné překvapení", sk: "Darček ako príjemné prekvapenie" } },
  "eh-bezpecna-osoba": { keyword: "help", alt: { cs: "Dospělá osoba podává pomocnou ruku", sk: "Dospelá osoba podáva pomocnú ruku" } },
  "eh-hranice": { keyword: "stop", alt: { cs: "Zvednutá ruka znamenající stop", sk: "Zdvihnutá ruka znamenajúca stop" } },
  "pt-spocitej-tecky": { keyword: "count", alt: { cs: "Barevné tečky k počítání", sk: "Farebné bodky na počítanie" } },
  "pt-vic-nebo-min": { keyword: "more", alt: { cs: "Dvě skupiny teček k porovnání", sk: "Dve skupiny bodiek na porovnanie" } },
  "pt-kruh": { keyword: "circle", alt: { cs: "Velký kruh", sk: "Veľký kruh" } },
  "pt-ctverec-strany": { keyword: "square", alt: { cs: "Velký čtverec", sk: "Veľký štvorec" } },
  "pt-vzor": { keyword: "pattern", alt: { cs: "Opakující se vzor kruhů a čtverců", sk: "Opakujúci sa vzor kruhov a štvorcov" } },
  "pt-rada-cisel": { keyword: "sequence", alt: { cs: "Řada barevných kamenů podle velikosti", sk: "Rad farebných kameňov podľa veľkosti" } },
  "ro-snih": { keyword: "snow", alt: { cs: "Sněhové vločky a zasněžený strom", sk: "Snehové vločky a zasnežený strom" } },
  "ro-kvety": { keyword: "spring flowers", alt: { cs: "Jarní květiny", sk: "Jarné kvety" } },
  "ro-listi": { keyword: "autumn leaves", alt: { cs: "Podzimní barevné listí", sk: "Jesenné farebné lístie" } },
  "ro-dest": { keyword: "rain", alt: { cs: "Déšť a deštník", sk: "Dážď a dáždnik" } },
  "ro-mraz": { keyword: "frost", alt: { cs: "Mráz a ledové krystaly", sk: "Mráz a ľadové kryštály" } },
  "ro-leto": { keyword: "summer", alt: { cs: "Letní slunce a strom", sk: "Letné slnko a strom" } },
  "cd-rano": { keyword: "morning", alt: { cs: "Východ slunce a snídaně", sk: "Východ slnka a raňajky" } },
  "cd-poledne": { keyword: "noon", alt: { cs: "Slunce vysoko nad domem v poledne", sk: "Slnko vysoko nad domom napoludnie" } },
  "cd-hodiny-tri": { keyword: "clock", alt: { cs: "Hodiny bez čísel ukazující čas", sk: "Hodiny bez čísel ukazujúce čas" } },
  "cd-den-po-pondeli": { keyword: "calendar", alt: { cs: "Kalendář bez textu a slunce", sk: "Kalendár bez textu a slnko" } },
  "cd-poradi-rana": { keyword: "morning routine", alt: { cs: "Postel, snídaně a batoh v ranním pořadí", sk: "Posteľ, raňajky a batoh v rannom poradí" } },
  "cd-vecer": { keyword: "evening", alt: { cs: "Západ slunce a klidný večer", sk: "Západ slnka a pokojný večer" } }
};

export function activityImageMeta(id: string) { return ACTIVITY_IMAGES[id]; }
export function generatedActivityImageUrl(id: string) {
  return assetUrl(`learning-images/${id}.svg`);
}
export function activityImageAlt(id: string, language: AppLanguage) {
  return ACTIVITY_IMAGES[id]?.alt[language] ?? "";
}

const ID_CACHE_KEY = "mz_arasaac_pictogram_ids_v1";
const IMAGE_CACHE = "mz-arasaac-pictograms-v1";

function cachedId(keyword: string): number | null {
  try {
    const all = JSON.parse(localStorage.getItem(ID_CACHE_KEY) ?? "{}") as Record<string, unknown>;
    return typeof all[keyword] === "number" ? all[keyword] : null;
  } catch { return null; }
}
function rememberId(keyword: string, id: number) {
  try {
    const all = JSON.parse(localStorage.getItem(ID_CACHE_KEY) ?? "{}") as Record<string, number>;
    all[keyword] = id;
    localStorage.setItem(ID_CACHE_KEY, JSON.stringify(all));
  } catch { /* cache je jen pomocná */ }
}

/**
 * Oficiální ARASAAC API. Nejprve Cache Storage (offline po prvním
 * načtení), potom API. Při chybě vrací null a UI použije vlastní
 * offline obrázek. Žádné cookies, žádné ID zařízení/profilu.
 */
export async function loadArasaacPictogram(activityId: string): Promise<string | null> {
  const meta = ACTIVITY_IMAGES[activityId];
  if (!meta || typeof fetch !== "function") return null;
  let pictogramId = cachedId(meta.keyword);
  const imageUrlFor = (id: number) => `https://static.arasaac.org/pictograms/${id}/${id}_300.png`;
  const fromCache = async (id: number) => {
    try {
      if (!("caches" in window)) return null;
      const cache = await caches.open(IMAGE_CACHE);
      const hit = await cache.match(imageUrlFor(id));
      if (!hit) return null;
      return URL.createObjectURL(await hit.blob());
    } catch { return null; }
  };
  if (pictogramId) {
    const cached = await fromCache(pictogramId);
    if (cached) return cached;
  }
  try {
    if (!pictogramId) {
      const response = await fetch(
        `https://api.arasaac.org/v1/pictograms/en/bestsearch/${encodeURIComponent(meta.keyword)}`,
        { credentials: "omit", referrerPolicy: "no-referrer" },
      );
      if (!response.ok) return null;
      const data = (await response.json()) as Array<{ _id?: number; id?: number }>;
      pictogramId = data?.[0]?._id ?? data?.[0]?.id ?? null;
      if (!pictogramId) return null;
      rememberId(meta.keyword, pictogramId);
    }
    const imageUrl = imageUrlFor(pictogramId);
    try {
      const imageResponse = await fetch(imageUrl, { credentials: "omit", referrerPolicy: "no-referrer" });
      if (!imageResponse.ok) return null;
      const blob = await imageResponse.blob();
      try {
        if ("caches" in window) {
          const cache = await caches.open(IMAGE_CACHE);
          await cache.put(imageUrl, new Response(blob, { headers: { "Content-Type": blob.type || "image/png" } }));
        }
      } catch { /* offline cache nemusí být dostupná */ }
      return URL.createObjectURL(blob);
    } catch {
      // Když CORS/fetch obrázek nepustí, zkusí ho prohlížeč jako <img>.
      return imageUrl;
    }
  } catch { return null; }
}
