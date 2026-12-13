import { useEffect, useRef, useState } from "react";
import {
  COLORING_CATEGORIES, COLORING_PAGES, COLORING_PALETTE,
  type ColoringPage, type ColoringShape,
} from "../data/coloring";

/**
 * Omalovánky (P2 1.18.21) — 39 vektorových obrázků v kategoriích,
 * náhledy, paleta s názvy barev, výplň ťuknutím, guma, zpět/vpřed,
 * smazání s potvrzením, uložení do zařízení (localStorage),
 * stažení jako PNG a tisk. Plochy jdou ovládat i klávesnicí
 * (Tab + Enter/mezerník), tlačítka min. 56 px, text min. 17 px.
 */
const STORAGE_KEY = "mz_coloring_fills";

function loadAllFills(): Record<string, Record<string, string>> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    return parsed && typeof parsed === "object" ? (parsed as Record<string, Record<string, string>>) : {};
  } catch {
    return {};
  }
}

function ShapeEl({ shape, fill, onPaint }: { shape: ColoringShape; fill: string; onPaint?: () => void }) {
  const common = {
    fill,
    stroke: "#18332e",
    strokeWidth: 5,
    strokeLinejoin: "round" as const,
    ...(onPaint
      ? {
          onClick: onPaint,
          role: "button",
          tabIndex: 0,
          "aria-label": shape.label,
          onKeyDown: (ev: React.KeyboardEvent) => {
            if (ev.key === "Enter" || ev.key === " ") {
              ev.preventDefault();
              onPaint();
            }
          },
        }
      : { "aria-hidden": true }),
  };
  if (shape.kind === "circle") return <circle {...common} cx={shape.cx} cy={shape.cy} r={shape.r} />;
  if (shape.kind === "ellipse") return <ellipse {...common} cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} />;
  if (shape.kind === "rect") return <rect {...common} x={shape.x} y={shape.y} width={shape.width} height={shape.height} rx={10} />;
  if (shape.kind === "polygon") return <polygon {...common} points={shape.points} />;
  return <path {...common} d={shape.d} />;
}

