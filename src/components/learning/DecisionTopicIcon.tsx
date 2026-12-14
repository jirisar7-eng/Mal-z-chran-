/**
 * Tematické ikony rozhodovacích příběhů — vlastní duotónové SVG.
 * Jednotná mřížka 24×24, tah 2, jemná výplň currentColor, tematická barva z tokenů motivu (--icon-*), čitelná ve všech provedeních včetně OLED.
 * Ikona je doplněk k textu (aria-hidden), nikdy jediný nosič informace.
 * Popisky CZ/SK slouží pro testy a budoucí přístupné použití.
 */
const SOFT = { fill: "currentColor", fillOpacity: 0.22 } as const;

export const DECISION_ICON_LABELS: Record<string, { cs: string; sk: string }> = {
  R01:{cs:"Dušení",sk:"Dusenie"},R02:{cs:"Tonutí",sk:"Topenie"},R03:{cs:"Alergie po včele",sk:"Alergia po včele"},R04:{cs:"Zlomenina po pádu z kola",sk:"Zlomenina po páde z bicykla"},R05:{cs:"Otrava léky",sk:"Otrava liekmi"},R06:{cs:"Epileptický záchvat",sk:"Epileptický záchvat"},R07:{cs:"Silné krvácení",sk:"Silné krvácanie"},R08:{cs:"Popálenina",sk:"Popálenina"},R09:{cs:"Člověk nereaguje",sk:"Človek nereaguje"},R10:{cs:"Pořezání",sk:"Porezanie"},R11:{cs:"Kousnutí psem",sk:"Uhryznutie psom"},R12:{cs:"Úpal a horko",sk:"Úpal a horúčava"},R13:{cs:"Vloupání",sk:"Vlámanie"},R14:{cs:"Cizí člověk nabízí odvoz",sk:"Cudzí človek ponúka odvoz"},R15:{cs:"Cizí člověk nabízí sladkosti",sk:"Cudzí človek ponúka sladkosti"},R16:{cs:"Šikana",sk:"Šikana"},R17:{cs:"Bouřka venku",sk:"Búrka vonku"},R18:{cs:"Povodeň",sk:"Povodeň"},R19:{cs:"Výpadek proudu",sk:"Výpadok prúdu"},R20:{cs:"Ztratil ses ve městě",sk:"Stratil si sa v meste"},R21:{cs:"Dopravní nehoda",sk:"Dopravná nehoda"},R22:{cs:"Požár v domě",sk:"Požiar v dome"},R23:{cs:"Zápach plynu",sk:"Zápach plynu"},R24:{cs:"Cizí člověk na internetu",sk:"Cudzí človek na internete"},R25:{cs:"Zranění na hřišti",sk:"Zranenie na ihrisku"},R26:{cs:"Pes běží k tobě",sk:"Pes beží k tebe"},R27:{cs:"Nalezená peněženka",sk:"Nájdená peňaženka"},R28:{cs:"Tajemství",sk:"Tajomstvo"},R29:{cs:"Rozbitý telefon",sk:"Rozbitý telefón"},R30:{cs:"Cizí člověk zvoní doma",sk:"Cudzí človek zvoní doma"},
};

export const DECISION_ICON_TONES: Record<string, string> = {
  R01: "var(--icon-water)",
  R02: "var(--icon-water)",
  R03: "var(--icon-nature)",
  R04: "var(--icon-health)",
  R05: "var(--icon-danger)",
  R06: "var(--icon-warning)",
  R07: "var(--icon-danger)",
  R08: "var(--icon-fire)",
  R09: "var(--icon-people)",
  R10: "var(--icon-health)",
  R11: "var(--icon-nature)",
  R12: "var(--icon-warning)",
  R13: "var(--icon-warning)",
  R14: "var(--icon-people)",
  R15: "var(--icon-people)",
  R16: "var(--icon-safety)",
  R17: "var(--icon-nature)",
  R18: "var(--icon-water)",
  R19: "var(--icon-warning)",
  R20: "var(--icon-tech)",
  R21: "var(--icon-danger)",
  R22: "var(--icon-fire)",
  R23: "var(--icon-warning)",
  R24: "var(--icon-tech)",
  R25: "var(--icon-health)",
  R26: "var(--icon-nature)",
  R27: "var(--icon-warning)",
  R28: "var(--icon-people)",
  R29: "var(--icon-tech)",
  R30: "var(--icon-home)",
};

