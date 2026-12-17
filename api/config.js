// 配置读写接口（Basic Auth）：GET 看生效配置与来源，POST 合并保存到 Blob config.json。
// POST 传部分字段即可；字段传 null 表示清除该项、回落环境变量/默认值。
import { requireAdmin } from '../lib/auth.mjs';
import { loadResolvedConfig, loadStoredConfig, saveStoredConfig } from '../lib/blob.mjs';
import { validateStoredConfig } from '../lib/config.mjs';
import { allSources } from '../lib/pool.mjs';

function send(res, status, obj) {
  res.status(status)
    .setHeader('content-type', 'application/json; charset=utf-8')
    .setHeader('cache-control', 'private, no-store');
  res.end(JSON.stringify(obj, null, 2));
}

function publicView(cfg) {
  const { stored, ...rest } = cfg;
  return { ...rest, stored };
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 64 * 1024) throw new Error('请求体过大');
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  try {
    if (req.method === 'GET') {
      return send(res, 200, publicView(await loadResolvedConfig()));
    }
    if (req.method !== 'POST') return send(res, 405, { error: '只支持 GET/POST' });
    const patch = await readBody(req);
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      return send(res, 400, { error: '请求体必须是 JSON 对象' });
    }
    const current = (await loadStoredConfig({ fresh: true })) || {};
    const merged = { ...current };
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) delete merged[k];
      else merged[k] = v;
    }
    const known = new Set(allSources().map((s) => s.id));
    let validated;
    try {
      validated = validateStoredConfig(merged, known);
    } catch (e) {
      return send(res, 400, { error: e.message });
    }
    const cfg = await saveStoredConfig(validated);
    return send(res, 200, { ok: true, ...publicView(cfg) });
  } catch (e) {
    return send(res, 500, { error: `保存失败：${e.message}` });
  }
}
