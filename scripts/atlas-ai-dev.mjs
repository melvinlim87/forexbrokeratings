#!/usr/bin/env node
/**
 * Local Atlas AI server for development: http://localhost:8788/api/atlas-ai
 * The Next dev server calls it when NEXT_PUBLIC_ATLAS_AI_URL points here (see .env.local.example).
 *
 *   ANTHROPIC_API_KEY=... node scripts/atlas-ai-dev.mjs
 *
 * Reads optional settings from .env.local (KEY=value lines). Preview accounts count as members
 * here (ATLAS_ALLOW_PREVIEW_ACCOUNTS=1); never set that in production.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['.env.local', '.env']) {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
process.env.ATLAS_DATA_ROOT ||= root;
process.env.ATLAS_ALLOW_PREVIEW_ACCOUNTS ||= '1';
const { handle, loadData } = await import('../server/atlas-ai/core.mjs');
loadData();

const PORT = Number(process.env.ATLAS_AI_PORT || 8788);
const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'content-type, authorization, x-atlas-preview-user',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
};

http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  if (!req.url.startsWith('/api/atlas-ai')) { res.writeHead(404, cors); return res.end(); }
  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 64_000) break; }
  let body = null;
  try { body = raw ? JSON.parse(raw) : null; } catch { body = null; }
  const out = await handle({ method: req.method, headers: req.headers, ip: req.socket.remoteAddress || '', body });
  res.writeHead(out.status, { ...cors, 'content-type': 'application/json' });
  res.end(JSON.stringify(out.body));
}).listen(PORT, () => {
  console.log(`Atlas AI dev server on http://localhost:${PORT}/api/atlas-ai  (model ${process.env.ATLAS_AI_MODEL || 'claude-haiku-5-5'}, AI ${process.env.ANTHROPIC_API_KEY ? 'online' : 'offline: set ANTHROPIC_API_KEY'})`);
});
