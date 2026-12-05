import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { port: { type: 'string', short: 'p', default: '8080' } } });
const port = Number(values.port);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Choose a port from 1 to 65535');
const root = await realpath(join(import.meta.dirname, 'game'));
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
};

function inside(path: string): boolean {
  const fromRoot = relative(root, path);
  return fromRoot !== '..' && !fromRoot.startsWith('..' + sep) && !isAbsolute(fromRoot);
}

createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  const reject = (status: number, message: string) => {
    response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(message);
  };
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    return reject(405, 'Method not allowed');
  }
  try {
    const location = decodeURIComponent((request.url ?? '/').split('?')[0]);
    if (!location.startsWith('/') || location.split(/[\\/]/).includes('..')) {
      return reject(403, 'Outside game directory');
    }
    const candidate = resolve(root, '.' + (location === '/' ? '/index.html' : location));
    if (!inside(candidate)) return reject(403, 'Outside game directory');
    const file = await realpath(candidate);
    if (!inside(file)) return reject(403, 'Outside game directory');
    const info = await stat(file);
    if (!info.isFile()) return reject(404, 'File not found');
    response.writeHead(200, {
      'Content-Type': types[extname(file).toLowerCase()] ?? 'application/octet-stream',
      'Content-Length': info.size,
    });
    if (request.method === 'HEAD') return response.end();
    const stream = createReadStream(file);
    stream.on('error', () => response.destroy());
    response.on('close', () => stream.destroy());
    stream.pipe(response);
  } catch (error) {
    if (error instanceof URIError) return reject(400, 'Invalid URL');
    reject(404, 'File not found');
  }
}).on('error', error => {
  console.error(error.message);
  process.exitCode = 1;
}).listen(port, '127.0.0.1', () => console.log(`Wordforge at http://127.0.0.1:${port}`));
