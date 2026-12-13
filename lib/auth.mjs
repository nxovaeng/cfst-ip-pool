// 配置管理页密码保护：HTTP Basic Auth，凭据来自环境变量
// ADMIN_USER（默认 admin）/ ADMIN_PASSWORD（未设时管理页 fail-closed，池子接口不受影响）
import { timingSafeEqual } from 'node:crypto';

function safeEqual(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function isAdmin(req, env = process.env) {
  const password = env.ADMIN_PASSWORD;
  if (!password) return false;
  const header = req.headers.authorization || '';
  if (!header.startsWith('Basic ')) return false;
  let decoded;
  try { decoded = Buffer.from(header.slice(6), 'base64').toString('utf8'); } catch { return false; }
  const i = decoded.indexOf(':');
  if (i < 0) return false;
  return safeEqual(decoded.slice(0, i), env.ADMIN_USER || 'admin')
    && safeEqual(decoded.slice(i + 1), password);
}

// 返回 true 表示已通过；false 表示已写好 401/503 响应，调用方直接 return
export function requireAdmin(req, res, env = process.env) {
  if (!env.ADMIN_PASSWORD) {
    res.status(503).setHeader('content-type', 'text/plain; charset=utf-8');
    res.end('配置管理页未启用：请在 Vercel 项目环境变量里设置 ADMIN_PASSWORD 后重新部署。\n');
    return false;
  }
  if (isAdmin(req, env)) return true;
  res.status(401)
    .setHeader('www-authenticate', 'Basic realm="cfst-ip-pool", charset="UTF-8"')
    .setHeader('content-type', 'text/plain; charset=utf-8');
  res.end('需要登录\n');
  return false;
}
