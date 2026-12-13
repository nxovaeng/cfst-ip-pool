// 本地预览：node scripts/dev.mjs [port]（模拟 Vercel 的 /api + public + rewrites）
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import pool from '../api/pool.js';
import sources from '../api/sources.js';
import health from '../api/health.js';

const routes = { '/api/pool': pool, '/pool.txt': pool, '/api/sources': sources, '/sources.json': sources, '/api/health': health };
const port = Number(process.argv[2] || 8787);

createServer(async (req, res) => {
  res.status = (code) => { res.statusCode = code; return res; };
  const path = new URL(req.url, 'http://localhost').pathname;
  if (routes[path]) return routes[path](req, res);
  if (path === '/' || path === '/index.html') {
    res.setHeader('content-type', 'text/html; charset=utf-8');
    return res.end(await readFile(new URL('../public/index.html', import.meta.url)));
  }
  res.statusCode = 404;
  res.end('not found');
}).listen(port, () => console.log(`http://127.0.0.1:${port}/  pool: http://127.0.0.1:${port}/pool.txt`));