const PATHS: Record<string, React.ReactNode> = {
  R01:(<><path d="M3 9h9a3 3 0 1 0-3-3M2.5 13h13a3 3 0 1 1-3 3M4 17h6"/></>),
  R02:(<><circle {...SOFT} cx="12" cy="9" r="4.5"/><circle cx="12" cy="9" r="1.6"/><path d="M2.5 18c2.2-1.8 4.3-1.8 6.5 0s4.3 1.8 6.5 0 4.3-1.8 6 0M2.5 21.5c2.2-1.8 4.3-1.8 6.5 0s4.3 1.8 6.5 0 4.3-1.8 6 0"/></>),
  R03:(<><ellipse {...SOFT} cx="12" cy="14" rx="5" ry="6"/><path d="M8 11h8M7.5 15h9M9 8c-2-3-5-3-6-1 1.5 2 4 2 6 1M15 8c2-3 5-3 6-1-1.5 2-4 2-6 1"/></>),
  R04:(<><circle cx="6" cy="17" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M6 17l4-7h5l3 7M10 10L8.5 6H6M15 10l-1-4h3"/><path d="M11 13l2 2"/></>),
  R05:(<><path {...SOFT} d="M10 3h4v4l2.5 3v8a2.5 2.5 0 0 1-2.5 2.5h-4A2.5 2.5 0 0 1 7.5 18v-8L10 7z"/><path d="M12 12v6M9 15h6"/></>),
  R06:(<><circle {...SOFT} cx="12" cy="12" r="9"/><path d="M13 5l-4.5 7H12l-1 7 4.5-7H12z"/></>),
  R07:(<><path {...SOFT} d="M12 3c2.8 3.6 5.5 7 5.5 10.3a5.5 5.5 0 0 1-11 0C6.5 10 9.2 6.6 12 3z"/><path d="M9.5 14a2.6 2.6 0 0 0 2.5 2.7"/></>),
  R08:(<><path {...SOFT} d="M12 2.8c1.3 2.9-3.7 5.2-3.7 8.9a4.5 4.5 0 0 0 9 0c0-1.6-.8-2.8-1.7-3.9-.3 1-.9 1.7-1.8 2.1.4-2.3-.6-4.9-1.8-7.1z"/><path d="M4 21.5h16M7 18.5h10"/></>),
  R09:(<><circle {...SOFT} cx="10" cy="10" r="5"/><path d="M17 5l3 3M20 5l-3 3M5 21c1-3 3-4.5 5-4.5s4 1.5 5 4.5"/></>),
  R10:(<><rect {...SOFT} x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-30 12 12)"/><path d="M9 9l6 6M15 9l-6 6"/></>),
  R11:(<><circle {...SOFT} cx="12" cy="13" r="6.5"/><path d="M6.5 9C5 7 5.5 4 7.5 3.5c1.5 1 2 3 1.8 4.5M17.5 9c1.5-2 1-5-1-5.5-1.5 1-2 3-1.8 4.5"/><circle cx="9.8" cy="12.5" r="1" fill="currentColor" stroke="none"/><circle cx="14.2" cy="12.5" r="1" fill="currentColor" stroke="none"/><path d="M10 16l1 1.5L12 16l1 1.5L14 16"/></>),
  R12:(<><circle {...SOFT} cx="10" cy="10" r="4"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/><path d="M19 5v9a3 3 0 1 1-3-3 3 3 0 0 1 3-3z"/></>),
  R13:(<><rect {...SOFT} x="6" y="3" width="12" height="18" rx="1.5"/><path d="M9 3l3 6-2 4 4 8M15 12h.01"/></>),
  R14:(<><path {...SOFT} d="M4 16l1.5-5.5A2 2 0 0 1 7.4 9h6.2a2 2 0 0 1 1.9 1.5L17 16"/><rect x="2.5" y="16" width="16" height="3.5" rx="1.5"/><circle cx="6.5" cy="19.5" r="1.5"/><circle cx="14.5" cy="19.5" r="1.5"/><circle cx="19" cy="6" r="3"/><path d="M17 4l4 4"/></>),
  R15:(<><circle {...SOFT} cx="12" cy="12" r="4"/><path d="M8.5 9.5L4 6l1 5-2 2 5 .5M15.5 14.5L20 18l-1-5 2-2-5-.5"/><path d="M10 10l4 4M14 10l-4 4"/></>),
  R16:(<><path {...SOFT} d="M12 3l7 2.6v5.2c0 4.8-3 8.3-7 9.7-4-1.4-7-4.9-7-9.7V5.6z"/><path d="M8.5 9h7M8.5 12.5h4.5"/><circle cx="16" cy="15.5" r="1" fill="currentColor" stroke="none"/></>),
  R17:(<><path {...SOFT} d="M7 15a4 4 0 1 1 .6-7.95A5.5 5.5 0 0 1 18.3 9 3.5 3.5 0 0 1 17.5 15z"/><path d="M12.5 14l-2.5 4h3l-2 3.5M4 21l2-4 2 4M16 21l2-4 2 4"/></>),
  R18:(<><path {...SOFT} d="M5 11l7-6 7 6v5H5z"/><path d="M2.5 18c2.2-1.8 4.3-1.8 6.5 0s4.3 1.8 6.5 0 4.3-1.8 6 0M2.5 21.5c2.2-1.8 4.3-1.8 6.5 0s4.3 1.8 6.5 0 4.3-1.8 6 0"/></>),
  R19:(<><path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/><path d="M4 4l16 16"/></>),
  R20:(<><path d="M4 21V8h6v13M14 21V4h6v17M2.5 21h19"/><path {...SOFT} d="M12 3a4 4 0 0 1 4 4c0 3-4 7-4 7S8 10 8 7a4 4 0 0 1 4-4z"/><circle cx="12" cy="7" r="1.3"/></>),
  R21:(<><path {...SOFT} d="M5 16l1.6-6A2 2 0 0 1 8.5 8.5h7a2 2 0 0 1 1.9 1.5L19 16"/><rect x="3.5" y="16" width="17" height="3.5" rx="1.5"/><circle cx="7.5" cy="19.5" r="1.6"/><circle cx="16.5" cy="19.5" r="1.6"/><path d="M12 3v2.5M8.5 4l1.5 2M15.5 4L14 6"/></>),
  R22:(<><path {...SOFT} d="M4 11l8-7 8 7v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20z"/><path d="M12 10c.8 1.8-2.3 3.2-2.3 5.4a2.8 2.8 0 0 0 5.6 0c0-1-.5-1.7-1-2.4-.2.6-.6 1-1.1 1.3.2-1.4-.4-3-1.2-4.3z"/></>),
  R23:(<><path {...SOFT} d="M4 11l8-7 8 7v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20z"/><path d="M8.5 16c1-1 2-1 3 0s2 1 3 0M9.5 13c.8-.8 1.7-.8 2.5 0s1.7.8 2.5 0"/></>),
  R24:(<><rect {...SOFT} x="3" y="5" width="18" height="12" rx="2"/><path d="M9 21h6M12 17v4"/><circle cx="12" cy="10" r="2.2"/><path d="M8.5 15c.7-1.5 2-2.2 3.5-2.2s2.8.7 3.5 2.2"/></>),
  R25:(<><path d="M5 21V5M5 5h7l-2 5h5l4 11M5 12h5"/><circle {...SOFT} cx="17" cy="7" r="3"/><path d="M15.5 7h3M17 5.5v3"/></>),
  R26:(<><circle {...SOFT} cx="15" cy="10" r="5"/><path d="M11 7C9.5 5 10 2.5 12 2c1.2 1 1.6 2.6 1.4 4M19 7c1.5-2 1-4.5-1-5-1.2 1-1.6 2.6-1.4 4"/><circle cx="13.5" cy="9.5" r=".9" fill="currentColor" stroke="none"/><circle cx="16.5" cy="9.5" r=".9" fill="currentColor" stroke="none"/><path d="M3 8h5M2 12h6M4 16h4"/></>),
  R27:(<><rect {...SOFT} x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M16 15h.01"/><circle cx="17" cy="15" r="2"/></>),
  R28:(<><path {...SOFT} d="M4 5h16v11H9l-5 4z"/><rect x="9" y="10" width="6" height="5" rx="1"/><path d="M10.5 10V8.5a1.5 1.5 0 0 1 3 0V10"/></>),
  R29:(<><rect {...SOFT} x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10 5l3 4-2 3 4 4M11 19h2"/></>),
  R30:(<><path {...SOFT} d="M4 11l8-7 8 7v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20z"/><circle cx="17.5" cy="6.5" r="3"/><path d="M16 4.5a2.2 2.2 0 0 1 3 0M17.5 9.5v1.5"/></>),
};

export default function DecisionTopicIcon({ id, size = 40 }: { id: string; size?: number }) {
  return (
    <svg className="thematic-icon" data-icon-tone={DECISION_ICON_TONES[id] ?? "var(--icon-neutral)"} style={{ color: DECISION_ICON_TONES[id] ?? "var(--icon-neutral)" }} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {PATHS[id] ?? PATHS.R20}
    </svg>
  );
}
export const DECISION_TOPIC_ICON_IDS = Object.keys(PATHS);
