// 优选 IP 池聚合核心：拉取公开来源 -> 解析 -> 过滤 -> 去重 -> 纯文本/JSON。
// 无第三方依赖，Node >= 18（Vercel Functions / 本地均可跑）。

import { SOURCES } from './sources.mjs';
import { fetchVps789Entries } from './vps789.mjs';

// Cloudflare 官方 IPv4 段（15 段；162.158.0.0/15 含商用 162.159.0.0/16，默认另行排除）
const CF_V4 = [
  '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22',
  '141.101.64.0/18', '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20',
  '197.234.240.0/22', '198.41.128.0/17', '162.158.0.0/15', '104.16.0.0/13',
  '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
];
const CF_V6 = [
  '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32',
  '2405:8100::/32', '2a06:98c0::/29', '2c0f:f248::/32',
];
// 永远不进池：私有/保留/文档段（防坏源把 127.0.0.1 之类塞进来）
const BLOCKED_V4 = [
  '0.0.0.0/8', '10.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8', '169.254.0.0/16',
  '172.16.0.0/12', '192.0.2.0/24', '192.168.0.0/16', '198.51.100.0/24',
  '203.0.113.0/24', '224.0.0.0/4', '240.0.0.0/4',
];
// 各 free-nodes 系文件的首尾广告/注解行
const AD_IPS = new Set(['162.159.198.1', '162.159.197.1']);

function ipv4ToInt(ip) {
  const p = ip.split('.');
  if (p.length !== 4) return null;
  let n = 0;
  for (const s of p) {
    if (!/^\d{1,3}$/.test(s)) return null;
    const v = Number(s);
    if (v > 255 || (s.length > 1 && s.startsWith('0'))) return null;
    n = n * 256 + v;
  }
  return n >>> 0;
}
function inV4(ipInt, cidr) {
  const [base, bits] = cidr.split('/');
  const b = Number(bits);
  if (b === 0) return true;
  const mask = (0xffffffff << (32 - b)) >>> 0;
  return (ipInt & mask) === (ipv4ToInt(base) & mask);
}
function ipv6ToBigInt(ip) {
  let s = ip.toLowerCase();
  if (s.includes('.')) { // ::ffff:1.2.3.4 形式
    const i = s.lastIndexOf(':');
    const v4 = ipv4ToInt(s.slice(i + 1));
    if (v4 === null) return null;
    s = `${s.slice(0, i + 1)}${(v4 >>> 16).toString(16)}:${(v4 & 0xffff).toString(16)}`;
  }
  const halves = s.split('::');
  if (halves.length > 2) return null;
  const parse = (part) => (part === '' ? [] : part.split(':').map((h) => {
    if (!/^[0-9a-f]{1,4}$/.test(h)) return null;
    return parseInt(h, 16);
  }));
  const left = parse(halves[0]);
  const right = halves.length === 2 ? parse(halves[1]) : [];
  if (left.includes(null) || right.includes(null)) return null;
  let groups;
  if (halves.length === 2) {
    if (left.length + right.length > 7) return null;
    groups = [...left, ...Array(8 - left.length - right.length).fill(0), ...right];
  } else {
    if (left.length !== 8) return null;
    groups = left;
  }
  return groups.reduce((acc, g) => (acc << 16n) | BigInt(g), 0n);
}
function inV6(ipBig, cidr) {
  const [base, bits] = cidr.split('/');
  const b = BigInt(bits);
  if (b === 0n) return true;
  const shift = 128n - b;
  return (ipBig >> shift) === (ipv6ToBigInt(base) >> shift);
}
export function isCfIp(value, family) {
  if (family === 4) {
    const n = ipv4ToInt(value);
    return n !== null && CF_V4.some((c) => inV4(n, c));
  }
  const n = ipv6ToBigInt(value);
  return n !== null && CF_V6.some((c) => inV6(n, c));
}
function isBlocked(value, family) {
  if (family === 4) {
    const n = ipv4ToInt(value);
    return n === null || BLOCKED_V4.some((c) => inV4(n, c));
  }
  const n = ipv6ToBigInt(value);
  if (n === null) return true;
  return n === 1n || inV6(n, 'fe80::/10') || inV6(n, 'fc00::/7') || inV6(n, '2001:db8::/32') || inV6(n, 'ff00::/8');
}

const ISP_PATTERNS = [
  ['ct', /电信|CTCC/i],
  ['cu', /联通|CUCC/i],
  ['cm', /移动|CMCC/i],
];
function ispFromText(text, sourceIsp) {
  const found = new Set();
  for (const [isp, re] of ISP_PATTERNS) if (re.test(text)) found.add(isp);
  if (found.size === 0 && sourceIsp && sourceIsp !== 'all') found.add(sourceIsp);
  return [...found];
}

