import { buildPool, renderText, checkToken, GROUPS, groupEnabled, checkSecret, secretPath } from '../lib/pool.mjs';
import { isAdmin, requireAdmin } from '../lib/auth.mjs';
import { loadResolvedConfig } from '../lib/blob.mjs';

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const cfg = await loadResolvedConfig();
  // 随机路径：设了 secretPath（管理页/POOL_SECRET_PATH）后裸 /pool/*.txt 与 /api/pool 一律 404，
  // 只有 /<随机>/pool/*.txt（rewrite 带 secret 参数）可达；管理员 JSON 预览豁免。
  if (secretPath(process.env, cfg) && !checkSecret(url.searchParams.get('secret') || '', process.env, cfg) && !isAdmin(req)) {
    res.status(404).setHeader('content-type', 'text/plain; charset=utf-8');
    return res.end('# not found\n');
  }
  const isJson = url.searchParams.get('format') === 'json';
  if (isJson && !isAdmin(req) && !(process.env.POOL_TOKEN && checkToken(url.searchParams, req.headers))) {
    return requireAdmin(req, res); // JSON 含各源状态报告，只给管理员/token
  }
  // 按用途启用：分组池（及等价 preset）未启用时直接 404，不拉来源；
  // 管理员 JSON 预览不受限，方便启用前先看数据。sources= 显式自定义组合也不受限。
  const groupParam = url.searchParams.get('group');
  const presetParam = url.searchParams.get('preset');
  const group = groupParam || (['ipv6', 'relay', 'warp', 'domains', 'jpkr', 'vps789'].includes(presetParam) ? presetParam : 'ipv4');
  if (groupParam && !GROUPS[groupParam]) {
    res.status(404).setHeader('content-type', 'text/plain; charset=utf-8');
    return res.end(`# unknown group: ${groupParam}，可用组：${Object.keys(GROUPS).join(', ')}\n`);
  }
  if (!isJson && !url.searchParams.get('sources') && GROUPS[group] && !groupEnabled(group, process.env, cfg)) {
    res.status(404).setHeader('content-type', 'text/plain; charset=utf-8');
    return res.end(`# group disabled: ${group} 池未启用（用途：${GROUPS[group].purpose}）。在管理页打开本池开关即可（保存到 Blob）。\n`);
  }
  if (!isJson && !checkToken(url.searchParams, req.headers)) {
    res.status(401).setHeader('content-type', 'text/plain; charset=utf-8');
    return res.end('# unauthorized: 需要 ?token= 或 Authorization: Bearer\n');
  }
  try {
    const pool = await buildPool(url.searchParams, { cfg });
    const cacheSeconds = cfg.cacheSeconds;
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
