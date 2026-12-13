import { readFile } from 'node:fs/promises';
import { requireAdmin } from '../lib/auth.mjs';

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  const html = await readFile(new URL('../lib/admin.html', import.meta.url), 'utf8');
  res.status(200)
    .setHeader('content-type', 'text/html; charset=utf-8')
    .setHeader('cache-control', 'private, no-store');
  res.end(html);
}
