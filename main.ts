import { cpSync, existsSync, lstatSync, mkdirSync, openSync, closeSync, readSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
} satisfies DossierCaps;

function checkGame(directory: string, reasons: string[]) {
  if (!existsSync(directory) || !lstatSync(directory).isDirectory()) {
    reasons.push('game/ is missing or is not a directory');
    return;
  }

  let entries = 0;
  let bytes = 0;
  function visit(relative: string) {
    for (const name of readdirSync(join(directory, relative)).sort()) {
      const path = relative ? relative + '/' + name : name;
      const size = Buffer.byteLength(path);
      if (size > caps.game_path_max_bytes) reasons.push('game/' + path + ' has a path of ' + size + ' bytes');
      const info = lstatSync(join(directory, path));
      entries++;
      if (info.isDirectory()) visit(path);
      else if (info.isFile()) bytes += info.size;
      else reasons.push('game/' + path + ' is neither a regular file nor a directory');
    }
  }
  visit('');
  if (entries > caps.game_max_files) reasons.push('game/ has ' + entries + ' entries; maximum is ' + caps.game_max_files);
  if (bytes > caps.game_max_bytes) reasons.push('game/ uses ' + bytes + ' bytes; maximum is ' + caps.game_max_bytes);
  const page = lstatSync(join(directory, 'index.html'), { throwIfNoEntry: false });
  if (!page?.isFile()) reasons.push('game/index.html is missing or is not a regular file');
  else if (page.size > INDEX_HTML_MAX_BYTES) reasons.push('game/index.html exceeds 1 MiB');
}

function checkImages(directory: string, reasons: string[]) {
  if (!existsSync(directory) || !lstatSync(directory).isDirectory()) {
    reasons.push('screenshots/ is missing or is not a directory');
    return;
  }
  const files = readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.isFile() && !entry.name.startsWith('.'))
    .map(entry => entry.name)
    .sort();
  if (!files.length) reasons.push('screenshots/ contains no images');
  if (files.length > caps.screenshots.max) reasons.push('screenshots/ contains ' + files.length + ' images; maximum is 4');
  for (const name of files) {
    const relative = 'screenshots/' + name;
    const path = join(directory, name);
    const { size } = lstatSync(path);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) reasons.push(relative + ' has an invalid name');
    if (size > caps.screenshots.max_bytes) reasons.push(relative + ' exceeds 256 KiB (' + size + ' bytes)');
    const signature = Buffer.alloc(Math.min(size, 8));
    const handle = openSync(path, 'r');
    try {
      readSync(handle, signature, 0, signature.length, 0);
    } finally {
      closeSync(handle);
    }
    const png = signature.toString('hex') === '89504e470d0a1a0a';
    const jpeg = signature.subarray(0, 3).toString('hex') === 'ffd8ff';
    if (!png && !jpeg) reasons.push(relative + ' is neither a PNG nor a JPEG');
  }
}

try {
  mkdirSync(output, { recursive: true });
  for (const name of ['game', 'screenshots']) {
    const from = join(source, name);
    if (existsSync(from)) cpSync(from, join(output, name), { recursive: true, verbatimSymlinks: true });
  }
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log('Wordforge dossier written (' + dossier.byteLength + ' bytes)');
} catch (error) {
  const reasons: string[] = [];
  for (const [name, inspect] of [['game', checkGame], ['screenshots', checkImages]] as const) {
    try {
      inspect(join(output, name), reasons);
    } catch (inspectionError) {
      reasons.push('Could not finish inspecting ' + name + '/: ' + String(inspectionError));
    }
  }
  for (const reason of reasons) console.error(reason);
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
