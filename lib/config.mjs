// 配置层：Blob config.json > 环境变量 > 默认值。
// 存 Blob 的字段只含可页面改的非凭据项；ADMIN_PASSWORD / POOL_TOKEN 仍在环境变量。
// stored 为 null（Blob 未连/无文件/读失败）时整体回落环境变量，行为与旧版一致。

import { GROUPS, enabledGroups as envEnabledGroups } from './pool.mjs';

export const CONFIG_FIELDS = ['enabledGroups', 'enabledSources', 'disabledSources', 'secretPath', 'cacheSeconds'];
const SECRET_RE = /^[A-Za-z0-9_-]{0,64}$/;
const RESERVED_PATHS = new Set(['api', 'pool', 'pool.txt', 'sources.json']);

function splitIds(v) {
  return (v || '').split(',').map((s) => s.trim()).filter(Boolean);
}
function cleanIds(v) {
  if (!Array.isArray(v)) return null;
  return [...new Set(v.filter((x) => typeof x === 'string' && x).map((x) => x.trim()).filter(Boolean))];
}
function clampCache(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return Math.min(Math.max(Math.round(n), 0), 86400);
}

// stored: Blob 里解析出的对象或 null。返回生效配置 + 每字段来源。
export function resolveConfig(env = process.env, stored = null) {
  const s = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : null;
  const sources = {};

  let groups = null;
  if (s) {
    const cleaned = cleanIds(s.enabledGroups);
    if (cleaned && cleaned.length) {
      const valid = cleaned.filter((g) => GROUPS[g]);
      if (valid.length) groups = valid;
    } else if (Array.isArray(s.enabledGroups) && s.enabledGroups.length === 0) {
      groups = []; // 页面明确全关
    }
  }
  if (groups) sources.enabledGroups = 'blob';
  else {
    groups = envEnabledGroups(env);
    sources.enabledGroups = (env.ENABLED_GROUPS || env.DISABLED_GROUPS) ? 'env' : 'default';
  }

  const pickIds = (field, envName) => {
    const cleaned = s ? cleanIds(s[field]) : null;
    if (cleaned && cleaned.length) { sources[field] = 'blob'; return cleaned; }
    const fromEnv = splitIds(env[envName]);
    if (fromEnv.length) { sources[field] = 'env'; return fromEnv; }
    sources[field] = 'default';
    return null;
  };
  const enabledSources = pickIds('enabledSources', 'ENABLED_SOURCES');
  const disabledSources = pickIds('disabledSources', 'DISABLED_SOURCES');

  let secretPath;
  if (s && typeof s.secretPath === 'string' && SECRET_RE.test(s.secretPath.trim())) {
    secretPath = s.secretPath.trim();
    sources.secretPath = 'blob';
  } else {
    secretPath = String(env.POOL_SECRET_PATH || '').replace(/^\/+|\/+$/g, '');
    sources.secretPath = env.POOL_SECRET_PATH ? 'env' : 'default';
  }

  let cacheSeconds = s ? clampCache(s.cacheSeconds) : null;
  if (cacheSeconds !== null && s && s.cacheSeconds !== undefined && s.cacheSeconds !== null) {
    sources.cacheSeconds = 'blob';
  } else {
    cacheSeconds = clampCache(env.CACHE_SECONDS);
    if (cacheSeconds !== null) sources.cacheSeconds = 'env';
    else { cacheSeconds = 1800; sources.cacheSeconds = 'default'; }
  }

  const overall = s ? 'blob'
    : Object.values(sources).includes('env') ? 'env' : 'default';
  return {
    enabledGroups: groups, enabledSources, disabledSources, secretPath, cacheSeconds,
    sources, source: overall, stored: s,
  };
}

// 校验页面提交的配置（合并后的完整 stored 对象）。knownSourceIds 为来源目录 id 集。
// 返回规范化后的 stored 对象（null 字段剔除，表示回落环境变量）；非法时抛 Error。
export function validateStoredConfig(input, knownSourceIds = null) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('配置必须是 JSON 对象');
  }
  const out = {};
  for (const key of Object.keys(input)) {
    if (!CONFIG_FIELDS.includes(key)) throw new Error(`未知配置字段：${key}`);
  }
  if (input.enabledGroups !== undefined && input.enabledGroups !== null) {
    const ids = cleanIds(input.enabledGroups);
    if (!ids) throw new Error('enabledGroups 必须是字符串数组');
    const bad = ids.filter((g) => !GROUPS[g]);
    if (bad.length) throw new Error(`未知组：${bad.join(', ')}（可用：${Object.keys(GROUPS).join(', ')}）`);
    out.enabledGroups = ids;
  }
  for (const field of ['enabledSources', 'disabledSources']) {
    if (input[field] === undefined || input[field] === null) continue;
    const ids = cleanIds(input[field]);
    if (!ids) throw new Error(`${field} 必须是字符串数组`);
    if (knownSourceIds) {
      const bad = ids.filter((id) => !knownSourceIds.has(id));
      if (bad.length) throw new Error(`未知来源：${bad.join(', ')}`);
    }
    if (ids.length) out[field] = ids; // 空数组 = 未设置，回落环境变量/默认
  }
  if (input.secretPath !== undefined && input.secretPath !== null) {
    if (typeof input.secretPath !== 'string') throw new Error('secretPath 必须是字符串');
    const v = input.secretPath.trim().replace(/^\/+|\/+$/g, '');
    if (!SECRET_RE.test(v)) throw new Error('secretPath 只能是字母、数字、-、_，最长 64 字符（单段路径）');
    if (RESERVED_PATHS.has(v)) throw new Error(`secretPath 不能用保留路径：${v}`);
    out.secretPath = v; // 空串 = 明确不用随机路径（覆盖环境变量）
  }
  if (input.cacheSeconds !== undefined && input.cacheSeconds !== null) {
    const n = clampCache(input.cacheSeconds);
    if (n === null || Number(input.cacheSeconds) !== n) {
      throw new Error('cacheSeconds 必须是 0–86400 的整数');
    }
    out.cacheSeconds = n;
  }
  return out;
}
