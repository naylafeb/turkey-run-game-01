// Gobble Dash — the hand-in program for turkey-run-game-01 (Node 22, stdlib only).
//
// It copies this repository's game/ and screenshots/ into the output directory
// (the grader's /output, or MAKEFUN_OUTPUT_DIR when run locally) and writes
// /output/dossier.json with buildDossier from the vendored make.fun library.
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Both runs must write byte-identical output; the gate rebuilds the dossier
// from the same game/ and screenshots/ and compares it byte for byte.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the gate enforces on this bounty: the dossier text cap shapes the
// bytes, the rest refuse an entry the scorer would refuse outright.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
}

try {
  handIn();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// Revision: after a successful hand-in, print a one-line summary so a local
// run shows what was written without opening the output directory.
import { statSync } from 'node:fs';

if (!process.exitCode) {
  const dossierBytes = statSync(join(outputDir, 'dossier.json')).size;
  console.log(`Gobble Dash handed in: game/ + screenshots/ copied, dossier.json ${dossierBytes} bytes.`);
}
