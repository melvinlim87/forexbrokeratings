// EXAMPLE of a licensed newswire source. This file is not loaded by the ingest.
//
// To use a licensed feed (for example Jin10 flash news, only after a licence from Jin10 that allows storing,
// translating and republishing it on this site; or any other newswire with a licence):
//   1. Copy this file to scripts/news/private/jin10.mjs (that folder is git-ignored) and fill in the fetch.
//   2. Put the licence key in .env.local (JIN10_API_KEY=...) and add  NEWS_EXTRA_SOURCES=scripts/news/private/jin10.mjs
//   3. Run  node scripts/news/run.mjs
// Items marked language 'zh' are translated to English by the Claude Haiku step when ANTHROPIC_API_KEY is set; the
// original text is kept in item.original. Without the key they are written untranslated and hidden from /news/.
//
// Keep to the licence: show only what it allows, keep the attribution, and do not add investment advice.

export default {
  id: 'licensed-example',
  name: 'Licensed newswire (example)',
  enabled: (env) => (env.LICENSED_FEED_KEY ? true : 'off: no LICENSED_FEED_KEY'),
  async fetchItems(ctx) {
    // const res = await fetch('https://licensed-vendor.example/flash', { headers: { authorization: `Bearer ${ctx.env.LICENSED_FEED_KEY}` } });
    // const rows = await res.json();
    const rows = [];
    return rows.map((r) => ({
      id: `licensed-${r.id}`,
      source: 'Licensed newswire (name it as the licence requires)',
      sourceUrl: r.url,
      title: r.title,
      summary: r.content,
      publishedAt: new Date(r.time).toISOString(),
      publishedAtKind: 'official',
      region: 'Global',
      currencies: [],
      category: 'other',
      impact: 'medium', // decide by rule, not by the vendor's own importance flag, unless the licence says to use it
      language: 'zh',
      licence: 'Licensed from <vendor>; see agreement ref <ref>',
    }));
  },
};
