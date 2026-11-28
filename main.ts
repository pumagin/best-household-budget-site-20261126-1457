// Hearth Ledger — the hand-in program for the household budget site.
// Node 22, standard library only. It takes the repository beside this file
// (app/ with the static site, screenshots/ with the renders) and lays out
// /output for the grader: the same two folders plus dossier.json, the
// summary the judge reads, written by the vendored make.fun library.
// The vendor copy must stay untouched: the scorer rebuilds the dossier
// with its own copy and expects byte-identical output.
// Run locally as:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");

// Start from an empty output folder so a stale file can never survive.
// Empty the folder's contents instead of removing the folder itself: the
// grader mounts /output as a volume, and removing a mount point fails.
mkdirSync(outputDir, { recursive: true });
for (const name of readdirSync(outputDir)) {
  rmSync(join(outputDir, name), { recursive: true, force: true });
}
cpSync(appDir, join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
}

// Caps mirror the gate: 160 KiB of dossier text, at most 4 screenshots of
// 256 KiB each, app/ under 993 files and 16 MiB.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
