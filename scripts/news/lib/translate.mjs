// Translation step for sources that are not in English (a licensed Chinese newswire, for example). Uses Claude Haiku
// through the official Anthropic SDK when ANTHROPIC_API_KEY is set. Without the key, or without the SDK installed, the
// step is skipped and untranslated items are left out of the published feed. The key is read from the environment
// only and is never printed or logged. The version-1 sources are all English, so nothing is sent to the API today.

const MODEL = process.env.NEWS_TRANSLATE_MODEL || 'claude-haiku-5-5';
const BATCH = 15;

const SYSTEM = 'You translate financial news into English. Translate faithfully: keep every number, unit, date, name and ticker exactly. '
  + 'Do not add, remove, explain or soften anything, and add no opinion, forecast or trading suggestion. '
  + 'Return only a JSON array of objects {"id","title","summary"}, one per input item, in the same order.';

export async function translateItems(items, env, note) {
  const pending = items.filter((i) => i.language && i.language !== 'en' && !i.original);
  if (!pending.length) return items;
  if (!env.ANTHROPIC_API_KEY) { note(`translation skipped: ${pending.length} non-English item(s) kept out of the feed (no ANTHROPIC_API_KEY)`); return items; }
  let Anthropic;
  try { ({ default: Anthropic } = await import('@anthropic-ai/sdk')); }
  catch { note('translation skipped: @anthropic-ai/sdk is not installed (run npm install)'); return items; }
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const byId = new Map(items.map((i) => [i.id, i]));
  for (let at = 0; at < pending.length; at += BATCH) {
    const batch = pending.slice(at, at + BATCH);
    try {
      const msg = await client.messages.create({
        model: MODEL,
        max_tokens: 4000,
        system: SYSTEM,
        messages: [{ role: 'user', content: JSON.stringify(batch.map((i) => ({ id: i.id, title: i.title, summary: i.summary }))) }],
      });
      const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
      const rows = JSON.parse(text.slice(text.indexOf('['), text.lastIndexOf(']') + 1));
      for (const r of rows) {
        const it = byId.get(r.id);
        if (!it || typeof r.title !== 'string' || !r.title.trim()) continue;
        it.original = { language: it.language, title: it.title, summary: it.summary };
        it.title = r.title.trim();
        it.summary = typeof r.summary === 'string' ? r.summary.trim() : it.summary;
        it.language = 'en';
        it.translatedBy = MODEL;
      }
    } catch (e) { note(`translation batch failed: ${e.status || ''} ${String(e.message).replace(/sk-[\w-]+/g, '[key]').slice(0, 120)}`); }
  }
  return items;
}
