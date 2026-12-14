/**
 * Tematické ikony scénářů (1.19.1) — vlastní duotónové SVG místo emoji.
 * Jednotný styl celé sady: mřížka 24, zaoblené tahy 1,8, jemná výplň
 * currentColor, tematická barva z tokenů motivu (--icon-*),
 * čitelná ve všech provedeních včetně OLED. Ikona je vždy doplněk
 * k textu (aria-hidden), nikdy jediný nosič informace.
 */
const SOFT = { fill: "currentColor", fillOpacity: 0.24 } as const;

export const SCENARIO_ICON_TONES: Record<string, string> = {
  pozar: "var(--icon-fire)",
  popalenina: "var(--icon-fire)",
  plyn: "var(--icon-warning)",
  bezvedomi: "var(--icon-people)",
  krvaceni: "var(--icon-danger)",
  porezani: "var(--icon-health)",
  zlomenina: "var(--icon-health)",
  uraz: "var(--icon-health)",
  zachvat: "var(--icon-warning)",
  otrava: "var(--icon-danger)",
  "topi-se": "var(--icon-water)",
  nehoda: "var(--icon-danger)",
  "cizinec-odvoz": "var(--icon-people)",
  cizinec: "var(--icon-people)",
  "rodic-nedoma": "var(--icon-home)",
  "dite-samo-doma": "var(--icon-home)",
  sikana: "var(--icon-safety)",
  vloupani: "var(--icon-warning)",
  ztraceny: "var(--icon-tech)",
  bourka: "var(--icon-nature)",
  kousnuti: "var(--icon-nature)",
  "dusi-se": "var(--icon-water)",
  alergie: "var(--icon-nature)",
};

