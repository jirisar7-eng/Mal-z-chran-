import { tipForDate } from "../data/parentTips";

/**
 * Denní tip pro rodiče (1.8.0) — krátký nápad na dnešní společný
 * trénink. Jen v přehledu pro rodiče, nikdy na obrazovkách dítěte.
 */
export default function ParentTip() {
  return (
    <div className="hint">
      💡 <b>Tip na dnešek pro rodiče</b>
      <div style={{ marginTop: 4 }}>{tipForDate()}</div>
    </div>
  );
}
