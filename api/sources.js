import { allSources, PRESET_NAMES, groupStates, poolBasePath, enabledGroups } from '../lib/pool.mjs';
import { requireAdmin } from '../lib/auth.mjs';
import { loadResolvedConfig } from '../lib/blob.mjs';

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  const cfg = await loadResolvedConfig();
  const sources = allSources().map((s) => ({
    ...s,
    defaultEnabled: cfg.enabledSources?.length
      ? cfg.enabledSources.includes(s.id)
      : s.enabled && !(cfg.disabledSources || []).includes(s.id),
  }));
  res.status(200)
    .setHeader('content-type', 'application/json; charset=utf-8')
    .setHeader('cache-control', 'private, no-store');
  res.end(JSON.stringify({
    presets: PRESET_NAMES,
    tokenRequired: Boolean(process.env.POOL_TOKEN),
    groups: groupStates(process.env, cfg),
    poolBasePath: poolBasePath(process.env, cfg),
    enabledGroups: enabledGroups(process.env, cfg),
    config: cfg,
    sources,
  }, null, 2));
}
