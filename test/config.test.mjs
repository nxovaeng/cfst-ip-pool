import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveConfig, validateStoredConfig } from '../lib/config.mjs';
import { createConfigStore } from '../lib/blob.mjs';
import { enabledGroups, groupEnabled, poolBasePath, checkSecret, selectSources } from '../lib/pool.mjs';

test('配置优先级：Blob > 环境变量 > 默认', () => {
  const env = { ENABLED_GROUPS: 'ipv4,relay', POOL_SECRET_PATH: 'envpath', CACHE_SECONDS: '600' };
  const fromBlob = resolveConfig(env, { enabledGroups: ['ipv4', 'jpkr'], secretPath: 'blobpath', cacheSeconds: 60 });
  assert.deepEqual(fromBlob.enabledGroups, ['ipv4', 'jpkr']);
  assert.equal(fromBlob.secretPath, 'blobpath');
  assert.equal(fromBlob.cacheSeconds, 60);
  assert.equal(fromBlob.source, 'blob');
  assert.equal(fromBlob.sources.enabledGroups, 'blob');

  const fromEnv = resolveConfig(env, null);
  assert.deepEqual(fromEnv.enabledGroups, ['ipv4', 'relay']);
  assert.equal(fromEnv.secretPath, 'envpath');
  assert.equal(fromEnv.cacheSeconds, 600);
  assert.equal(fromEnv.source, 'env');

  const fromDefault = resolveConfig({}, null);
  assert.deepEqual(fromDefault.enabledGroups, ['ipv4', 'ipv6']);
  assert.equal(fromDefault.secretPath, '');
  assert.equal(fromDefault.cacheSeconds, 1800);
  assert.equal(fromDefault.source, 'default');
});

test('Blob 部分字段时其余字段逐项回落；空 secretPath 明确覆盖环境变量', () => {
  const env = { ENABLED_GROUPS: 'ipv4,relay', POOL_SECRET_PATH: 'envpath' };
  const cfg = resolveConfig(env, { secretPath: '' });
  assert.equal(cfg.secretPath, '');
  assert.equal(cfg.sources.secretPath, 'blob');
  assert.deepEqual(cfg.enabledGroups, ['ipv4', 'relay']);
  assert.equal(cfg.sources.enabledGroups, 'env');
  // Blob 里写坏的组名过滤后为空 -> 回落环境变量，不把池子全关
  const bad = resolveConfig(env, { enabledGroups: ['bogus'] });
  assert.deepEqual(bad.enabledGroups, ['ipv4', 'relay']);
  // 明确全关合法
  assert.deepEqual(resolveConfig(env, { enabledGroups: [] }).enabledGroups, []);
});

test('cfg 注入 pool 函数：组开关/随机路径/默认来源集', () => {
  const cfg = resolveConfig({}, { enabledGroups: ['jpkr'], secretPath: 'abc123', enabledSources: ['dustinwin-ctcc'] });
  assert.deepEqual(enabledGroups({}, cfg), ['jpkr']);
  assert.ok(groupEnabled('jpkr', {}, cfg));
  assert.ok(!groupEnabled('ipv4', {}, cfg));
  assert.equal(poolBasePath({}, cfg), '/abc123/pool');
  assert.ok(checkSecret('abc123', {}, cfg));
  assert.ok(!checkSecret('', {}, cfg));
  assert.deepEqual(selectSources(new URLSearchParams(), {}, cfg).map((s) => s.id), ['dustinwin-ctcc']);
});

test('保存校验：非法组名/secretPath/缓存/来源/未知字段拒绝', () => {
  const known = new Set(['dustinwin-ctcc']);
  assert.deepEqual(
    validateStoredConfig({ enabledGroups: ['ipv4', 'jpkr'], secretPath: '/x9_-a/', cacheSeconds: 300 }, known),
    { enabledGroups: ['ipv4', 'jpkr'], secretPath: 'x9_-a', cacheSeconds: 300 },
  );
  assert.throws(() => validateStoredConfig({ enabledGroups: ['nope'] }, known), /未知组/);
  assert.throws(() => validateStoredConfig({ secretPath: 'a/b' }, known), /secretPath/);
  assert.throws(() => validateStoredConfig({ secretPath: 'api' }, known), /保留路径/);
  assert.throws(() => validateStoredConfig({ secretPath: 'x'.repeat(65) }, known), /secretPath/);
  assert.throws(() => validateStoredConfig({ cacheSeconds: -1 }, known), /cacheSeconds/);
  assert.throws(() => validateStoredConfig({ cacheSeconds: 1.5 }, known), /cacheSeconds/);
  assert.throws(() => validateStoredConfig({ enabledSources: ['nope'] }, known), /未知来源/);
  assert.throws(() => validateStoredConfig({ adminPassword: 'x' }, known), /未知配置字段/);
  // 空来源数组 = 未设置，不落盘
  assert.deepEqual(validateStoredConfig({ enabledSources: [] }, known), {});
});

function mockBlob(initial = null) {
  const state = { body: initial, gets: 0, puts: [] };
  return {
    state,
    impl: {
      async get() {
        state.gets++;
        if (state.body === null) return null;
        return { statusCode: 200, stream: new Response(state.body).body };
      },
      async put(pathname, body, opts) {
        state.puts.push({ pathname, body, opts });
        state.body = body;
        return { pathname };
      },
    },
  };
}

test('Blob 读写：缓存压读、保存失效、读失败回落环境变量', async () => {
  let now = 1_000_000;
  const { state, impl } = mockBlob(JSON.stringify({ enabledGroups: ['ipv4'] }));
  const store = createConfigStore({ env: { ENABLED_GROUPS: 'ipv4,relay' }, impl, now: () => now });
  assert.deepEqual((await store.loadResolved()).enabledGroups, ['ipv4']);
  assert.deepEqual((await store.loadResolved()).enabledGroups, ['ipv4']);
  assert.equal(state.gets, 1); // 30s 内只读一次
  now += 31_000;
  await store.loadResolved();
  assert.equal(state.gets, 2);

  const saved = await store.save({ enabledGroups: ['ipv4', 'warp'] });
  assert.deepEqual(saved.enabledGroups, ['ipv4', 'warp']);
  assert.equal(state.puts[0].pathname, 'config.json');
  assert.equal(state.puts[0].opts.access, 'private');
  assert.equal(state.puts[0].opts.allowOverwrite, true);
  assert.deepEqual((await store.loadResolved()).enabledGroups, ['ipv4', 'warp']); // 保存后本实例立即新值

  const broken = createConfigStore({
    env: { ENABLED_GROUPS: 'ipv4,relay' },
    impl: { get: async () => { throw new Error('blob down'); }, put: async () => {} },
  });
  const fallback = await broken.loadResolved();
  assert.deepEqual(fallback.enabledGroups, ['ipv4', 'relay']);
  assert.equal(fallback.source, 'env');

  const unconnected = createConfigStore({ env: {} });
  assert.equal((await unconnected.loadResolved()).source, 'default');
  await assert.rejects(() => unconnected.save({}), /Blob 未连接/);
});
