import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function listRefusals(output: string): string[] {
  const issues: string[] = [];
  const game = join(output, 'game');
  const shots = join(output, 'screenshots');
  let entries = 0;
  let totalBytes = 0;

  function inspect(folder: string, prefix = '') {
    for (const name of readdirSync(folder).sort()) {
      const relative = prefix + name;
      const path = join(folder, name);
      const stat = lstatSync(path);
      entries++;
      const pathBytes = Buffer.byteLength(relative);
      if (pathBytes > caps.game_path_max_bytes) {
        issues.push(`game/${relative} has a ${pathBytes}-byte path (limit ${caps.game_path_max_bytes})`);
      }
      if (stat.isDirectory()) inspect(path, relative + '/');
      else if (stat.isFile()) totalBytes += stat.size;
      else issues.push(`game/${relative} is neither a plain file nor a directory`);
    }
  }

  if (!existsSync(game) || !lstatSync(game).isDirectory()) {
    issues.push('game/ is missing or is not a directory');
  } else {
    inspect(game);
    if (entries > caps.game_max_files) issues.push(`game/ has ${entries} entries (limit ${caps.game_max_files})`);
    if (totalBytes > caps.game_max_bytes) issues.push(`game/ uses ${totalBytes} bytes (limit ${caps.game_max_bytes})`);
    const page = join(game, 'index.html');
    if (!existsSync(page) || !lstatSync(page).isFile()) issues.push('game/index.html is missing or is not a plain file');
    else if (lstatSync(page).size > 1048576) issues.push('game/index.html exceeds 1 MiB');
  }

  if (!existsSync(shots) || !lstatSync(shots).isDirectory()) {
    issues.push('screenshots/ is missing or is not a directory');
    return issues;
  }

  const images = readdirSync(shots, { withFileTypes: true })
    .filter(item => item.isFile() && !item.name.startsWith('.'))
    .map(item => item.name).sort();
  if (images.length < 3 || images.length > caps.screenshots.max) {
    issues.push(`screenshots/ holds ${images.length} images (expected 3 or 4)`);
  }
  const png = Buffer.from('89504e470d0a1a0a', 'hex');
  const jpeg = Buffer.from('ffd8ff', 'hex');
  for (const name of images) {
    const path = join(shots, name);
    const size = lstatSync(path).size;
    if (!/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$/.test(name)) {
      issues.push(`screenshots/${name} has an invalid filename`);
    }
    if (size > caps.screenshots.max_bytes) {
      issues.push(`screenshots/${name} is ${size} bytes (limit ${caps.screenshots.max_bytes})`);
    }
    // The signature fits in eight bytes even when the image exceeds the cap.
    const header = Buffer.alloc(png.length);
    const file = openSync(path, 'r');
    let bytes: Buffer;
    try {
      bytes = header.subarray(0, readSync(file, header, 0, header.length, 0));
    } finally {
      closeSync(file);
    }
    if (!bytes.subarray(0, png.length).equals(png) && !bytes.subarray(0, jpeg.length).equals(jpeg)) {
      issues.push(`screenshots/${name} has neither a PNG nor a JPEG signature`);
    }
  }
  return issues;
}

const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
try {
  mkdirSync(destination, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    const source = join(import.meta.dirname, folder);
    if (existsSync(source)) cpSync(source, join(destination, folder), { recursive: true });
  }
  const dossier = buildDossier(destination, caps);
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log(`Wrote dossier.json (${dossier.byteLength} bytes)`);
} catch (error) {
  try {
    for (const issue of listRefusals(destination)) console.error(issue);
  } catch (diagnosticError) {
    console.error('Unable to inspect the output:', diagnosticError);
  }
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
