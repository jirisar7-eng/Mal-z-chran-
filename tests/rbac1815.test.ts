import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");

test("1.18.15 RBAC: admin sekce jen pro roli admin", () => {
  const account = read("src/components/settings/SettingsAccount.tsx");
  assert.ok(account.includes('role === "admin"'), "admin sekce není podmíněná rolí");
  assert.ok(account.includes("Administrace"), "chybí položka Administrace");
  const admin = read("src/components/settings/account/SettingsAccountAdmin.tsx");
  for (const label of ["Čekající podněty", "Čekající tickety", "Statistiky", "Účty a role"]) {
    assert.ok(admin.includes(label), `admin sekci chybí: ${label}`);
  }
  const lib = read("src/lib/admin.ts");
  assert.ok(lib.includes("/api/admin/users"), "klient nevolá správu rolí");
  assert.ok(lib.includes("/api/feedback/pending"), "klient nevolá čekající podněty");
  const serverAi = read("src/lib/serverAi.ts");
  assert.ok(serverAi.includes('data.role === "admin"'), "fetchMe nevrací roli");
});
