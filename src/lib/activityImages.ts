/** Obrázky aktivit 1.20.1. Vlastní generované obrázky se Samem (WebP) jsou offline v aplikaci.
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
  "pv-pozdrav": { keyword: "hello", alt: { cs: "Sam a Telefon a mávající ruka na pozdrav", sk: "Sam a Telefón a mávajúca ruka na pozdrav" } },
  "pv-co-se-stalo": { keyword: "accident", alt: { cs: "Sam a Klidná scéna s výstražným trojúhelníkem", sk: "Sam a Pokojná scéna s výstražným trojuholníkom" } },
  "pv-kde-adresa": { keyword: "house", alt: { cs: "Sam a Dům s mapovou značkou", sk: "Sam a Dom s mapovou značkou" } },
  "pv-kde-bez-adresy": { keyword: "place", alt: { cs: "Sam a Mapová značka u stromu a cesty", sk: "Sam a Mapová značka pri strome a ceste" } },
  "pv-strach": { keyword: "scared", alt: { cs: "Sam a Klidný kout s dekou a srdcem", sk: "Sam a Pokojný kút s dekou a srdcom" } },
  "pv-zaver": { keyword: "calm", alt: { cs: "Sam a klidné slunce na závěr", sk: "Sam a pokojné slnko na záver" } },
  "bd-kour": { keyword: "smoke", alt: { cs: "Sam a Kouř nad hrncem v kuchyni", sk: "Sam a Dym nad hrncom v kuchyni" } },
  "bd-lahev": { keyword: "cleaning product", alt: { cs: "Sam a Uzavřená láhev čisticího prostředku na polici", sk: "Sam a Uzavretá fľaša čistiaceho prostriedku na polici" } },
  "bd-svicka": { keyword: "candle", alt: { cs: "Sam a Svíčka v bezpečné vzdálenosti od záclony", sk: "Sam a Sviečka v bezpečnej vzdialenosti od záclony" } },
  "bd-misto-setkani": { keyword: "meeting point", alt: { cs: "Sam a Strom jako domluvené místo setkání", sk: "Sam a Strom ako dohodnuté miesto stretnutia" } },
  "bd-navstevnik": { keyword: "door", alt: { cs: "Sam a Zavřené dveře domu", sk: "Sam a Zavreté dvere domu" } },
  "bd-zapach-plynu": { keyword: "gas stove", alt: { cs: "Sam a Sporák a otevřené okno", sk: "Sam a Sporák a otvorené okno" } },
  "eh-pocit-strach": { keyword: "fear", alt: { cs: "Sam a Tvář vyjadřující strach", sk: "Sam a Tvár vyjadrujúca strach" } },
  "eh-zklidneni": { keyword: "breathe", alt: { cs: "Sam a Klidné dýchání a list ve větru", sk: "Sam a Pokojné dýchanie a list vo vetre" } },
  "eh-tajemstvi": { keyword: "secret", alt: { cs: "Sam a Uzavřená obálka jako tajemství", sk: "Sam a Uzavretá obálka ako tajomstvo" } },
  "eh-prekvapeni": { keyword: "surprise", alt: { cs: "Sam a Dárek jako příjemné překvapení", sk: "Sam a Darček ako príjemné prekvapenie" } },
  "eh-bezpecna-osoba": { keyword: "help", alt: { cs: "Sam a Dospělá osoba podává pomocnou ruku", sk: "Sam a Dospelá osoba podáva pomocnú ruku" } },
  "eh-hranice": { keyword: "stop", alt: { cs: "Sam a Zvednutá ruka znamenající stop", sk: "Sam a Zdvihnutá ruka znamenajúca stop" } },
  "pt-spocitej-tecky": { keyword: "count", alt: { cs: "Sam a Barevné tečky k počítání", sk: "Sam a Farebné bodky na počítanie" } },
  "pt-vic-nebo-min": { keyword: "more", alt: { cs: "Sam a Dvě skupiny teček k porovnání", sk: "Sam a Dve skupiny bodiek na porovnanie" } },
  "pt-kruh": { keyword: "circle", alt: { cs: "Sam a Velký kruh", sk: "Sam a Veľký kruh" } },
  "pt-ctverec-strany": { keyword: "square", alt: { cs: "Sam a Velký čtverec", sk: "Sam a Veľký štvorec" } },
  "pt-vzor": { keyword: "pattern", alt: { cs: "Sam a Opakující se vzor kruhů a čtverců", sk: "Sam a Opakujúci sa vzor kruhov a štvorcov" } },
  "pt-rada-cisel": { keyword: "sequence", alt: { cs: "Sam a Řada barevných kamenů podle velikosti", sk: "Sam a Rad farebných kameňov podľa veľkosti" } },
  "ro-snih": { keyword: "snow", alt: { cs: "Sam a Sněhové vločky a zasněžený strom", sk: "Sam a Snehové vločky a zasnežený strom" } },
  "ro-kvety": { keyword: "spring flowers", alt: { cs: "Sam a Jarní květiny", sk: "Sam a Jarné kvety" } },
  "ro-listi": { keyword: "autumn leaves", alt: { cs: "Sam a Podzimní barevné listí", sk: "Sam a Jesenné farebné lístie" } },
  "ro-dest": { keyword: "rain", alt: { cs: "Sam a Déšť a deštník", sk: "Sam a Dážď a dáždnik" } },
  "ro-mraz": { keyword: "frost", alt: { cs: "Sam a Mráz a ledové krystaly", sk: "Sam a Mráz a ľadové kryštály" } },
  "ro-leto": { keyword: "summer", alt: { cs: "Sam a Letní slunce a strom", sk: "Sam a Letné slnko a strom" } },
  "cd-rano": { keyword: "morning", alt: { cs: "Sam a Východ slunce a snídaně", sk: "Sam a Východ slnka a raňajky" } },
  "cd-poledne": { keyword: "noon", alt: { cs: "Sam a Slunce vysoko nad domem v poledne", sk: "Sam a Slnko vysoko nad domom napoludnie" } },
  "cd-hodiny-tri": { keyword: "clock", alt: { cs: "Sam a Hodiny bez čísel ukazující čas", sk: "Sam a Hodiny bez čísel ukazujúce čas" } },
  "cd-den-po-pondeli": { keyword: "calendar", alt: { cs: "Sam a Kalendář bez textu a slunce", sk: "Sam a Kalendár bez textu a slnko" } },
  "cd-poradi-rana": { keyword: "morning routine", alt: { cs: "Sam a Postel, snídaně a batoh v ranním pořadí", sk: "Sam a Posteľ, raňajky a batoh v rannom poradí" } },
  "cd-vecer": { keyword: "evening", alt: { cs: "Sam a Západ slunce a klidný večer", sk: "Sam a Západ slnka a pokojný večer" } }
};

export function activityImageMeta(id: string) { return ACTIVITY_IMAGES[id]; }
export function generatedActivityImageUrl(id: string) {
  return assetUrl(`learning-images/${id}.webp`);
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
