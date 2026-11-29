// Turkey Run — the entrypoint (Node 22, standard library only).
//
// The game is plain static files under game/ (game/index.html plus its ES
// modules, no library, no network request) and 4 screenshots under
// screenshots/ (the first by name is the cover). This program hands the
// entry in: it copies game/ and screenshots/ beside this file into the
// output directory and writes dossier.json there, the summary the judge
// reads, built with the kit's vendored make.fun library.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The scorer's caps, from the competition's gate: the dossier must be built
// with these exact limits, because the gate rebuilds it from /output with
// its own copy of the library and compares the two byte for byte.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
// The grader's repository is read-only, so cpSync hands /output read-only
// copies; make them writable, so nothing downstream trips on a read-only
// file it needs to overwrite. Contents are untouched, so the dossier the
// gate rebuilds from /output is byte for byte the same.
const makeWritable = (dir: string): void => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) makeWritable(p);
    else chmodSync(p, 0o644);
  }
  chmodSync(dir, 0o755);
};
makeWritable(join(out, 'game'));
if (existsSync(join(out, 'screenshots'))) makeWritable(join(out, 'screenshots'));
writeFileSync(join(out, 'dossier.json'), buildDossier(out, DOSSIER_CAPS));

// Say what was handed in, so a local run shows the entry is complete: the
// dossier's schema and image count, and the screenshots that were copied.
// This only reads back what was just written; it changes nothing in /output.
const dossier = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8'));
const shotNames = existsSync(join(out, 'screenshots'))
  ? readdirSync(join(out, 'screenshots')).sort()
  : [];
const gameFiles = readdirSync(join(out, 'game'), { recursive: true });
console.log(
  `Turkey Run handed in: ${gameFiles.length} game entries, ` +
  `${dossier.images.length} dossier images (${shotNames.join(', ')}), ` +
  `dossier ${dossier.schema}.`,
);
