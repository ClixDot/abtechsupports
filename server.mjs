// Static file server, Node built-ins only.
//   npm run dev    local preview on http://localhost:5500, this computer only, no caching
//   npm start      hosting (Coolify etc.): listens on all interfaces, port from PORT or 3000
import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const hosted = process.argv.includes('--hosted');
const port = Number(process.env.PORT) || (hosted ? 3000 : 5500);
const host = hosted ? '0.0.0.0' : '127.0.0.1';
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ico': 'image/x-icon',
};

const server = http.createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = path.join(root, url.endsWith('/') ? url + 'index.html' : url);
    const type = types[path.extname(file).toLowerCase()];
    if (!file.startsWith(root + path.sep) || !type || !(await stat(file)).isFile()) throw new Error('not found');
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': hosted ? 'public, max-age=300' : 'no-store' });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 - not found (PHP pages and admin/ only work on the live server)');
  }
});
server.on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${port} is already in use.` : e.message);
  process.exit(1);
});
server.listen(port, host, () => console.log(`AB Tech Supports: http://${hosted ? host : 'localhost'}:${port}`));