const PATHS: Record<string, React.ReactNode> = {
  // plamen
  pozar: (<><path {...SOFT} d="M4 11l8-7 8 7v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20z"/><path d="M12 10c.8 1.8-2.3 3.2-2.3 5.4a2.8 2.8 0 0 0 5.6 0c0-1-.5-1.7-1-2.4-.2.6-.6 1-1.1 1.3.2-1.4-.4-3-1.2-4.3z"/></>),
  popalenina: (<><path {...SOFT} d="M12 2.8c1.3 2.9-3.7 5.2-3.7 8.9a4.5 4.5 0 0 0 9 0c0-1.6-.8-2.8-1.7-3.9-.3 1-.9 1.7-1.8 2.1.4-2.3-.6-4.9-1.8-7.1z"/><path d="M4 21.5h16M7 18.5h10"/></>),
  // obláček plynu
  plyn: (<><path {...SOFT} d="M4 11l8-7 8 7v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20z"/><path d="M8.5 16c1-1 2-1 3 0s2 1 3 0M9.5 13c.8-.8 1.7-.8 2.5 0s1.7.8 2.5 0"/></>),
  // měsíc + hvězda (nereaguje / spí)
  bezvedomi: (<><path {...SOFT} d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/><path d="M17.5 4l.6 1.7L19.8 6.3l-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6z"/></>),
  // kapka
  krvaceni: (<><path {...SOFT} d="M12 3c2.8 3.6 5.5 7 5.5 10.3a5.5 5.5 0 0 1-11 0C6.5 10 9.2 6.6 12 3z"/><path d="M9.5 14a2.6 2.6 0 0 0 2.5 2.7"/></>),
  // náplast
  porezani: (<><rect {...SOFT} x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-30 12 12)"/><circle cx="10" cy="13.2" r=".9" fill="currentColor" stroke="none"/><circle cx="14" cy="10.8" r=".9" fill="currentColor" stroke="none"/></>),
  // kost
  zlomenina: (<><path {...SOFT} d="M17.5 4.5a2.8 2.8 0 0 1 2 4.8l-8.2 8.2a2.8 2.8 0 1 1-4.8-2 2.8 2.8 0 1 1-2-4.8l8.2-8.2a2.8 2.8 0 0 1 4.8 2z"/><path d="M10 10l2 2M12.5 8.5l2 2"/></>),
  // hlava s obvazem
  uraz: (<><circle {...SOFT} cx="12" cy="12" r="8"/><path d="M5.5 9.5c4.5 1.8 8.5 1.8 13 0M9 15.5c1 1 5 1 6 0"/></>),
  // blesk v kruhu
  zachvat: (<><circle {...SOFT} cx="12" cy="12" r="9"/><path d="M13 5l-4.5 7H12l-1 7 4.5-7H12z"/></>),
  // láhev
  otrava: (<><path {...SOFT} d="M10 3h4v4l2.5 3v8a2.5 2.5 0 0 1-2.5 2.5h-4A2.5 2.5 0 0 1 7.5 18v-8L10 7z"/><path d="M7.5 14h9M10.5 17.5l3 2M13.5 17.5l-3 2"/></>),
  // vlny + kruh
  "topi-se": (<><circle {...SOFT} cx="12" cy="9" r="4.5"/><circle cx="12" cy="9" r="1.6"/><path d="M2.5 18c2.2-1.8 4.3-1.8 6.5 0s4.3 1.8 6.5 0 4.3-1.8 6 0M2.5 21.5c2.2-1.8 4.3-1.8 6.5 0s4.3 1.8 6.5 0 4.3-1.8 6 0"/></>),
  // auto
  nehoda: (<><path {...SOFT} d="M5 16l1.6-6A2 2 0 0 1 8.5 8.5h7a2 2 0 0 1 1.9 1.5L19 16"/><rect x="3.5" y="16" width="17" height="3.5" rx="1.5"/><circle cx="7.5" cy="19.5" r="1.6"/><circle cx="16.5" cy="19.5" r="1.6"/><path d="M12 3v2.5M8.5 4l1.5 2M15.5 4L14 6"/></>),
  "cizinec-odvoz": (<><path {...SOFT} d="M4 16l1.5-5.5A2 2 0 0 1 7.4 9h6.2a2 2 0 0 1 1.9 1.5L17 16"/><rect x="2.5" y="16" width="16" height="3.5" rx="1.5"/><circle cx="6.5" cy="19.5" r="1.5"/><circle cx="14.5" cy="19.5" r="1.5"/><circle cx="19" cy="6" r="3"/><path d="M17 4l4 4"/></>),
  // dveře
  cizinec: (<><rect {...SOFT} x="6" y="3" width="12" height="18" rx="1.5"/><circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="M9.5 7h5"/></>),
  // dům
  "rodic-nedoma": (<><path {...SOFT} d="M4 11l8-7 8 7v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20z"/><path d="M9.5 21v-6h5v6"/></>),
  "dite-samo-doma": (<><path {...SOFT} d="M4 11l8-7 8 7v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20z"/><circle cx="12" cy="13" r="2.4"/><path d="M8.5 20c.6-2 1.9-3 3.5-3s2.9 1 3.5 3"/></>),
  // štít stop
  sikana: (<><path {...SOFT} d="M12 3l7 2.6v5.2c0 4.8-3 8.3-7 9.7-4-1.4-7-4.9-7-9.7V5.6z"/><path d="M8.5 9h7M8.5 12.5h4.5"/><circle cx="16" cy="15.5" r="1" fill="currentColor" stroke="none"/></>),
  // maják
  vloupani: (<><path {...SOFT} d="M7 18v-4a5 5 0 0 1 10 0v4z"/><path d="M4.5 18h15M5 21h14M12 5.5V3M5.5 7L4 5M18.5 7L20 5"/></>),
  // kompas
  ztraceny: (<><path d="M4 21V8h6v13M14 21V4h6v17M2.5 21h19"/><path {...SOFT} d="M12 3a4 4 0 0 1 4 4c0 3-4 7-4 7S8 10 8 7a4 4 0 0 1 4-4z"/><circle cx="12" cy="7" r="1.3"/></>),
  // bouřka
  bourka: (<><path {...SOFT} d="M7 15a4 4 0 1 1 .6-7.95A5.5 5.5 0 0 1 18.3 9 3.5 3.5 0 0 1 17.5 15z"/><path d="M12.5 14l-2.5 4h3l-2 3.5M4 21l2-4 2 4M16 21l2-4 2 4"/></>),
  // pejsek
  kousnuti: (<><circle {...SOFT} cx="12" cy="13" r="6.5"/><path d="M6.5 9C5 7 5.5 4 7.5 3.5c1.5 1 2 3 1.8 4.5M17.5 9c1.5-2 1-5-1-5.5-1.5 1-2 3-1.8 4.5"/><circle cx="9.8" cy="12.5" r="1" fill="currentColor" stroke="none"/><circle cx="14.2" cy="12.5" r="1" fill="currentColor" stroke="none"/><path d="M10.8 15.5c.7.6 1.7.6 2.4 0"/></>),
  // dech / vítr
  "dusi-se": (<><path d="M3 9h9a3 3 0 1 0-3-3M2.5 13h13a3 3 0 1 1-3 3M4 17h6"/></>),
  // květina pyl
  alergie: (<><circle {...SOFT} cx="12" cy="10" r="2.6"/><path d="M12 3.5a2.6 2.6 0 0 1 0 5M12 11.5a2.6 2.6 0 0 1 0 5M5.5 10a2.6 2.6 0 0 1 5 0M13.5 10a2.6 2.6 0 0 1 5 0M12 16.5V21"/></>),
};