export default function ColoringScreen({ onBack }: { onBack: () => void }) {
  const [category, setCategory] = useState<string>("Vše");
  const [page, setPage] = useState<ColoringPage | null>(null);
  const [color, setColor] = useState(COLORING_PALETTE[4]);
  const [tool, setTool] = useState<"fill" | "eraser">("fill");
  const [fills, setFills] = useState<Record<string, string>>({});
  const [past, setPast] = useState<Array<Record<string, string>>>([]);
  const [future, setFuture] = useState<Array<Record<string, string>>>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [savedNote, setSavedNote] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Uložení do zařízení při každé změně (jen lokálně).
  useEffect(() => {
    if (!page) return;
    try {
      const all = loadAllFills();
      all[page.id] = fills;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch {
      /* úložiště nedostupné — vybarvování funguje dál bez ukládání */
    }
  }, [fills, page]);

  const openPage = (p: ColoringPage) => {
    setPage(p);
    setFills(loadAllFills()[p.id] ?? {});
    setPast([]);
    setFuture([]);
    setConfirmClear(false);
    setSavedNote(false);
  };

  const apply = (next: Record<string, string>) => {
    setPast((h) => [...h.slice(-49), fills]);
    setFuture([]);
    setFills(next);
    setConfirmClear(false);
  };
  const paint = (shape: ColoringShape) => {
    const value = tool === "eraser" ? "#ffffff" : color.value;
    if (fills[shape.id] === value) return;
    apply({ ...fills, [shape.id]: value });
  };
  const undo = () => {
    const prev = past[past.length - 1];
    if (!prev) return;
    setFuture((f) => [fills, ...f]);
    setFills(prev);
    setPast(past.slice(0, -1));
  };
  const redo = () => {
    const next = future[0];
    if (!next) return;
    setPast((h) => [...h, fills]);
    setFills(next);
    setFuture(future.slice(1));
  };

  const svgString = () => {
    if (!svgRef.current || !page) return "";
    const clone = svgRef.current.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", "800");
    clone.setAttribute("height", "880");
    clone.querySelectorAll("[tabindex]").forEach((el) => el.removeAttribute("tabindex"));
    return new XMLSerializer().serializeToString(clone);
  };
  const printPage = () => {
    const w = window.open("", "_blank");
    if (!w || !page) { window.print(); return; }
    w.document.write(`<!doctype html><html lang="cs"><head><title>${page.title} — Bezpečně se Samem</title></head><body style="text-align:center;font-family:sans-serif"><h1>${page.title}</h1>${svgString()}<p>Bezpečně se Samem</p><script>window.onload=()=>window.print()<\/script></body></html>`);
    w.document.close();
  };
  const savePng = () => {
    if (!page) return;
    const url = URL.createObjectURL(new Blob([svgString()], { type: "image/svg+xml" }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 800; canvas.height = 880;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 800, 880);
      ctx.drawImage(img, 0, 0, 800, 880);
      URL.revokeObjectURL(url);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `omalovanka-${page.id}.png`;
      a.click();
      setSavedNote(true);
    };
    img.src = url;
  };

  if (!page) {
    const pages = category === "Vše" ? COLORING_PAGES : COLORING_PAGES.filter((p) => p.category === category);
    return (
      <main className="screen">
        <button type="button" className="btn ghost" style={{ minHeight: 56 }} onClick={onBack}>← Zpět</button>
        <h1>Vybarvování se Samem</h1>
        <p>Vyber si obrázek a vybarvi ho ťuknutím do ploch. Obrázků je {COLORING_PAGES.length}.</p>
        <div className="coloring-cats" role="group" aria-label="Kategorie omalovánek">
          {["Vše", ...COLORING_CATEGORIES].map((cat) => (
            <button key={cat} type="button" className={`coloring-cat${category === cat ? " on" : ""}`}
              aria-pressed={category === cat} onClick={() => setCategory(cat)}>
              {cat}
            </button>
          ))}
        </div>
        <div className="coloring-grid">
          {pages.map((p) => (
            <button key={p.id} type="button" className="coloring-thumb" onClick={() => openPage(p)}
              aria-label={`Omalovánka ${p.title}`}>
              <svg viewBox="0 0 400 440" aria-hidden="true">
                {p.shapes.map((s) => (
                  <ShapeEl key={s.id} shape={s} fill="#ffffff" />
                ))}
              </svg>
              {p.title}
            </button>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="screen">
      <button type="button" className="btn ghost" style={{ minHeight: 56 }} onClick={() => setPage(null)}>← Jiný obrázek</button>
      <h1>{page.title}</h1>
      <p>Ťukni na barvu a pak na plochu obrázku. Vybraná barva: <b>{tool === "eraser" ? "Guma" : color.name}</b>.</p>

      <div className="coloring-tools" role="group" aria-label="Nástroje">
        <button type="button" className={`btn${tool === "fill" ? " on" : ""}`} aria-pressed={tool === "fill"}
          onClick={() => setTool("fill")}>Výplň</button>
        <button type="button" className={`btn${tool === "eraser" ? " on" : ""}`} aria-pressed={tool === "eraser"}
          onClick={() => setTool("eraser")}>Guma</button>
        <button type="button" className="btn" onClick={undo} disabled={past.length === 0}>↩ Zpět</button>
        <button type="button" className="btn" onClick={redo} disabled={future.length === 0}>Vpřed ↪</button>
      </div>

      <div className="coloring-palette" role="group" aria-label="Barvy">
        {COLORING_PALETTE.map((c) => (
          <button key={c.value} type="button" className={`coloring-swatch${tool === "fill" && color.value === c.value ? " on" : ""}`}
            aria-label={`Barva ${c.name}`} aria-pressed={tool === "fill" && color.value === c.value}
            title={c.name}
            onClick={() => { setColor(c); setTool("fill"); }}
            style={{ background: c.value }} />
        ))}
      </div>

      <svg ref={svgRef} viewBox="0 0 400 440" role="group" aria-label={`Omalovánka ${page.title}`}
        className="coloring-canvas">
        {page.shapes.map((s) => (
          <ShapeEl key={s.id} shape={s} fill={fills[s.id] ?? "#ffffff"} onPaint={() => paint(s)} />
        ))}
      </svg>

      <div className="coloring-tools">
        {confirmClear ? (
          <button type="button" className="btn" onClick={() => apply({})}>Opravdu smazat vše?</button>
        ) : (
          <button type="button" className="btn" onClick={() => setConfirmClear(true)}>Smazat vše</button>
        )}
        <button type="button" className="btn primary" onClick={printPage}>🖨 Vytisknout</button>
        <button type="button" className="btn" onClick={savePng}>Uložit jako obrázek</button>
      </div>
      <p role="status">
        {savedNote
          ? "Obrázek je uložený jako PNG. Rozdělaná omalovánka se ukládá i do tohoto zařízení."
          : "Rozdělaná omalovánka se ukládá do tohoto zařízení — příště ji najdeš vybarvenou."}
      </p>
    </main>
  );
}
