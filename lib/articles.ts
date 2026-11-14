export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  category: string;
  content: string;
  /** True for a draft (`draft: true` in the frontmatter): hidden from the production build until it is approved. */
  draft: boolean;
  readTime?: string;
  tags?: string[];
}

function slugify(filename: string): string {
  return filename.replace(/\.md$/, '');
}

// Frontmatter is the block of `key: value` lines between the first two `---` lines. Values may be JSON strings.
function parseFrontmatter(content: string): { meta: Record<string, string>; body: string } {
  const match = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
  if (!match) return { meta: {}, body: content };
  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (/^".*"$/.test(value) || /^'.*'$/.test(value)) {
      try { value = value.startsWith('"') ? JSON.parse(value) : value.slice(1, -1); } catch { value = value.slice(1, -1); }
    }
    meta[kv[1]] = value;
  }
  return { meta, body: content.slice(match[0].length) };
}

export function parseTags(raw?: string): string[] {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map(x => String(x).trim()).filter(Boolean);
    } catch {
      return trimmed
        .slice(1, -1)
        .split(',')
        .map(s => s.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
    }
  }
  return trimmed
    .split(',')
    .map(s => s.trim().replace(/^['"]|['"]$/g, ''))
    .filter(Boolean);
}

export function calculateReadTime(markdownBody: string): string {
  const plain = markdownBody
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*|`_\-\[\]()]/g, ' ')
    .trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.round(words / 220));
  return `${minutes} min read`;
}

function extractExcerpt(content: string): string {
  const { meta, body } = parseFrontmatter(content);
  // 1. Try YAML frontmatter description field
  if (meta.description && meta.description.trim()) {
    return meta.description.trim();
  }

  // 2. Try inline Meta Description bold pattern (old format)
  const metaMatch = content.match(/\*\*Meta Description:\*\*\s*(.+?)(?:\r?\n|$)/);
  if (metaMatch) return metaMatch[1].trim();

  // 3. Fallback: get the first paragraph after the title/frontmatter
  const lines = body.split(/\r?\n/).filter(l => l.trim());
  for (const line of lines) {
    if (line.startsWith('#')) continue;
    if (line.startsWith('---')) continue;
    if (line.startsWith('*')) continue; // bold lines and italic "Last Updated" bylines
    if (line.startsWith('>')) continue;
    if (line.trim().length > 30) return line.trim().slice(0, 200) + '...';
  }
  return 'Expert forex broker analysis and review.';
}

function extractTitle(content: string, fallback: string): string {
  const { meta, body } = parseFrontmatter(content);
  if (meta.title) return meta.title;
  const match = body.match(/^\s*#\s+(.+?)(?:\r?\n|$)/);
  if (match) return match[1].trim();
  return fallback.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

export function categorize(slug: string): string {
  if (slug.includes('prop-firm')) return 'Prop Trading';
  if (slug.includes('verify-forex-broker') || slug.includes('-licence') || slug.includes('-scam')) return 'Trader Safety';
  if (slug.includes('cashback') || slug.includes('rebate')) return 'Trading Strategy';
  if (
    slug.includes('nvidia') ||
    slug.includes('xauusd') ||
    slug.includes('central-bank') ||
    slug.includes('fomc') ||
    slug.includes('cpi-inflation')
  ) {
    return 'Market Intelligence';
  }
  if (slug.includes('-vs-') || slug.includes('-comparison')) return 'Comparison';
  if (slug.includes('best-forex-brokers') || (slug.startsWith('best-') && slug.includes('brokers'))) return 'Rankings';
  return 'Broker Reviews';
}

// Frontmatter categories that are taken as written; every other article keeps the category derived from its slug.
export const FRONTMATTER_CATEGORIES = new Set([
  'Market Intelligence',
  'Trading Strategy',
  'Trader Safety',
  'Prop Trading',
  'Market news',
  'Broker Reviews',
  'Comparison',
  'Rankings',
]);
const DEFAULT_DATE = '2026-03-28';

import fs from 'fs';
import path from 'path';

const ARTICLES_DIR = path.join(process.cwd(), 'content', 'articles');

// Drafts (`draft: true`) are left out of the production build, so they never reach the exported site, the sitemap or
// the blog index. `next dev` shows them for review; INCLUDE_DRAFT_ARTICLES=1 shows them in any build.
const INCLUDE_DRAFTS = process.env.NODE_ENV !== 'production' || process.env.INCLUDE_DRAFT_ARTICLES === '1';

function readArticleFile(slug: string): string {
  return fs.readFileSync(path.join(ARTICLES_DIR, `${slug}.md`), 'utf-8');
}

function isDraft(content: string): boolean {
  return (parseFrontmatter(content).meta.draft ?? '').trim().toLowerCase() === 'true';
}

// Get all article slugs from the articles directory
export function getArticleSlugs(): string[] {
  try {
    const files = fs.readdirSync(ARTICLES_DIR);
    return files
      .filter(f => f.endsWith('.md'))
      .map(f => slugify(f))
      .filter(slug => INCLUDE_DRAFTS || !isDraft(readArticleFile(slug)));
  } catch {
    return [];
  }
}

function metaFrom(slug: string, content: string): Omit<Article, 'content'> {
  const { meta, body } = parseFrontmatter(content);
  const tags = parseTags(meta.tags);
  return {
    slug,
    title: extractTitle(content, slug),
    excerpt: extractExcerpt(content),
    date: /^\d{4}-\d{2}-\d{2}$/.test(meta.date ?? '') ? meta.date : DEFAULT_DATE,
    category: FRONTMATTER_CATEGORIES.has(meta.category) ? meta.category : categorize(slug),
    draft: isDraft(content),
    readTime: meta.readTime?.trim() || calculateReadTime(body),
    ...(tags.length > 0 ? { tags } : {}),
  };
}

export function getArticleMeta(slug: string): Omit<Article, 'content'> {
  const slugClean = slug.replace(/\.md$/, '');

  try {
    return metaFrom(slugClean, readArticleFile(slugClean));
  } catch {
    return {
      slug: slugClean,
      title: slugClean.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      excerpt: 'Expert forex broker analysis and review.',
      date: DEFAULT_DATE,
      category: categorize(slugClean),
      draft: false,
      readTime: '10 min read',
    };
  }
}

export function getAllArticleMeta(): Omit<Article, 'content'>[] {
  return getArticleSlugs()
    .map(slug => getArticleMeta(slug))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export async function getArticleBySlug(slug: string): Promise<Article> {
  const raw = readArticleFile(slug);
  if (!INCLUDE_DRAFTS && isDraft(raw)) throw new Error(`Article "${slug}" is a draft`);

  return {
    ...metaFrom(slug, raw),
    content: parseFrontmatter(raw).body,
  };
}
