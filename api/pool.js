import { buildPool, renderText, checkToken } from '../lib/pool.mjs';
import { isAdmin, requireAdmin } from '../lib/auth.mjs';

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const isJson = url.searchParams.get('format') === 'json';
  if (isJson && !isAdmin(req) && !(process.env.POOL_TOKEN && checkToken(url.searchParams, req.headers))) {
    return requireAdmin(req, res); // JSON 含各源状态报告，只给管理员/token
  }
  if (!isJson && !checkToken(url.searchParams, req.headers)) {
    res.status(401).setHeader('content-type', 'text/plain; charset=utf-8');
    return res.end('# unauthorized: 需要 ?token= 或 Authorization: Bearer\n');
  }
  try {
    const pool = await buildPool(url.searchParams);
    const cacheSeconds = Number(process.env.CACHE_SECONDS || 1800);
    // 设了 token 就不进共享 CDN 缓存；没设则靠 Vercel 边缘缓存挡重复拉取
    res.setHeader('cache-control', process.env.POOL_TOKEN
      ? 'private, max-age=300'
      : `public, s-maxage=${cacheSeconds}, stale-while-revalidate=86400`);
    if (pool.entries.length === 0) {
      res.status(502).setHeader('content-type', 'text/plain; charset=utf-8');
      return res.end(renderText(pool) + '# 全部来源失败或被过滤为空，看 ?format=json 的 reports\n');
    }
    if (url.searchParams.get('format') === 'json') {
      res.status(200).setHeader('content-type', 'application/json; charset=utf-8');
      return res.end(JSON.stringify({
        generatedAt: new Date().toISOString(),
        count: pool.entries.length,
        totalBeforeLimit: pool.totalBeforeLimit,
        options: pool.opts,
        reports: pool.reports,
        entries: pool.entries.map(({ primary, ...e }) => e),
      }, null, 2));
    }
    res.status(200).setHeader('content-type', 'text/plain; charset=utf-8');
    return res.end(renderText(pool));
  } catch (e) {
    res.status(500).setHeader('content-type', 'text/plain; charset=utf-8');
    return res.end(`# error: ${e.message}\n`);
  }
}
