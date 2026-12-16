import { allSources, PRESET_NAMES, groupStates, poolBasePath, enabledGroups } from '../lib/pool.mjs';
import { requireAdmin } from '../lib/auth.mjs';

export default function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  const only = (process.env.ENABLED_SOURCES || '').split(',').map((s) => s.trim()).filter(Boolean);
  const disabled = new Set((process.env.DISABLED_SOURCES || '').split(',').map((s) => s.trim()).filter(Boolean));
  const sources = allSources().map((s) => ({
    ...s,
    defaultEnabled: only.length ? only.includes(s.id) : s.enabled && !disabled.has(s.id),
  }));
  res.status(200)
    .setHeader('content-type', 'application/json; charset=utf-8')
    .setHeader('cache-control', 'private, no-store');
  res.end(JSON.stringify({ presets: PRESET_NAMES, tokenRequired: Boolean(process.env.POOL_TOKEN), groups: groupStates(), poolBasePath: poolBasePath(), enabledGroups: enabledGroups(), sources }, null, 2));
}