const COLO_RE = /\|\s*([A-Z]{3})\s*(?:\||$)/;
function coloFromText(text) { const m = COLO_RE.exec(text); return m ? m[1] : null; }
const DOMAIN_RE = /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

// 解析一行，返回 {value,type:'ip'|'cidr'|'domain',family,isp[]} 或 null。
// 吃的格式（各公开源实测）：
//   1.2.3.4 / 1.2.3.4:443#备注 | 电信 | 1.2.3.4 / 1.2.3.4#CTCC-IPv4_CMLiu_1
//   1.2.3.4 | 54.50ms | 25.86mb/s / [2606:4700::1]:443#.. / 2606:4700::1#..
//   domain.example:443#.. / 104.16.0.0/13 / tab 前缀的域名行
export function parseLine(rawLine, sourceIsp = 'all') {
  const line = rawLine.trim();
  if (!line || line.startsWith('#') || line.startsWith('<')) return null;
  const head = line.split(/[\s|]/)[0]; // 第一个字段，备注在 # 后或 | 后
  if (/updated\.at/i.test(head)) return null; // joname 首行元数据
  const token = head.split('#')[0];
  if (!token) return null;

  let host = token;
  let family = null;
  let port = null;
  if (token.startsWith('[')) { // [v6] 或 [v6]:port
    const end = token.indexOf(']');
    if (end < 0) return null;
    host = token.slice(1, end);
    family = 6;
    const rest = token.slice(end + 1);
    if (/^:\d{1,5}$/.test(rest)) port = Number(rest.slice(1));
  } else if ((token.match(/:/g) || []).length >= 2) {
    host = token; // 裸 IPv6（无端口）
    family = 6;
  } else if (token.includes(':')) {
    host = token.slice(0, token.indexOf(':')); // host:port
    const p = token.slice(token.indexOf(':') + 1);
    if (/^\d{1,5}$/.test(p)) port = Number(p);
  }
  if (port !== null && (port < 1 || port > 65535)) port = null;

  const slash = host.indexOf('/');
  if (slash > 0) { // CIDR
    const addr = host.slice(0, slash);
    const bits = Number(host.slice(slash + 1));
    const fam = addr.includes(':') ? 6 : 4;
    const ok = fam === 4
      ? ipv4ToInt(addr) !== null && bits >= 0 && bits <= 32
      : ipv6ToBigInt(addr) !== null && bits >= 0 && bits <= 128;
    if (!ok) return null;
    return { value: host.toLowerCase(), type: 'cidr', family: fam, port, isp: ispFromText(line, sourceIsp), colo: coloFromText(line) };
  }
  if (family === 6 || host.includes(':')) {
    if (ipv6ToBigInt(host) === null) return null;
    return { value: host.toLowerCase(), type: 'ip', family: 6, port, isp: ispFromText(line, sourceIsp), colo: coloFromText(line) };
  }
  if (ipv4ToInt(host) !== null) {
    return { value: host, type: 'ip', family: 4, port, isp: ispFromText(line, sourceIsp), colo: coloFromText(line) };
  }
  if (DOMAIN_RE.test(host)) {
    return { value: host.toLowerCase(), type: 'domain', family: null, port, isp: ispFromText(line, sourceIsp), colo: coloFromText(line) };
  }
  return null;
}

