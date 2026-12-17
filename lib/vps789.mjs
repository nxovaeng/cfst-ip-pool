// VPS789（vps789.com/cfip）国内三网监测源。
// 域名版只透传域名、不在服务端解析：大多优选域名是分线路解析，
// 服务端（Vercel 海外）解析拿到的是那条线路的 IP，不是家里线路的；
// 域名透传给家里 os-cfst/cfst-gui 本地解析，拿到的才是家里线路的落点。
// IP 版本身就是 IP，可直接并入 ipv4 池。
//
// 接口：POST /public/cfMonitorList，请求头 token = DES-CBC(毫秒时间戳)，
// 响应 message = DES-CBC(JSON) 的 hex。密钥在站点前端 JS 里公开（非凭据），
// 逆向接口可能变更，失败时由调用方回落镜像/跳过该源，不拖垮整池。

import crypto from 'node:crypto';

const TOKEN_KEY = ['385f33c', 'b91484b04a177', '828829081ab7'].join('');
const MESSAGE_KEY = ['125f', '33c891484b04677', '7828569081a34'].join('');
const API_URL = 'https://vps789.com/public/cfMonitorList';

// 前端 CryptoJS 单 DES（CBC/PKCS7/IV=00000000，密钥取前 8 字节）；
// Node 无单 DES，des-ede 双密钥 K1=K2 与单 DES 等价。
function desKey(keyStr) {
  const k8 = Buffer.from(keyStr.slice(0, 8), 'utf8');
  return Buffer.concat([k8, k8]);
}
export function desEncryptText(text, keyStr) {
  const c = crypto.createCipheriv('des-ede-cbc', desKey(keyStr), Buffer.from('00000000', 'utf8'));
  return Buffer.concat([c.update(text, 'utf8'), c.final()]).toString('hex');
}
export function desDecryptHex(hex, keyStr) {
  const d = crypto.createDecipheriv('des-ede-cbc', desKey(keyStr), Buffer.from('00000000', 'utf8'));
  return Buffer.concat([d.update(Buffer.from(hex, 'hex')), d.final()]).toString('utf8');
}

const DOMAIN_RE = /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;
const IPV4_RE = /^\d{1,3}(\.\d{1,3}){3}$/;

// 注册域近似（末两段）：泛子域限量用，eu.cc 之类二级后缀会偏严，可接受。
function registrable(domain) {
  const p = domain.split('.');
  return p.length >= 2 ? p.slice(-2).join('.') : domain;
}

// 域名行筛选：电信路由含「日」（中-日-美/中日直连等，日方向信号）
// 或电信延迟 ≤120ms 且丢包 ≤5%（高质量）；电信延迟为 0 视为无数据剔除。
// 按电信延迟升序，同一注册域最多 5 条（防 3666888.xyz 一家泛子域占满）。
export function filterVps789Domains(rows, maxEntries = 300) {
  const picked = rows
    .filter((r) => r && typeof r.ip === 'string' && DOMAIN_RE.test(r.ip.trim()))
    .map((r) => ({ domain: r.ip.trim().toLowerCase(), dxLatency: Number(r.dxLatencyAvg) || 0,
      dxLoss: Number(r.dxPkgLostRateAvg) || 0, dxRoute: String(r.dxRoute || '') }))
    .filter((r) => r.dxLatency > 0
      && (r.dxRoute.includes('日') || (r.dxLatency <= 120 && r.dxLoss <= 5)))
    .sort((a, b) => a.dxLatency - b.dxLatency);
  const perReg = new Map();
  const seen = new Set();
  const out = [];
  for (const r of picked) {
    if (seen.has(r.domain)) continue;
    const reg = registrable(r.domain);
    if ((perReg.get(reg) || 0) >= 5) continue;
    seen.add(r.domain);
    perReg.set(reg, (perReg.get(reg) || 0) + 1);
    out.push({ value: r.domain, type: 'domain', family: null, port: null, isp: [], colo: null });
    if (out.length >= maxEntries) break;
  }
  return out;
}

export function filterVps789Ips(rows, maxEntries = 200) {
  const seen = new Set();
  const out = [];
  const sorted = [...rows].sort((a, b) => (Number(a.dxLatencyAvg) || 9999) - (Number(b.dxLatencyAvg) || 9999));
  for (const r of sorted) {
    const ip = typeof r?.ip === 'string' ? r.ip.trim() : '';
    if (!IPV4_RE.test(ip) || seen.has(ip)) continue;
    seen.add(ip);
    out.push({ value: ip, type: 'ip', family: 4, port: null, isp: [], colo: null });
    if (out.length >= maxEntries) break;
  }
  return out;
}

export async function fetchVps789Entries(source, { fetchImpl = fetch, timeoutMs = 8000 } = {}) {
  const remarks = source.remarks === 'ip' ? 'ip' : 'domain';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchImpl(API_URL, {
      method: 'POST',
      signal: ctrl.signal,
      headers: {
        'content-type': 'application/json',
        'user-agent': 'Mozilla/5.0 (compatible; cfst-ip-pool/1.0)',
        token: desEncryptText(String(Date.now()), TOKEN_KEY),
      },
      body: JSON.stringify({
        criteria: { remarks: { equals: remarks } },
        page: { number: 1, size: 1000, sort: ['createdTime,asc'] },
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = await res.json();
    if (!j || j.code !== 0 || typeof j.message !== 'string' || !/^[0-9a-f]+$/i.test(j.message)) {
      throw new Error('VPS789 响应格式异常');
    }
    const data = JSON.parse(desDecryptHex(j.message, MESSAGE_KEY));
    const rows = Array.isArray(data?.content) ? data.content : null;
    if (!rows || rows.length === 0) throw new Error('VPS789 无数据');
    const entries = remarks === 'ip'
      ? filterVps789Ips(rows, source.maxEntries || 200)
      : filterVps789Domains(rows, source.maxEntries || 300);
    if (entries.length === 0) throw new Error('VPS789 筛选后无可用条目');
    return entries;
  } finally {
    clearTimeout(timer);
  }
}
