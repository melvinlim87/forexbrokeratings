// Central-bank press feeds (official RSS). The title and the bank's own lead text are used as published; nothing is
// rewritten. Skipped on purpose: PBoC English site (its robots.txt disallows all automated access).
import crypto from 'node:crypto';
import { getText } from '../lib/http.mjs';
import { parseFeed } from '../lib/xml.mjs';
import { classifyCentralBank, isRoutine } from '../lib/impact.mjs';

const BANKS = [
  { id: 'fed', name: 'Federal Reserve', region: 'US', currencies: ['USD'], feeds: ['https://www.federalreserve.gov/feeds/press_monetary.xml', 'https://www.federalreserve.gov/feeds/press_all.xml'] },
  { id: 'ecb', name: 'European Central Bank', region: 'Eurozone', currencies: ['EUR'], feeds: ['https://www.ecb.europa.eu/rss/press.xml'] },
  { id: 'boe', name: 'Bank of England', region: 'UK', currencies: ['GBP'], feeds: ['https://www.bankofengland.co.uk/rss/news'] },
  { id: 'boj', name: 'Bank of Japan', region: 'Japan', currencies: ['JPY'], feeds: ['https://www.boj.or.jp/en/rss/whatsnew.xml'] },
  { id: 'rba', name: 'Reserve Bank of Australia', region: 'Australia', currencies: ['AUD'], feeds: ['https://www.rba.gov.au/rss/rss-cb-media-releases.xml'] },
  { id: 'boc', name: 'Bank of Canada', region: 'Canada', currencies: ['CAD'], feeds: ['https://www.bankofcanada.ca/content_type/press-releases/feed/'] },
  { id: 'rbnz', name: 'Reserve Bank of New Zealand', region: 'New Zealand', currencies: ['NZD'], feeds: ['https://www.rbnz.govt.nz/feeds/news'] },
  { id: 'snb', name: 'Swiss National Bank', region: 'Switzerland', currencies: ['CHF'], feeds: ['https://www.snb.ch/public/en/rss/pressrel'] },
];

const lead = (text, max = 300) => {
  if (!text) return '';
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
  return stop > 120 ? cut.slice(0, stop + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`;
};

export default {
  id: 'central-banks',
  name: 'Central bank press feeds',
  async fetchItems(ctx) {
    const out = [];
    for (const bank of BANKS) {
      const seen = new Set();
      for (const feed of bank.feeds) {
        let items;
        try { items = parseFeed(await getText(feed, { accept: 'application/rss+xml, application/xml, text/xml' })); }
        catch (e) { ctx.note(`${bank.name}: ${e.message}`); continue; }
        ctx.count(bank.id, items.length);
        for (const it of items) {
          const when = new Date(it.date);
          if (!it.title || !it.link || Number.isNaN(+when) || seen.has(it.link)) continue;
          seen.add(it.link);
          const title = it.title.replace(/^\d{4}-\d{2}-\d{2}\s+-\s+/, ''); // SNB prefixes the date
          if (isRoutine(title)) continue;
          out.push({
            id: `${bank.id}-${crypto.createHash('sha1').update(it.guid || it.link).digest('hex').slice(0, 10)}`,
            source: bank.name,
            sourceUrl: it.link,
            title,
            summary: (it.description && it.description !== it.title ? lead(it.description) : '') || `Press release from the ${bank.name}.`,
            publishedAt: when.toISOString(),
            publishedAtKind: 'official',
            region: bank.region,
            currencies: bank.currencies,
            ...classifyCentralBank(title),
            language: 'en',
          });
        }
      }
    }
    return out;
  },
};
