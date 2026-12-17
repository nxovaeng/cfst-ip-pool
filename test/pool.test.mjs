import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLine, parseSourceText, acceptEntry, parsePoolOptions, selectSources, buildPool, isCfIp } from '../lib/pool.mjs';

test('parseLine 吃各公开源格式', () => {
  assert.equal(parseLine('104.17.57.30').value, '104.17.57.30');
  assert.deepEqual(parseLine('104.20.57.210:443#微测优选 | 移动 | FRA | 104.20.57.210').isp, ['cm']);
  assert.deepEqual(parseLine('172.66.0.172#CTCC-IPv4_CMLiu_1').isp, ['ct']);
  assert.equal(parseLine('172.64.229.13 | 54.50ms | 25.86mb/s').value, '172.64.229.13');
  assert.equal(parseLine('[2606:4700::1]:443#HK').family, 6);
  assert.equal(parseLine('2606:4700:0:6358::1').family, 6);
  assert.equal(parseLine('saas.sin.fan:443#CM随机优选').type, 'domain');
  assert.equal(parseLine('\tsaas.sin.fan:443#CM').value, 'saas.sin.fan');
  assert.equal(parseLine('104.16.0.0/13').type, 'cidr');
  assert.equal(parseLine('# comment'), null);
  assert.equal(parseLine('<!DOCTYPE html>'), null);
  assert.equal(parseLine('ipv4.list.updated.at#Upd20261213'), null);
  assert.equal(parseLine('999.1.1.1'), null);
  assert.equal(parseLine(''), null);
});

test('CF 段判定与默认过滤', () => {
  assert.ok(isCfIp('104.17.57.30', 4));
  assert.ok(isCfIp('162.159.44.198', 4)); // 商用段在官方 /15 内，靠 commercial 开关排除
  assert.ok(!isCfIp('8.39.125.231', 4));
  assert.ok(isCfIp('2606:4700::1', 6));
  const opts = parsePoolOptions(new URLSearchParams());
  const e = (v, isp = []) => ({ value: v, type: 'ip', family: 4, isp });
  assert.ok(acceptEntry(e('104.17.57.30'), opts));
  assert.ok(!acceptEntry(e('162.159.44.198'), opts)); // 商用段默认排除
  assert.ok(!acceptEntry(e('162.159.198.1'), opts)); // 广告行
  assert.ok(!acceptEntry(e('172.64.32.1'), opts)); // .1 默认排除
  assert.ok(!acceptEntry(e('198.41.128.5'), opts)); // DNS 基础设施
  assert.ok(!acceptEntry(e('127.0.0.1'), opts));
  assert.ok(!acceptEntry(e('43.129.217.38'), opts)); // 中继 IP
  const none = parsePoolOptions(new URLSearchParams('filter=none'));
  assert.ok(acceptEntry(e('43.129.217.38'), none));
  assert.ok(!acceptEntry(e('127.0.0.1'), none)); // 私有/保留永远挡
  const comm = parsePoolOptions(new URLSearchParams('commercial=1&dot1=1'));
  assert.ok(acceptEntry(e('162.159.44.198'), comm));
  assert.ok(acceptEntry(e('172.64.32.1'), comm));
});

test('运营商过滤：带别家标签的剔除，无标签默认保留、strict 时剔除', () => {
  const e = (isp) => ({ value: '104.17.57.30', type: 'ip', family: 4, isp });
  const ct = parsePoolOptions(new URLSearchParams('isp=ct'));
  assert.ok(acceptEntry(e(['ct']), ct));
  assert.ok(acceptEntry(e([]), ct));
  assert.ok(!acceptEntry(e(['cu']), ct));
  const strict = parsePoolOptions(new URLSearchParams('isp=ct&isp_strict=1'));
  assert.ok(!acceptEntry(e([]), strict));
});

test('来源选择：默认集 / preset / sources / exclude / env 覆盖', () => {
  const def = selectSources(new URLSearchParams(), {});
  assert.ok(def.length >= 20 && def.every((s) => s.category === 'ip'));
  assert.ok(def.some((s) => s.id === 'dustinwin-ctcc'));
  const dw = selectSources(new URLSearchParams('preset=dustinwin'), {});
  assert.equal(dw.length, 4);
  const pick = selectSources(new URLSearchParams('sources=bestcf-wetest-ipv4,nope'), {});
  assert.deepEqual(pick.map((s) => s.id), ['bestcf-wetest-ipv4']);
  const excl = selectSources(new URLSearchParams('preset=dustinwin&exclude=dustinwin-ctcc'), {});
  assert.equal(excl.length, 3);
  const envOnly = selectSources(new URLSearchParams(), { ENABLED_SOURCES: 'bestcf-ircf-ipv4' });
  assert.deepEqual(envOnly.map((s) => s.id), ['bestcf-ircf-ipv4']);
});

