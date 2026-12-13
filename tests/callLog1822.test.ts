/**
 * Záznam tréninkových hovorů (1.18.22): jen lokálně v zařízení,
 * retence 30 hovorů / 90 dnů, export pro nahlášení chyby,
 * žádná synchronizace a výmaz všech dat maže i záznamy.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

class MemoryStorage {
  private map = new Map<string, string>();
  get length() { return this.map.size; }
  key(i: number) { return [...this.map.keys()][i] ?? null; }
  getItem(k: string) { return this.map.get(k) ?? null; }
  setItem(k: string, v: string) { this.map.set(k, String(v)); }
  removeItem(k: string) { this.map.delete(k); }
  clear() { this.map.clear(); }
}
const storage = new MemoryStorage();
(globalThis as Record<string, unknown>).localStorage = storage;
(globalThis as Record<string, unknown>).window = globalThis;

const callLog = await import("../src/lib/callLog");
const { isSynthesisId } = await import("../src/lib/ids");
const { SYNC_DOC_KEYS } = await import("../src/lib/sync");

test("záznam volného hovoru drží otázky, odpovědi, zdroj i poskytovatele", () => {
  storage.clear();
  const id = callLog.startCallLog({
    kind: "free",
    line: "112",
    personaName: "Operátor Sam",
    profileName: "Dítě",
    provider: "groq",
    model: "llama-test",
    route: "direct",
  });
  assert.ok(isSynthesisId(id, "CALL"));
  callLog.appendCallLog(id, "dispatcher", "Dobrý den, tísňová linka 112. Co se stalo?", "prepared");
  callLog.appendCallLog(id, "child", "Kočku přejelo auto a nemá hlavu, byla u toho babička.");
  callLog.appendCallLog(id, "dispatcher", "Rozumím. Jsi teď v bezpečí?", "ai");
  callLog.appendCallLog(id, "child", "Ano.");
  callLog.appendCallLog(id, "dispatcher", "Zůstaň prosím na místě.", "fallback");
  callLog.finishCallLog(id);

  const logs = callLog.loadCallLogs();
  assert.equal(logs.length, 1);
  assert.equal(logs[0].entries.length, 5);
  assert.equal(logs[0].entries[1].role, "child");
  assert.equal(logs[0].entries[2].source, "ai");
  assert.equal(logs[0].entries[4].source, "fallback");
  assert.ok(logs[0].endedAt);

  const text = callLog.exportCallLogText(logs[0]);
  assert.match(text, /Kočku přejelo auto/);
  assert.match(text, /poskytovatel groq, model llama-test/);
  assert.match(text, /záložní věta \(fallback\)/);
  assert.doesNotMatch(text, /apiKey|Bearer/);
});

test("retence: nejvýš 30 hovorů a nejdéle 90 dnů", () => {
  storage.clear();
  const old = {
    id: "SYN-SAM-CALL-00000000-0000-4000-8000-000000000001",
    kind: "free", line: "112", personaName: "Operátor Sam",
    startedAt: new Date(Date.now() - 91 * 24 * 60 * 60 * 1000).toISOString(),
    entries: [],
  };
  storage.setItem(callLog.CALL_LOG_KEY, JSON.stringify([old]));
  assert.equal(callLog.loadCallLogs().length, 0);

  for (let i = 0; i < 35; i += 1) {
    callLog.startCallLog({ kind: "scenario", scenarioTitle: `S${i}`, line: "150", personaName: "Hasič Tom" });
  }
  assert.equal(callLog.loadCallLogs().length, callLog.CALL_LOG_MAX_COUNT);
});

test("smazání jednoho i všech záznamů a poškozená data", () => {
  storage.clear();
  const a = callLog.startCallLog({ kind: "free", line: "112", personaName: "Operátor Sam" });
  callLog.startCallLog({ kind: "free", line: "112", personaName: "Operátor Sam" });
  callLog.deleteCallLog(a);
  assert.equal(callLog.loadCallLogs().length, 1);
  callLog.clearCallLogs();
  assert.equal(callLog.loadCallLogs().length, 0);
  storage.setItem(callLog.CALL_LOG_KEY, "{poškozené");
  assert.deepEqual(callLog.loadCallLogs(), []);
});

test("záznamy se nesynchronizují a výmaz všech dat je maže", async () => {
  assert.ok(!(SYNC_DOC_KEYS as string[]).includes("call_logs"));
  const syncSource = readFileSync("src/lib/sync.ts", "utf8");
  assert.doesNotMatch(syncSource, /mz_call_logs/);
  // Klíč má prefix mz_, takže centrální clearAllData ho smaže.
  assert.ok(callLog.CALL_LOG_KEY.startsWith("mz_"));
  const { clearAllData } = await import("../src/lib/localData");
  storage.clear();
  callLog.startCallLog({ kind: "free", line: "112", personaName: "Operátor Sam" });
  assert.equal(callLog.loadCallLogs().length, 1);
  await clearAllData();
  assert.equal(callLog.loadCallLogs().length, 0);
});

test("zapojení v aplikaci: hovory zapisují, Více otevírá záznamy za PINem", () => {
  const read = (rel: string) => readFileSync(rel.replace("../", ""), "utf8");
  const free = read("../src/components/FreeCallScreen.tsx");
  const call = read("../src/components/CallScreen.tsx");
  const more = read("../src/components/MoreScreen.tsx");
  const app = read("../src/App.tsx");
  assert.match(free, /startCallLog/);
  assert.match(free, /"fallback"/);
  assert.match(call, /startCallLog/);
  assert.match(call, /check\.ok \? "ai" : "fallback"/);
  assert.match(more, /Záznamy hovorů/);
  assert.match(app, /onCallLogs=\{\(\) => goParent\(\{ name: "callLogs" \}\)\}/);
});
