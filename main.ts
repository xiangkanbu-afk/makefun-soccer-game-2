// Street Cup: Rooftop Derby — submission assembler.
// Copies game/ and screenshots/ into MAKEFUN_OUTPUT_DIR, then builds the
// dossier with the kit's buildDossier and writes it to output/dossier.json.
// Run: MAKEFUN_OUTPUT_DIR=out node main.ts
import { cp, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || 'out');

if (!process.env.MAKEFUN_OUTPUT_DIR) {
  console.warn('MAKEFUN_OUTPUT_DIR not set, defaulting to ./out');
}

// Dossier limits for this competition (see the entry brief).
const caps = {
  text_max_bytes: 163840, // game text block cap
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

async function stageGame() {
  await mkdir(outDir, { recursive: true });
  await cp(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  await cp(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

await stageGame();

const dossier = buildDossier(outDir, caps);
const dossierPath = join(outDir, 'output', 'dossier.json');
await mkdir(dirname(dossierPath), { recursive: true });
await writeFile(dossierPath, dossier);
console.log(`dossier written: ${dossierPath} (${dossier.length} bytes)`);
// Print a short digest so repeated runs can be compared byte-for-byte.
const { createHash } = await import('node:crypto');
console.log(`dossier sha256: ${createHash('sha256').update(dossier).digest('hex')}`);