test('buildPool：镜像回落、去重合并来源、失败源不拖垮整池', async () => {
  const bodies = {
    'https://bestcf.pages.dev/wetest/ipv4.txt': null, // 主镜像挂
    'https://bestcf.tools12345.com/wetest/ipv4.txt':
      '162.159.198.1:443#广告 | BestCF.pages.dev\n104.20.57.210:443#微测 | 移动 | FRA\n104.17.157.115:443#微测 | 移动 | HKG\n',
    'https://raw.githubusercontent.com/DustinWin/BestCF/bestcf/ctcc-ip.txt':
      '104.20.57.210#CTCC-IPv4_VPS789_1\n162.159.44.198#CTCC-IPv4_CMLiu_1\n8.39.125.231#CTCC-IPv4_CMLiu_2\n',
  };
  const fetchImpl = async (url) => {
    if (!(url in bodies) || bodies[url] === null) return { ok: false, status: 503, arrayBuffer: async () => new ArrayBuffer(0) };
    const buf = new TextEncoder().encode(bodies[url]);
    return { ok: true, status: 200, arrayBuffer: async () => buf.buffer };
  };
  const pool = await buildPool(
    new URLSearchParams('sources=bestcf-wetest-ipv4,dustinwin-ctcc'),
    { env: {}, fetchImpl },
  );
  const values = pool.entries.map((e) => e.value).sort();
  assert.deepEqual(values, ['104.17.157.115', '104.20.57.210']); // 商用/非CF/广告全滤掉
  const shared = pool.entries.find((e) => e.value === '104.20.57.210');
  assert.deepEqual(shared.sources.sort(), ['bestcf-wetest-ipv4', 'dustinwin-ctcc']);
  assert.deepEqual(shared.isp.sort(), ['cm', 'ct']);
  assert.ok(pool.reports.every((r) => r.ok));
});

test('parseSourceText 去重与上限', () => {
  const src = { isp: 'all', maxEntries: 2 };
  const out = parseSourceText('104.17.1.2\n104.17.1.2\n104.17.1.2\n104.17.1.3\n', src);
  assert.equal(out.length, 2);
});

import { applyGroupDefaults, renderText, enabledGroups, groupEnabled } from '../lib/pool.mjs';
import { isAdmin } from '../lib/auth.mjs';

test('分组池默认参数，显式参数优先', () => {
  const warp = applyGroupDefaults(new URLSearchParams('group=warp'));
  assert.equal(warp.get('preset'), 'warp');
  assert.equal(warp.get('commercial'), '1');
  assert.equal(warp.get('ports'), '1');
  const relay = applyGroupDefaults(new URLSearchParams('group=relay&limit=10'));
  assert.equal(relay.get('filter'), 'none');
  assert.equal(relay.get('limit'), '10');
  const dom = applyGroupDefaults(new URLSearchParams('group=domains'));
  assert.equal(dom.get('exclude'), 'bestcf-domain-checked');
  const v6 = applyGroupDefaults(new URLSearchParams('group=ipv6'));
  assert.equal(v6.get('family'), '6');
});

test('分组池按用途启用：默认只开测速池', () => {
  assert.deepEqual(enabledGroups({}), ['ipv4', 'ipv6']);
  assert.equal(groupEnabled('relay', {}), false);
  assert.equal(groupEnabled('domains', {}), false);
  assert.equal(groupEnabled('warp', {}), false);
  assert.deepEqual(enabledGroups({ ENABLED_GROUPS: 'ipv4,relay,domains' }), ['ipv4', 'relay', 'domains']);
  assert.deepEqual(enabledGroups({ DISABLED_GROUPS: 'ipv6' }), ['ipv4']);
  assert.deepEqual(enabledGroups({ ENABLED_GROUPS: 'ipv4,warp,bogus', DISABLED_GROUPS: 'warp' }), ['ipv4']);
});

