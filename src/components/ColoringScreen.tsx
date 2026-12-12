import { useRef, useState } from "react";
import { COLORING_PAGES, COLORING_PALETTE, type ColoringPage, type ColoringShape } from "../data/coloring";

/**
 * Editor vybarvování — dítě ťukne barvu a pak plochu obrázku.
 * Velké plochy a tlačítka, žádný časový tlak, zpět i smazání.
 * Hotový obrázek jde vytisknout nebo uložit jako PNG.
 */
export default function ColoringScreen({ onBack }: { onBack: () => void }) {
  const [page, setPage] = useState<ColoringPage | null>(null);
  const [color, setColor] = useState(COLORING_PALETTE[4]);
  const [fills, setFills] = useState<Record<string, string>>({});
  const [history, setHistory] = useState<Array<Record<string, string>>>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const paint = (shape: ColoringShape) => {
    setHistory((h) => [...h.slice(-49), fills]);
    setFills({ ...fills, [shape.id]: color });
    setConfirmClear(false);
  };
  const undo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setFills(prev);
    setHistory(history.slice(0, -1));
  };
  const svgString = () => {
    if (!svgRef.current || !page) return "";
    const clone = svgRef.current.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", "800");
    clone.setAttribute("height", "880");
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
    };
    img.src = url;
  };

  if (!page) {
    return (
      <main className="screen">
        <button type="button" className="btn ghost" onClick={onBack}>← Zpět</button>
        <h1>Vybarvování se Samem</h1>
        <p>Vyber si obrázek a vybarvi ho ťuknutím do ploch.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 12 }}>
          {COLORING_PAGES.map((p) => (
            <button key={p.id} type="button" className="card" style={{ minHeight: 72, fontSize: 18, fontWeight: 700, cursor: "pointer" }}
              onClick={() => { setPage(p); setFills({}); setHistory([]); }}>
              {p.title}
            </button>
          ))}
        </div>
      </main>
    );
  }

  const renderShape = (s: ColoringShape) => {
    const common = {
      key: s.id,
      fill: fills[s.id] ?? "#ffffff",
      stroke: "#18332e",
      strokeWidth: 5,
      strokeLinejoin: "round" as const,
      onClick: () => paint(s),
      style: { cursor: "pointer" },
      role: "button",
      "aria-label": s.label,
    };
    if (s.kind === "circle") return <circle {...common} cx={s.cx} cy={s.cy} r={s.r} />;
    if (s.kind === "ellipse") return <ellipse {...common} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} />;
    if (s.kind === "rect") return <rect {...common} x={s.x} y={s.y} width={s.width} height={s.height} rx={10} />;
    if (s.kind === "polygon") return <polygon {...common} points={s.points} />;
    return <path {...common} d={s.d} />;
  };

  return (
    <main className="screen">
      <button type="button" className="btn ghost" onClick={() => setPage(null)}>← Jiný obrázek</button>
      <h1>{page.title}</h1>
      <p>Ťukni na barvu a pak na plochu obrázku.</p>
      <div role="group" aria-label="Barvy" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
        {COLORING_PALETTE.map((c) => (
          <button key={c} type="button" aria-label={c === "#ffffff" ? "Bílá (guma)" : `Barva ${c}`}
            aria-pressed={color === c} onClick={() => setColor(c)}
            style={{ width: 56, height: 56, borderRadius: "50%", background: c, cursor: "pointer",
              border: color === c ? "5px solid #18332e" : "2px solid #9db8b1" }} />
        ))}
      </div>
      <svg ref={svgRef} viewBox="0 0 400 440" role="img" aria-label={page.title}
        style={{ width: "100%", maxWidth: 560, display: "block", margin: "0 auto", background: "#fff", borderRadius: 18 }}>
        {page.shapes.map(renderShape)}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
        <button type="button" className="btn" style={{ minHeight: 56 }} onClick={undo} disabled={history.length === 0}>↩ Zpět</button>
        {confirmClear ? (
          <button type="button" className="btn" style={{ minHeight: 56 }}
            onClick={() => { setHistory((h) => [...h, fills]); setFills({}); setConfirmClear(false); }}>
            Opravdu smazat vše?
          </button>
        ) : (
          <button type="button" className="btn" style={{ minHeight: 56 }} onClick={() => setConfirmClear(true)}>Smazat vše</button>
        )}
        <button type="button" className="btn primary" style={{ minHeight: 56 }} onClick={printPage}>🖨 Vytisknout</button>
        <button type="button" className="btn" style={{ minHeight: 56 }} onClick={savePng}>Uložit jako obrázek</button>
      </div>
    </main>
  );
}
