// Netlify Function (v2) for Atlas AI. All logic lives in server/atlas-ai/core.mjs.
import { handle } from '../../server/atlas-ai/core.mjs';

export default async (request, context) => {
  const headers = Object.fromEntries([...request.headers.entries()].map(([k, v]) => [k.toLowerCase(), v]));
  let body = null;
  if (request.method === 'POST') {
    try { body = await request.json(); } catch { body = null; }
  }
  const out = await handle({ method: request.method, headers, ip: context?.ip || headers['x-nf-client-connection-ip'] || '', body });
  return new Response(JSON.stringify(out.body), { status: out.status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
};

export const config = { path: '/api/atlas-ai' };
