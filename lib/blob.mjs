// Blob 配置读写：private store 里的 config.json。
// 读取加 30s 实例内缓存压 Blob 简单操作数（Hobby 1 万次/月）；保存后本实例立即失效，
// 其他实例最长约 90s 后生效（Blob CDN 缓存下限 60s + 实例缓存 30s，线上实测约 1–2.5 分钟）。Blob 未连/无文件/读失败一律回落环境变量，不挂池子。

import { resolveConfig } from './config.mjs';

export const CONFIG_PATHNAME = 'config.json';
export const CONFIG_CACHE_MS = 30_000;

export function blobConnected(env = process.env) {
  return Boolean(env.BLOB_READ_WRITE_TOKEN || env.BLOB_STORE_ID);
}

async function defaultImpl() {
  return import('@vercel/blob');
}

// impl 可注入 mock（{get, put}），测试不打真 store。
export function createConfigStore({ env = process.env, impl = null, ttlMs = CONFIG_CACHE_MS, now = () => Date.now() } = {}) {
  let cache = null; // {at, stored}
  let inflight = null;

  async function readStored() {
    if (!blobConnected(env) && !impl) return null;
    const blob = impl || await defaultImpl();
    const result = await blob.get(CONFIG_PATHNAME, { access: 'private' });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    const text = await new Response(result.stream).text();
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  }

  async function loadStored({ fresh = false } = {}) {
    if (!fresh && cache && now() - cache.at < ttlMs) return cache.stored;
    if (!fresh && inflight) return inflight;
    inflight = (async () => {
      try {
        const stored = await readStored();
        cache = { at: now(), stored };
        return stored;
      } catch {
        // 读失败回落环境变量；失败结果也缓存一个周期，避免每次请求都打 Blob
        cache = { at: now(), stored: null };
        return null;
      } finally {
        inflight = null;
      }
    })();
    return inflight;
  }

  async function loadResolved(opts) {
    const stored = await loadStored(opts);
    return { ...resolveConfig(env, stored), blobConnected: blobConnected(env) || Boolean(impl) };
  }

  async function save(stored) {
    if (!blobConnected(env) && !impl) {
      throw new Error('Blob 未连接：请在 Vercel 项目 Storage 里连接 Blob store 后重新部署');
    }
    const blob = impl || await defaultImpl();
    await blob.put(CONFIG_PATHNAME, JSON.stringify(stored, null, 2) + '\n', {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
    });
    cache = { at: now(), stored };
    return loadResolved();
  }

  return { loadStored, loadResolved, save, invalidate: () => { cache = null; } };
}

const defaultStore = createConfigStore();
export const loadResolvedConfig = (opts) => defaultStore.loadResolved(opts);
export const saveStoredConfig = (stored) => defaultStore.save(stored);
export const loadStoredConfig = (opts) => defaultStore.loadStored(opts);