export function parseSourceText(text, source) {
  const entries = [];
  const seen = new Set();
  for (const line of text.split(/\r?\n/)) {
    const e = parseLine(line, source.isp);
    if (!e) continue;
    const key = `${e.value}:${e.port || ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    entries.push(e);
    if (entries.length >= (source.maxEntries || 1000)) break;
  }
  return entries;
}

// ---- 来源选择 ----
const PRESETS = {
  default: (s, env, cfg) => defaultEnabled(s, env, cfg),
  'all-ip': (s) => ['ip', 'ipv6', 'relay', 'api'].includes(s.category),
  cfpilot: (s) => s.tags.includes('cfpilot') && s.category !== 'domain' && s.category !== 'warp',
  dustinwin: (s) => s.tags.includes('dustinwin') && s.category === 'ip',
  freenodes: (s) => s.tags.includes('freenodes') && s.category === 'ip',
  domains: (s) => s.category === 'domain',
  relay: (s) => s.category === 'relay',
  warp: (s) => s.category === 'warp',
  ipv6: (s) => s.category === 'ipv6',
  jpkr: (s) => s.tags.includes('jpkr'),
  vps789: (s) => s.tags.includes('vps789') && s.category === 'domain',
  all: () => true,
};
export const PRESET_NAMES = Object.keys(PRESETS);

function splitIds(v) {
  return (v || '').split(',').map((s) => s.trim()).filter(Boolean);
}
function defaultEnabled(source, env, cfg = null) {
  if (cfg) {
    if (cfg.enabledSources?.length) return cfg.enabledSources.includes(source.id);
    if (cfg.disabledSources?.includes(source.id)) return false;
    return source.enabled;
  }
  const only = splitIds(env.ENABLED_SOURCES);
  if (only.length) return only.includes(source.id);
  if (splitIds(env.DISABLED_SOURCES).includes(source.id)) return false;
  return source.enabled;
}

export function allSources(env = process.env) {
  let extra = [];
  if (env.EXTRA_SOURCES_JSON) {
    try {
      const parsed = JSON.parse(env.EXTRA_SOURCES_JSON);
      if (Array.isArray(parsed)) {
        extra = parsed
          .filter((s) => s && s.id && Array.isArray(s.urls) && s.urls.every((u) => /^https:\/\//.test(u)))
          .map((s) => ({
            id: String(s.id), name: String(s.name || s.id), category: s.category || 'ip',
            isp: s.isp || 'all', enabled: s.enabled !== false, urls: s.urls,
            tags: ['extra'], maxEntries: s.maxEntries || 1000,
          }));
      }
    } catch { /* 配置写错时忽略，不让整个池子挂掉；/api/sources 会少这几条 */ }
  }
  const ids = new Set(SOURCES.map((s) => s.id));
  return [...SOURCES, ...extra.filter((s) => !ids.has(s.id))];
}

export function selectSources(params, env = process.env, cfg = null) {
  const catalog = allSources(env);
  const byId = new Map(catalog.map((s) => [s.id, s]));
  let chosen;
  const wanted = splitIds(params.get('sources'));
  if (wanted.length) {
    chosen = wanted.map((id) => byId.get(id)).filter(Boolean);
  } else {
    const preset = params.get('preset') || env.DEFAULT_PRESET || 'default';
    const fn = PRESETS[preset] || PRESETS.default;
    chosen = catalog.filter((s) => fn(s, env, cfg));
  }
  const exclude = new Set(splitIds(params.get('exclude')));
  return chosen.filter((s) => !exclude.has(s.id));
}

// ---- 拉取 ----
async function fetchText(url, { timeoutMs = 6000, maxBytes = 2_000_000, fetchImpl = fetch } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; cfst-ip-pool/1.0)', accept: 'text/plain,*/*' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = await res.arrayBuffer();
    if (buf.byteLength > maxBytes) throw new Error(`响应过大 ${buf.byteLength}B`);
    return new TextDecoder().decode(buf);
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSource(source, opts) {
  let lastErr = null;
  if (source.kind === 'vps789') {
    // 逆向接口优先；失败回落 urls 镜像（域名版 top100），再失败跳过该源
    try {
      const entries = await fetchVps789Entries(source, opts);
      return { source, url: 'https://vps789.com/public/cfMonitorList', entries, error: null };
    } catch (e) {
      lastErr = e;
    }
  }
  for (const url of source.urls) {
    try {
      const text = await fetchText(url, opts);
      const entries = parseSourceText(text, source);
      if (entries.length === 0) throw new Error('无可用条目');
      return { source, url, entries, error: null };
    } catch (e) {
      lastErr = e;
    }
  }
  return { source, url: null, entries: [], error: String(lastErr?.message || lastErr || '拉取失败') };
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  }));
  return out;
}

// ---- 过滤 + 合并 ----
export function acceptEntry(e, opts) {
  if (e.type === 'domain') return opts.includeDomains;
  if (opts.family !== 'both' && e.family !== Number(opts.family)) return false;
  if (e.type === 'ip') {
    if (AD_IPS.has(e.value) || isBlocked(e.value, e.family)) return false;
    if (opts.filter === 'cf') {
      if (!isCfIp(e.value, e.family)) return false;
      if (e.family === 4) {
        const n = ipv4ToInt(e.value);
        if (!opts.commercial && inV4(n, '162.159.0.0/16')) return false;
        if (!opts.dot1 && e.value.endsWith('.1')) return false;
        if (inV4(n, '198.41.128.0/24') || inV4(n, '198.41.129.0/24') || inV4(n, '198.41.130.0/24')) return false;
      }
    }
  } else if (e.type === 'cidr' && opts.filter === 'cf') {
    const addr = e.value.split('/')[0];
    if (!isCfIp(addr, e.family)) return false;
    if (e.family === 4 && !opts.commercial && inV4(ipv4ToInt(addr), '162.159.0.0/16')) return false;
  }
  if (opts.colo && opts.colo.length) { if (!e.colo || !opts.colo.includes(e.colo)) return false; }
  if (opts.isp && opts.isp !== 'all') {
    if (e.isp.length === 0) { if (opts.ispStrict) return false; }
    else if (!e.isp.includes(opts.isp)) return false;
  }
  return true;
}

export function parsePoolOptions(params) {
  const familyRaw = params.get('family') || '4';
  return {
    family: ['4', '6', 'both'].includes(familyRaw) ? familyRaw : '4',
    filter: params.get('filter') === 'none' ? 'none' : 'cf',
    commercial: params.get('commercial') === '1',
    dot1: params.get('dot1') === '1',
    includeDomains: params.get('domains') === '1' || params.get('preset') === 'domains',
    isp: ['ct', 'cu', 'cm', 'all'].includes(params.get('isp')) ? params.get('isp') : 'all',
    ispStrict: params.get('isp_strict') === '1',
    colo: splitIds((params.get('colo') || '').toUpperCase()).filter((c) => /^[A-Z]{3}$/.test(c)),
    ports: params.get('ports') === '1',
    limit: Math.min(Math.max(parseInt(params.get('limit') || '5000', 10) || 5000, 1), 20000),
  };
}

export async function buildPool(rawParams, { env = process.env, fetchImpl = fetch, cfg = null } = {}) {
  const params = applyGroupDefaults(rawParams);
  const opts = parsePoolOptions(params);
  const sources = selectSources(params, env, cfg);
  const results = await mapLimit(sources, 12, (s) => fetchSource(s, { fetchImpl }));

  const byValue = new Map(); // value -> entry {.., sources:[], order}
  const reports = [];
  for (const r of results) {
    let kept = 0;
    for (const e of r.entries) {
      if (!acceptEntry(e, opts)) continue;
      kept++;
      const key = opts.ports && e.port ? `${e.value}:${e.port}` : e.value;
      const prev = byValue.get(key);
      if (prev) {
        if (!prev.sources.includes(r.source.id)) prev.sources.push(r.source.id);
        prev.isp = [...new Set([...prev.isp, ...e.isp])];
      } else {
        byValue.set(key, { ...e, sources: [r.source.id], primary: r.source.id });
      }
    }
    reports.push({
      id: r.source.id, name: r.source.name, ok: !r.error, url: r.url,
      fetched: r.entries.length, kept, error: r.error,
    });
  }

  // 按来源轮转交错输出：cfst-gui 池上限截断时各源都有份，不被第一个源占满
  const groups = new Map();
  for (const e of byValue.values()) {
    if (!groups.has(e.primary)) groups.set(e.primary, []);
    groups.get(e.primary).push(e);
  }
  const queues = [...groups.values()];
  const entries = [];
  for (let i = 0; entries.length < opts.limit; i++) {
    let progressed = false;
    for (const q of queues) {
      if (i < q.length) { entries.push(q[i]); progressed = true; if (entries.length >= opts.limit) break; }
    }
    if (!progressed) break;
  }
  return { entries, reports, opts, totalBeforeLimit: byValue.size };
}

export function renderText(pool) {
  const ok = pool.reports.filter((r) => r.ok).length;
  const failed = pool.reports.filter((r) => !r.ok);
  const lines = [
    `# cfst-ip-pool ${new Date().toISOString()} count=${pool.entries.length} sources_ok=${ok}/${pool.reports.length}`,
  ];
  if (failed.length) lines.push(`# failed: ${failed.map((r) => r.id).join(',')}`);
  for (const e of pool.entries) {
    if (pool.opts.ports && e.port) {
      lines.push(e.family === 6 ? `[${e.value}]:${e.port}` : `${e.value}:${e.port}`);
    } else lines.push(e.value);
  }
  return lines.join('\n') + '\n';
}

