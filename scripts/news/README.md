# Market news ingest

Reads public, official sources and writes the newest 200 items to `public/news-feed.json`, which the `/news/` page and the home-page strip read at build time. It also writes blog drafts with charts for high-impact events. Nothing here is deployed, and nothing is a trading signal.

```bash
node scripts/news/run.mjs              # fetch, classify, write public/news-feed.json
node scripts/news/run.mjs --refresh    # ignore the 30-minute response cache
node scripts/news/run.mjs --dry        # print the report only
node scripts/news/drafts.mjs           # regenerate blog drafts and charts from the feed and official data
```

Needs Node 18 or later. Keys are optional and live in `.env.local` (never printed or logged):

| Variable | Effect |
| --- | --- |
| `ANTHROPIC_API_KEY` | Turns on the translation step (Claude Haiku, `claude-haiku-5-5`, official `@anthropic-ai/sdk`). Only items that are not in English use it; the version-1 sources are all English, so nothing is sent today. |
| `FRED_API_KEY` | Adds US CPI, unemployment, payrolls and GDP from FRED. |
| `BLS_API_OPT_IN=1` | Switches on the BLS public API (see below). |
| `NEWS_EXTRA_SOURCES` | Comma-separated paths to extra source modules, for example a licensed feed. |
| `NEWS_TRANSLATE_MODEL` | Overrides the translation model. |

## Sources in version 1

| Source | What | Status |
| --- | --- | --- |
| Fed, ECB, BoE, BoJ, RBA, BoC, RBNZ, SNB | Official press RSS | Works, no key |
| ONS (UK) | CPI, unemployment, GDP, retail sales from the time-series JSON; includes release dates | Works, no key |
| Eurostat | Euro-area HICP (`prc_hicp_minr`), unemployment, GDP, retail trade | Works, no key |
| ABS (Australia) | Monthly CPI, SDMX data API | Works, no key; the API gives no release time, so items are dated when first seen |
| ECB reference rates | Daily EUR rates for the market-context statistics (`drafts.mjs`) | Works, no key |
| NY Fed | Effective federal funds rate and target range for the FOMC chart | Works, no key |
| Fed meeting calendar | FOMC decision dates for the statistics | Works |
| FRED | US data | Off until `FRED_API_KEY` is set |
| BLS public API v1 | US CPI, unemployment, payrolls | Off: `api.bls.gov` serves a robots.txt that disallows everything. The BLS also publishes the API for programmatic use, so this is the owner's call: set `BLS_API_OPT_IN=1` to read it. The code is written but has not been run |
| PBoC English site | Press releases | Not used: its robots.txt disallows all automated access |
| Statistics Canada | Web Data Service | Not used: the service returned its "unavailable" page when tried, on every request |

Every fetch goes through `lib/http.mjs`: it identifies itself, checks robots.txt, waits 1.2 seconds between requests to the same host and caches responses in `scripts/news/.cache/` (git-ignored).

## Impact rules (`lib/impact.mjs`, shown on /news/)

- High: central-bank rate decisions and policy statements; CPI, employment, GDP and retail-sales releases.
- Medium: monetary-policy minutes, economic projections, policy and financial-stability reports.
- Low: everything else.

Routine items (balance-sheet tables, discount-rate minutes and similar) are dropped.

## Item shape

`{ id, source, sourceUrl, title, summary, publishedAt, region, currencies, category, impact }` plus `publishedAtKind` (`official`, or `observed` when the source gives no time and `publishedAt` is when we first saw it), `language`, and for statistics `data: { period, value, unit, previous }`. The summary is the publisher's own lead text or a short factual line. Figures the source does not publish as a rate (UK retail sales change) are computed from its index and say so.

## Plugging in a licensed feed (for example Jin10)

Jin10 flash news is copyrighted and is not used here. If the owner licenses it, or another newswire, whose licence allows storing, translating and showing the text on this site:

1. Copy `sources/licensed.example.mjs` to `scripts/news/private/<name>.mjs` (git-ignored) and fill in the fetch. A source is `{ id, name, enabled(env), fetchItems(ctx) }` returning items in the shape above.
2. Put the licence key in `.env.local` and list the module in `NEWS_EXTRA_SOURCES`.
3. Mark Chinese items `language: 'zh'`. With `ANTHROPIC_API_KEY` set, `lib/translate.mjs` translates title and summary to English (faithfully, no additions) and keeps the original in `item.original`. Without the key, untranslated items stay out of the feed.
4. Set `impact` by the public rules, not by the vendor's own importance flag, unless the licence says otherwise. Keep the attribution the licence requires.

## Blog drafts

`drafts.mjs` writes `content/articles/<slug>.md` with `draft: true` and a chart at `public/news-charts/<slug>.svg`. Version 1 writes two:

- `uk-cpi-inflation-september-2026`: ONS figures, 24-month chart, Bank of England context, and GBP/USD and EUR/GBP moves on past CPI release days (release dates from the ONS's own per-value dates).
- `fomc-statement-september-2026`: the Fed's statement, a 24-month chart of the federal funds rate and target range, and EUR/USD and USD/JPY moves on past FOMC decision days.

The blog loader (`lib/articles.ts`) leaves a draft out of the production build (static params, sitemap, blog index) and refuses to load it; `next dev` shows it with a "Draft, not published" banner and `noindex`. To publish: review the text, set `draft: false` (or delete the line), add the article to `lib/articles-meta.ts` so it appears in the blog list, and rebuild. A file whose `draft:` line is no longer `true` is never overwritten by the generator.

Market context is historical statistics only: the average size and range of the move in the ECB reference rate around past releases, next to the average for all days, with the sample size and a plain note that it is not a forecast or trade recommendation. The standard CFD risk warning is included. No buy or sell calls. Publishing signals is a legal decision for the owner (investment-advice rules in the UK, EU and Australia).

## Running it on a schedule later (nothing is set up)

The site is a static export, so new items appear after a rebuild.

- Cron or Task Scheduler on a machine that has the repo: run `node scripts/news/run.mjs`, then the normal build and deploy.
- GitHub Actions cron: check out, `npm ci`, run the script, build, publish.
- Netlify: a scheduled function (`netlify/functions/news-refresh.mjs` with `export const config = { schedule: '*/30 * * * *' }`) cannot write the repo or run `next build`, so have it call a Netlify build hook, and have the build command run `node scripts/news/run.mjs && next build`. Most sources update a few times a day, so every 30 to 60 minutes is plenty.

Keep the 1.2-second host gap and the cache, and keep `ANTHROPIC_API_KEY` and `FRED_API_KEY` in the host's environment settings, not in the repo.
