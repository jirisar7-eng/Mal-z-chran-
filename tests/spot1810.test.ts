import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SPOT_DANGER_SCENES } from "../src/data/spotDanger185";
import { spotImage } from "../src/data/spotDangerChoices";

const root = process.cwd();

test("1.18.12 Najdi nebezpečí: obrázek podle prostředí, bez značek v mřížce", () => {
  const byId = Object.fromEntries(SPOT_DANGER_SCENES.map((s) => [s.id, spotImage(s)]));
  assert.ok(!byId.N01.includes("popalenina"), "N01 kuchyně není dřez");
  assert.ok(!byId.N06.includes("pozar"), "N06 obývák není exteriér domu");
  assert.ok(byId.N06.includes("rodic-neni-doma"));
  assert.ok(byId.N17.includes("zlomenina"), "N17 kolo");
  assert.ok(byId.N25.includes("tonuti") && byId.N30.includes("tonuti"));
  if (process.env.MZ_CI_BEZ_BINAREK === "1") {
    // CI z čistého repa: binární webp nejsou v repozitáři
    // (REPRODUKOVATELNY-BUILD.md), existence obrázků se tu neověřuje.
    console.log("POZNÁMKA CI: přeskočena kontrola existence webp obrázků (binárky mimo repo).");
  } else {
    for (const scene of SPOT_DANGER_SCENES) {
      assert.ok(existsSync(join(root, "public", spotImage(scene))), scene.id);
    }
  }
  const detail = readFileSync(join(root, "src/components/learning/SpotDangerDetail.tsx"), "utf8");
  assert.ok(!detail.includes("spot-dot"), "žádné klikací značky");
  assert.ok(detail.includes("Obrázek ukazuje prostředí"));
  assert.ok(!detail.includes("{scene.illustration}"), "popis scény se nevydává za obrázek");
});
