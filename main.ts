// Sundew Hollow's entry program: it copies the playable game and its screenshots
// beside itself into the output directory (MAKEFUN_OUTPUT_DIR, or /output in the
// grader) and writes dossier.json there with the vendored make.fun library.
//
//   node main.ts
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node 22, standard library only: no build step, no dependencies to install.

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(output, 'game');
const shotsDir = join(output, 'screenshots');
const dossierPath = join(output, 'dossier.json');

// The scorer's caps (its gate.json): the text cap shapes the dossier's bytes; the
// rest only refuse an entry the scorer would refuse. game/ counts beside its
// screenshots and dossier.json in the grader's 1000 entries, hence 993.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(output, { recursive: true });
rmSync(gameDir, { recursive: true, force: true });
rmSync(shotsDir, { recursive: true, force: true });
cpSync(join(here, 'game'), gameDir, { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), shotsDir, { recursive: true });

try {
  const dossier = buildDossier(output, caps);
  writeFileSync(dossierPath, dossier);
  const parsed = JSON.parse(readFileSync(dossierPath, 'utf8')) as { text: string; images: unknown[] };
  const textBytes = Buffer.byteLength(parsed.text, 'utf8');
  console.log(`wrote ${dossierPath}`);
  console.log(`  ${dossier.length} bytes, ${parsed.images.length} screenshots, ${textBytes} bytes of source text`);
  console.log(`  ${output} holds game/, screenshots/ and dossier.json`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  if (err.limit !== null) console.error(`  the cap that refused: ${err.limit}`);
  process.exitCode = 1;
}
