// Mothlight Market — hand-in program.
// Copies game/ and screenshots/ into the output directory and writes the
// dossier the judge reads, using the kit's own buildDossier library.
import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name: string): void {
  cpSync(join(repoRoot, name), join(outputDir, name), { recursive: true });
}

function describeTree(name: string): string {
  const entries = readdirSync(join(repoRoot, name), { recursive: true }) as string[];
  const files = entries.filter((entry) => statSync(join(repoRoot, name, entry)).isFile());
  const bytes = files.reduce((sum, entry) => sum + statSync(join(repoRoot, name, entry)).size, 0);
  return name + '/ (' + files.length + ' files, ' + bytes + ' bytes)';
}

mkdirSync(outputDir, { recursive: true });
copyTree('game');
copyTree('screenshots');
console.log('Copied ' + describeTree('game') + ' and ' + describeTree('screenshots') + '.');

const dossier = buildDossier(outputDir, {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('Mothlight Market handed in: game/, screenshots/ and dossier.json written to ' + outputDir);
