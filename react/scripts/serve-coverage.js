import { resolve } from 'path';

const PORT = 8081;
const coverageDir = resolve(import.meta.dir, '../coverage');

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
};

const server = Bun.serve({
  port: PORT,
  fetch(req) {
    const url = new URL(req.url);
    const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
    const filePath = `${coverageDir}${pathname}`;
    const file = Bun.file(filePath);
    const ext = pathname.slice(pathname.lastIndexOf('.'));
    const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
    return new Response(file, { headers: { 'Content-Type': contentType } });
  },
});

console.log(`Coverage report: http://localhost:${PORT}`);
Bun.spawn(['cmd', '/c', 'start', `http://localhost:${PORT}`]);