// 分组池按用途分开配置/启用：
// - test：cfst-gui 测速池，只筛 CF 段，默认启用
// - worker：中继/代理节点与优选域名，供 CF Worker 类程序（CFPilot）用，不参与测速，默认停用
// - warp：WARP 入口，供特定软件用，不参与测速，默认停用
// 启用方式：管理页开关存 Blob config.json（优先）；环境变量 ENABLED_GROUPS=ipv4,ipv6,relay,domains,warp
// （整表覆盖）或 DISABLED_GROUPS=ipv6 为兜底。停用的组接口返回 404，不拉来源。
export const GROUP_PURPOSES = {
  test: '测速池（cfst-gui，只筛 CF 段）',
  worker: 'Worker 池（中继/域名，CFPilot 类程序用，不参与测速）',
  warp: 'WARP 池（特定软件用，不参与测速）',
};
export const GROUPS = {
  ipv4: { preset: 'default', purpose: 'test', defaultOn: true, label: 'IPv4 池', desc: '默认启用集真 CF 源，裸 IP' },
  ipv6: { preset: 'ipv6', family: '6', purpose: 'test', defaultOn: true, label: 'IPv6 池', desc: 'IPv6 源，只筛 CF 段，裸 IP' },
  jpkr: { preset: 'jpkr', purpose: 'test', label: '日韩池', desc: 'byJoey 按 colo 分文件（KIX/NRT/ICN/TPE 限量），默认停用，启用后单独拉取；标注为日本视角，落点以本地实测为准' },
  vps789: { preset: 'vps789', domains: '1', filter: 'none', limit: '500', purpose: 'test', label: 'VPS789 域名池', desc: 'VPS789 国内三网监测域名版（电信路由含日/低延迟低丢包），只透传域名不解析：分线路解析须家里本地解析才拿到家里线路 IP，供 os-cfst/cfst-gui 优选域名种子' },
  relay: { preset: 'relay', filter: 'none', ports: '1', purpose: 'worker', label: '中继/代理节点池', desc: '天诚/S5/CM 等中继源，保留端口，不过滤' },
  domains: { preset: 'domains', exclude: 'bestcf-domain-checked', domains: '1', ports: '1', limit: '1000', purpose: 'worker', label: '优选域名池', desc: '优选域名（不含 6 万域名库），保留端口' },
  warp: { preset: 'warp', commercial: '1', dot1: '1', ports: '1', purpose: 'warp', label: 'WARP 池', desc: 'WARP 入口段（含 .1 与商用段），保留端口' },
};
const GROUP_PARAM_KEYS = ['preset', 'family', 'filter', 'commercial', 'dot1', 'domains', 'ports', 'exclude', 'limit'];
export function enabledGroups(env = process.env, cfg = null) {
  if (cfg && Array.isArray(cfg.enabledGroups)) return [...cfg.enabledGroups];
  const only = splitIds(env.ENABLED_GROUPS).filter((g) => GROUPS[g]);
  const base = only.length ? only : Object.keys(GROUPS).filter((g) => GROUPS[g].defaultOn);
  const disabled = new Set(splitIds(env.DISABLED_GROUPS));
  return base.filter((g) => !disabled.has(g));
}
export function groupEnabled(group, env = process.env, cfg = null) {
  return enabledGroups(env, cfg).includes(group);
}
export function secretPath(env = process.env, cfg = null) {
  if (cfg && typeof cfg.secretPath === 'string') return cfg.secretPath;
  return String(env.POOL_SECRET_PATH || '').replace(/^\/+|\/+$/g, '');
}
export function poolBasePath(env = process.env, cfg = null) {
  const sec = secretPath(env, cfg);
  return sec ? `/${sec}/pool` : '/pool';
}
export function checkSecret(given, env = process.env, cfg = null) {
  const sec = secretPath(env, cfg);
  return !sec || given === sec;
}
export function groupStates(env = process.env, cfg = null) {
  const on = new Set(enabledGroups(env, cfg));
  const catalog = allSources(env);
  return Object.entries(GROUPS).map(([id, g]) => {
    const params = applyGroupDefaults(new URLSearchParams({ group: id }));
    const srcs = selectSources(params, env, cfg);
    return {
      id, purpose: g.purpose, purposeLabel: GROUP_PURPOSES[g.purpose],
      label: g.label, desc: g.desc, enabled: on.has(id),
      path: `${poolBasePath(env, cfg)}/${id}.txt`,
      sources: srcs.map((s) => ({ id: s.id, name: s.name, maxEntries: s.maxEntries || 1000 })),
      sourceCount: srcs.length,
    };
  });
}
export function applyGroupDefaults(params) {
  const out = new URLSearchParams(params);
  const group = out.get('group');
  if (group && GROUPS[group]) {
    for (const k of GROUP_PARAM_KEYS) {
      if (GROUPS[group][k] !== undefined && !out.has(k)) out.set(k, GROUPS[group][k]);
    }
  }
  return out;
}

export function checkToken(params, headers, env = process.env) {
  const token = env.POOL_TOKEN;
  if (!token) return true;
  const given = params.get('token') || (headers.authorization || '').replace(/^Bearer\s+/i, '');
  return given === token;
}
