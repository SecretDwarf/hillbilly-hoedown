import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { ownerOf, ownershipConflicts, validateHandoff } from "../tools/demo-sprint/ownership.mjs";

test("launcher, routing, home progress and shared scoring have one integration owner", () => {
  for (const [path, seam] of [
    ["tools/windows-playtest/server.mjs", "launcher"],
    ["dist/art-prototype/lobby/ranch-directory.mjs", "ranch routing"],
    ["dist/art-prototype/homestead/progress.mjs", "home state and receipts"],
    ["dist/field-games/ferry.js", "shared scoring and engines"],
  ]) assert.deepEqual(ownerOf(path), { owner: "Harvey", seam });
});
test("canonical game paths isolate map, rules, art, camera and entry", () => {
  for (const game of ["G01", "G24", "G44"]) {
    for (const seam of ["map", "rules", "art", "camera", "entry"]) {
      assert.deepEqual(ownerOf(`dist/art-prototype/games/${game}/${seam}/unit.mjs`), { owner: game, seam });
    }
  }
  assert.equal(ownerOf("dist/art-prototype/games/G45/rules/unit.mjs").owner, "Harvey");
});
test("overlapping active paths route to integration, not two lanes", () => {
  const a = "dist/art-prototype/lobby/ranch-directory.mjs";
  const b = "dist/art-prototype/games/G02/map/spawn.mjs";
  assert.deepEqual(ownershipConflicts([
    { ticket: "G01-LINK.01", allowedPaths: [a, a] },
    { ticket: "G02-MAP.01", allowedPaths: [b] },
    { ticket: "G02-LINK.01", allowedPaths: [a] },
  ]), [{ path: a, tickets: ["G01-LINK.01", "G02-LINK.01"], routeTo: "Harvey" }]);
});
const baseSHA = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const sample = {
  ticket: "G24-MAP.01", branch: "dot/sprint-example", baseSHA,
  allowedPaths: ["dist/art-prototype/creek-venue/venue.mjs"], stopCondition: "Stop at one collision pass",
};
test("handoff requires a resolvable base and a separate working branch", () => {
  assert.deepEqual(validateHandoff(sample), { ok: true, spill: [] });
  assert.throws(() => validateHandoff({ ...sample, baseSHA: "deadbeef" }));
  assert.throws(() => validateHandoff({ ...sample, branch: "dot/joinable-ranch-map" }));
});
test("handoff requires explicit stop and reports precise paths outside ownership", () => {
  assert.throws(() => validateHandoff({ ...sample, stopCondition: "" }));
  assert.deepEqual(validateHandoff(sample, {
    changedPaths: [...sample.allowedPaths, "dist/field-games/ferry.js"],
  }), { ok: false, spill: ["dist/field-games/ferry.js"] });
});
