import { test } from 'node:test';
import assert from 'node:assert/strict';
import { desEncryptText, desDecryptHex, filterVps789Domains, filterVps789Ips } from '../lib/vps789.mjs';
import { buildPool, selectSources, enabledGroups } from '../lib/pool.mjs';

test('DES 往返（单 DES 等价 des-ede 双密钥）', () => {
  const hex = desEncryptText('1765987200000', '0123456789abcdef');
  assert.match(hex, /^[0-9a-f]+$/);
  assert.equal(desDecryptHex(hex, '0123456789abcdef'), '1765987200000');
});

test('域名筛选：路由含日/低延迟低丢包，泛子域限量，只透传域名', () => {
  const rows = [
    { ip: 'jp.example.com', dxLatencyAvg: 180, dxPkgLostRateAvg: 20, dxRoute: '[中-日-美]' },
    { ip: 'fast.example.net', dxLatencyAvg: 70, dxPkgLostRateAvg: 1, dxRoute: '[中-新-美]' },
    { ip: 'slow.example.net', dxLatencyAvg: 190, dxPkgLostRateAvg: 1, dxRoute: '[中美直连]' },
    { ip: 'lossy.example.net', dxLatencyAvg: 70, dxPkgLostRateAvg: 30, dxRoute: '[中-新-美]' },
    { ip: 'dead.example.net', dxLatencyAvg: 0, dxPkgLostRateAvg: 100, dxRoute: '[中-日-美]' },
    { ip: '1.2.3.4', dxLatencyAvg: 60, dxPkgLostRateAvg: 0, dxRoute: '[中-日-美]' },
    ...Array.from({ length: 8 }, (_, i) => ({
      ip: `s${i}.fan.example.org`, dxLatencyAvg: 62 + i, dxPkgLostRateAvg: 0, dxRoute: '[中-日-美]',
    })),
  ];
  const out = filterVps789Domains(rows);
  const values = out.map((e) => e.value);
  assert.ok(values.includes('jp.example.com')); // 含日即使延迟高也留
  assert.ok(values.includes('fast.example.net'));
  assert.ok(!values.includes('slow.example.net'));
  assert.ok(!values.includes('lossy.example.net'));
  assert.ok(!values.includes('dead.example.net'));
  assert.ok(!values.includes('1.2.3.4'));
  assert.equal(values.filter((v) => v.endsWith('.fan.example.org')).length, 5); // 注册域限量
  assert.ok(out.every((e) => e.type === 'domain'));
  assert.equal(values[0], 's0.fan.example.org'); // 按电信延迟升序
});

test('IP 版筛选去重', () => {
  const out = filterVps789Ips([
    { ip: '172.64.1.2', dxLatencyAvg: 80 },
    { ip: '172.64.1.2', dxLatencyAvg: 70 },
    { ip: 'not-an-ip', dxLatencyAvg: 60 },
    { ip: '104.17.1.2', dxLatencyAvg: 90 },
  ]);
  assert.deepEqual(out.map((e) => e.value), ['172.64.1.2', '104.17.1.2']);
});

test('来源归属：IP 版进默认池，域名版只进 vps789/domains 预设', () => {
  const def = selectSources(new URLSearchParams(), {});
  assert.ok(def.some((s) => s.id === 'vps789-ip'));
  assert.ok(!def.some((s) => s.id === 'vps789-domain'));
  const v = selectSources(new URLSearchParams('preset=vps789'), {});
  assert.deepEqual(v.map((s) => s.id), ['vps789-domain']);
  assert.ok(!enabledGroups({}).includes('vps789')); // 新组默认停用，管理页/Blob 开
});

test('buildPool vps789 域名池：mock 接口透传域名，接口挂回落镜像', async () => {
  const rows = [
    { ip: 'jp.example.com', dxLatencyAvg: 65, dxPkgLostRateAvg: 0, dxRoute: '[中-日-美]' },
    { ip: 'fast.example.net', dxLatencyAvg: 70, dxPkgLostRateAvg: 1, dxRoute: '[中-新-美]' },
  ];
  const message = desEncryptText(
    JSON.stringify({ totalElements: 2, content: rows }),
    ['125f', '33c891484b04677', '7828569081a34'].join(''),
  );
  const okFetch = async (url, opts) => {
    assert.equal(url, 'https://vps789.com/public/cfMonitorList');
    assert.ok(opts.headers.token);
    assert.equal(JSON.parse(opts.body).criteria.remarks.equals, 'domain');
    return { ok: true, status: 200, json: async () => ({ code: 0, message }) };
  };
  const pool = await buildPool(new URLSearchParams('group=vps789'), { env: {}, fetchImpl: okFetch });
  assert.deepEqual(pool.entries.map((e) => e.value), ['jp.example.com', 'fast.example.net']);
  assert.ok(pool.entries.every((e) => e.type === 'domain'));

  const downFetch = async (url) => {
    if (url.includes('vps789.com')) return { ok: false, status: 503, json: async () => ({}) };
    const buf = new TextEncoder().encode('mirror.example.com\n');
    return { ok: true, status: 200, arrayBuffer: async () => buf.buffer };
  };
  const pool2 = await buildPool(new URLSearchParams('group=vps789'), { env: {}, fetchImpl: downFetch });
  assert.deepEqual(pool2.entries.map((e) => e.value), ['mirror.example.com']);
  assert.ok(pool2.reports[0].ok);
});
