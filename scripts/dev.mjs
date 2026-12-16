// 本地预览：node scripts/dev.mjs [port]（模拟 Vercel 的 /api + public + rewrites）
import { createServer } from 'node:http';
import pool from '../api/pool.js';
import sources from '../api/sources.js';
import health from '../api/health.js';
import admin from '../api/admin.js';

const routes = { '/api/pool': pool, '/pool.txt': pool, '/api/sources': sources, '/sources.json': sources, '/api/health': health, '/': admin, '/index.html': admin };
const groupRe = /^(?:\/([^/]+))?\/pool\/(ipv4|ipv6|jpkr|relay|warp|domains)\.txt$/;
const port = Number(process.argv[2] || 8787);

createServer(async (req, res) => {
  res.status = (code) => { res.statusCode = code; return res; };
  const u = new URL(req.url, 'http://localhost');
  const path = u.pathname;
  const g = path.match(groupRe);
  if (g) { u.searchParams.set('group', g[2]); if (g[1]) u.searchParams.set('secret', g[1]); req.url = u.pathname + u.search; return pool(req, res); }
  if (routes[path]) return routes[path](req, res);
  res.statusCode = 404;
  res.end('not found');
}).listen(port, () => console.log(`http://127.0.0.1:${port}/  pool: http://127.0.0.1:${port}/pool.txt`));