test('端口保留：解析与输出', () => {
  assert.equal(parseLine('43.129.217.38:2053#HK').port, 2053);
  assert.equal(parseLine('[2606:4700::1]:8443').port, 8443);
  assert.equal(parseLine('104.17.57.30').port, null);
  const text = renderText({
    reports: [{ ok: true, id: 'x' }],
    opts: { ports: true },
    entries: [
      { value: '43.129.217.38', family: 4, port: 2053 },
      { value: '2606:4700::1', family: 6, port: 8443 },
      { value: '104.17.57.30', family: 4, port: null },
    ],
  });
  assert.ok(text.includes('43.129.217.38:2053'));
  assert.ok(text.includes('[2606:4700::1]:8443'));
  assert.ok(text.includes('\n104.17.57.30\n'));
});

test('管理页 Basic Auth', () => {
  const env = { ADMIN_PASSWORD: 's3cret', ADMIN_USER: 'admin' };
  const req = (cred) => ({ headers: cred ? { authorization: 'Basic ' + Buffer.from(cred).toString('base64') } : {} });
  assert.ok(isAdmin(req('admin:s3cret'), env));
  assert.ok(!isAdmin(req('admin:wrong'), env));
  assert.ok(!isAdmin(req('root:s3cret'), env));
  assert.ok(!isAdmin(req(null), env));
  assert.ok(!isAdmin(req('admin:s3cret'), {})); // 未设密码 fail-closed
});

import { groupStates, poolBasePath, checkSecret, selectSources as sel2 } from '../lib/pool.mjs';
test('日韩组默认停用、启用后源限量', () => {
  assert.deepEqual(enabledGroups({}), ['ipv4', 'ipv6']);
  assert.ok(enabledGroups({ ENABLED_GROUPS: 'ipv4,jpkr' }).includes('jpkr'));
  const srcs = sel2(new URLSearchParams('preset=jpkr'), {});
  assert.deepEqual(srcs.map((s) => s.id), ['byjoey-kix', 'byjoey-nrt', 'byjoey-icn', 'byjoey-tpe']);
  assert.deepEqual(srcs.map((s) => s.maxEntries), [60, 60, 100, 100]);
  const def = sel2(new URLSearchParams(), {});
  assert.ok(!def.some((s) => s.id.startsWith('byjoey-'))); // 不进默认 ipv4 池
});
test('随机路径前缀', () => {
  assert.equal(poolBasePath({}), '/pool');
  assert.equal(poolBasePath({ POOL_SECRET_PATH: '/abc123/' }), '/abc123/pool');
  assert.ok(checkSecret('', {}));
  assert.ok(checkSecret('abc123', { POOL_SECRET_PATH: 'abc123' }));
  assert.ok(!checkSecret('', { POOL_SECRET_PATH: 'abc123' }));
  assert.ok(!checkSecret('wrong', { POOL_SECRET_PATH: 'abc123' }));
  const st = groupStates({ POOL_SECRET_PATH: 'abc123' });
  assert.equal(st.find((g) => g.id === 'jpkr').path, '/abc123/pool/jpkr.txt');
  assert.ok(st.find((g) => g.id === 'ipv4').sourceCount >= 20);
});
test('colo 标注解析与筛选', () => {
  const e = parseLine('104.17.51.148:443#微测优选 | 移动 | HKG | 104.17.51.148');
  assert.equal(e.colo, 'HKG');
  assert.equal(parseLine('104.17.51.148').colo, null);
  const opts = parsePoolOptions(new URLSearchParams('colo=NRT,KIX'));
  assert.ok(acceptEntry({ value: '104.17.1.2', type: 'ip', family: 4, isp: [], colo: 'NRT' }, opts));
  assert.ok(!acceptEntry({ value: '104.17.1.2', type: 'ip', family: 4, isp: [], colo: 'SIN' }, opts));
  assert.ok(!acceptEntry({ value: '104.17.1.2', type: 'ip', family: 4, isp: [], colo: null }, opts));
});

import { readFileSync } from 'node:fs';
test('管理页四用途 tab，条目按组归属', () => {
  const html = readFileSync(new URL('../lib/admin.html', import.meta.url), 'utf8');
  for (const label of ['优选IP池', '优选域名池', '中继/代理池', 'warp池']) assert.ok(html.includes(label), label);
  assert.ok(html.includes("groups:['ipv4','ipv6','jpkr','vps789']"));
  assert.ok(html.includes("groups:['domains']"));
  assert.ok(html.includes("groups:['relay']"));
  assert.ok(html.includes("groups:['warp']"));
  assert.ok(html.includes("cats:['domain']") && html.includes("cats:['relay']") && html.includes("cats:['warp']"));
  assert.ok(!html.includes('__custom')); // 自定义组合已拆进各 tab，不再有全局混排
});
