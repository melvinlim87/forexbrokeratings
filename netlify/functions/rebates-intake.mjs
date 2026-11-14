// Netlify Function (v2) at /api/rebates-intake
// Receives live trader IB account links, prop challenge rebate registrations, and payout requests.
// 1. Always logs structured JSON to Netlify Function Logs so admin can view submissions immediately.
// 2. If REBATES_WEBHOOK_URL (e.g. CRM / Slack / Telegram / Make / Zapier) is set in Netlify env, forwards payload.
// 3. If SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_ANON_KEY) are set, inserts into `rebate_submissions`.

export default async (request, context) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'content-type, authorization',
      },
    });
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
      status: 405,
      headers: { 'content-type': 'application/json' },
    });
  }

  let payload = null;
  try {
    payload = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
  }

  const eventType = String(payload?.eventType || 'unknown').slice(0, 64);
  const userEmail = String(payload?.userEmail || 'guest').slice(0, 160);
  const receivedAt = new Date().toISOString();
  const clientIp =
    context?.ip ||
    request.headers.get('x-nf-client-connection-ip') ||
    request.headers.get('x-forwarded-for') ||
    'unknown';

  const record = {
    receivedAt,
    eventType,
    userEmail,
    clientIp,
    data: payload?.data ?? {},
  };

  // 1. Structured audit log in Netlify Functions console
  console.log('[FBR_REBATE_INTAKE]', JSON.stringify(record));

  let webhookDelivered = false;
  let supabaseStored = false;

  // 2. Optional CRM / Webhook forwarding
  const webhookUrl = process.env.REBATES_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const wr = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(record),
      });
      webhookDelivered = wr.ok;
    } catch (err) {
      console.error('[FBR_REBATE_WEBHOOK_ERR]', err?.message || err);
    }
  }

  // 3. Optional Supabase table persistence (`rebate_submissions`)
  const sbUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const sbKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (sbUrl && sbKey) {
    try {
      const sr = await fetch(`${sbUrl.replace(/\/+$/, '')}/rest/v1/rebate_submissions`, {
        method: 'POST',
        headers: {
          apikey: sbKey,
          authorization: `Bearer ${sbKey}`,
          'content-type': 'application/json',
          prefer: 'return=minimal',
        },
        body: JSON.stringify({
          event_type: eventType,
          user_email: userEmail,
          payload: record.data,
          created_at: receivedAt,
        }),
      });
      supabaseStored = sr.ok;
    } catch (err) {
      console.error('[FBR_REBATE_SUPABASE_ERR]', err?.message || err);
    }
  }

  return new Response(
    JSON.stringify({
      ok: true,
      receivedAt,
      mode: supabaseStored ? 'supabase' : webhookDelivered ? 'webhook' : 'logged',
    }),
    {
      status: 200,
      headers: {
        'content-type': 'application/json',
        'cache-control': 'no-store',
      },
    },
  );
};

export const config = { path: '/api/rebates-intake' };
