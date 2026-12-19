import { execFileSync } from "node:child_process";

// Existing cross-game surfaces stay with integration until a handoff explicitly leases exact paths.
const shared = [
  ["launcher", /^(?:tools\/windows-playtest\/|dist\/art-prototype\/showcase\/)/],
  ["ranch routing", /^dist\/art-prototype\/lobby\//],
  ["home state and receipts", /^dist\/art-prototype\/(?:homestead|homestead-effects|ranch-mastery|ranch-builder|course-workshop)\//],
  ["shared scoring and engines", /^dist\/field-games\//],
  ["sprint ledger", /^docs\/first-demo-run-ledger\.md$/],
];
const gameSeams = new Set(["map", "rules", "art", "camera", "entry"]);
function repoPath(path) {
  if (typeof path !== "string" || path.includes("\\") || path.startsWith("/") ||
      path.split("/").some(part => !part || part === "." || part === "..")) throw new Error("Expected a canonical repository path");
  return path;
}
export function ownerOf(path) {
  const p = repoPath(path);
  const seam = shared.find(([, pattern]) => pattern.test(p));
  if (seam) return { owner: "Harvey", seam: seam[0] };
  const game = /^(?:dist\/art-prototype\/games|tests\/demo-games)\/(G\d{2})\/([a-z]+)\//.exec(p);
  if (game && Number(game[1].slice(1)) >= 1 && Number(game[1].slice(1)) <= 44 && gameSeams.has(game[2])) {
    return { owner: game[1], seam: game[2] };
  }
  return { owner: "Harvey", seam: "existing or unassigned" };
}
export function ownershipConflicts(handoffs) {
  const claims = new Map();
  const conflicts = [];
  for (const { ticket, allowedPaths } of handoffs) {
    for (const raw of new Set(allowedPaths)) {
      const path = repoPath(raw);
      const prior = claims.get(path);
      if (prior && prior !== ticket) conflicts.push({ path, tickets: [prior, ticket], routeTo: "Harvey" });
      else claims.set(path, ticket);
    }
  }
  return conflicts;
}
export function validateHandoff(handoff, { cwd = process.cwd(), changedPaths = [] } = {}) {
  const { ticket, branch, baseSHA, allowedPaths, stopCondition } = handoff;
  if (!ticket || typeof branch !== "string" || !branch.startsWith("dot/") || branch === "dot/joinable-ranch-map") {
    throw new Error("Use a separate dot candidate branch");
  }
  if (!/^[a-f0-9]{40}$/.test(baseSHA || "")) throw new Error("Pin the full base commit SHA");
  execFileSync("git", ["cat-file", "-e", baseSHA + "^{commit}"], { cwd, stdio: "ignore" });
  if (!Array.isArray(allowedPaths) || !allowedPaths.length || typeof stopCondition !== "string" || !stopCondition.trim()) {
    throw new Error("Name exact paths and a stop condition");
  }
  const allowed = new Set(allowedPaths.map(repoPath));
  const spill = [...new Set(changedPaths.map(repoPath))].filter(path => !allowed.has(path));
  return { ok: spill.length === 0, spill };
}