export default function ScenarioIcon({ id, size = 40 }: { id: string; size?: number }) {
  return (
    <svg className="thematic-icon" data-icon-tone={SCENARIO_ICON_TONES[id] ?? "var(--icon-neutral)"} style={{ color: SCENARIO_ICON_TONES[id] ?? "var(--icon-neutral)" }} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {PATHS[id] ?? PATHS.ztraceny}
    </svg>
  );
}


export const SCENARIO_ICON_LABELS: Record<string, { cs: string; sk: string }> = {
  pozar:{cs:"Požár v domě",sk:"Požiar v dome"},popalenina:{cs:"Popálenina",sk:"Popálenina"},plyn:{cs:"Zápach plynu",sk:"Zápach plynu"},bezvedomi:{cs:"Bezvědomí",sk:"Bezvedomie"},krvaceni:{cs:"Krvácení",sk:"Krvácanie"},porezani:{cs:"Pořezání",sk:"Porezanie"},zlomenina:{cs:"Zlomenina",sk:"Zlomenina"},uraz:{cs:"Úraz",sk:"Úraz"},zachvat:{cs:"Záchvat",sk:"Záchvat"},otrava:{cs:"Otrava",sk:"Otrava"},"topi-se":{cs:"Tonutí",sk:"Topenie"},nehoda:{cs:"Dopravní nehoda",sk:"Dopravná nehoda"},"cizinec-odvoz":{cs:"Cizí člověk nabízí odvoz",sk:"Cudzí človek ponúka odvoz"},cizinec:{cs:"Cizí člověk",sk:"Cudzí človek"},"rodic-nedoma":{cs:"Rodič není doma",sk:"Rodič nie je doma"},"dite-samo-doma":{cs:"Dítě samo doma",sk:"Dieťa samo doma"},sikana:{cs:"Šikana",sk:"Šikana"},vloupani:{cs:"Vloupání",sk:"Vlámanie"},ztraceny:{cs:"Ztratil ses ve městě",sk:"Stratil si sa v meste"},bourka:{cs:"Bouřka venku",sk:"Búrka vonku"},kousnuti:{cs:"Kousnutí zvířetem",sk:"Uhryznutie zvieraťom"},"dusi-se":{cs:"Dušení",sk:"Dusenie"},alergie:{cs:"Alergická reakce",sk:"Alergická reakcia"},
};

export const SCENARIO_ICON_IDS = Object.keys(PATHS);
