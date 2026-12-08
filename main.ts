// GOLDEN BOOT DERBY — make.fun entry program (Node 22, standard library only).
//
// It hands in this directory's game/ (plain static files a desktop browser
// loads offline: game/index.html and its inline canvas game, no library and
// no network request) and screenshots/ (4 JPEG renders of the game itself,
// the first by name the cover). It copies both into the output directory and
// writes output/dossier.json, the summary the judge reads, with the vendored
// make.fun library (vendor/makefun-game.ts).
//
// Run it from outside the grader's container with MAKEFUN_OUTPUT_DIR:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader sets MAKEFUN_OUTPUT_DIR to /output itself.

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The repository this file lives in, whatever the working directory is.
const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (from this bounty's gate): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of
// game files in all, or a path under game/ over 1000 bytes: game/ counts
// beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Make a previous run's output writable again (cpSync preserves the repo's modes, so a read-only repo leaves read-only copies behind). Best effort: a failure here is not fatal. */
function makeWritable(path: string): void {
  let st;
  try {
    st = lstatSync(path);
  } catch {
    return;
  }
  if (st.isDirectory()) {
    for (const entry of readdirSync(path)) makeWritable(join(path, entry));
    try { chmodSync(path, 0o755); } catch { /* best effort */ }
  } else {
    try { chmodSync(path, 0o644); } catch { /* best effort */ }
  }
}

function clearOutputSlot(outDir: string): void {
  // Never remove the output directory itself: the grader owns it and may
  // have mounted it. Only clear the slots this program fills, inside it.
  mkdirSync(outDir, { recursive: true });
  for (const slot of ['game', 'screenshots', 'dossier.json']) {
    const target = join(outDir, slot);
    if (existsSync(target)) {
      makeWritable(target);
      rmSync(target, { recursive: true, force: true });
    }
  }
}

function main(): void {
  clearOutputSlot(outDir);
  cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoDir, 'screenshots'))) {
    cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log(`main.ts: wrote ${join(outDir, 'dossier.json')}`);
}

main();
