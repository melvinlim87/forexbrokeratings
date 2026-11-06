export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  category: string;
  content: string;
  /** True for a draft (`draft: true` in the frontmatter): hidden from the production build until it is approved. */
  draft: boolean;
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

function extractExcerpt(content: string): string {
  // 1. Try YAML frontmatter description field
  const frontmatterMatch = content.match(/^---\s*\n([\s\S]*?)\n---/);
  if (frontmatterMatch) {
    const yaml = frontmatterMatch[1];
    const descMatch = yaml.match(/^description:\s*["'](.+?)["']\s*$/m);
    if (descMatch) return descMatch[1].replace(/\\"/g, '"').trim();
  }

  // 2. Try inline Meta Description bold pattern (old format)
  const metaMatch = content.match(/\*\*Meta Description:\*\*\s*(.+?)(?:\n|$)/);
  if (metaMatch) return metaMatch[1].trim();

  // 3. Fallback: get the first paragraph after the title/frontmatter
  const bodyContent = frontmatterMatch
    ? content.slice(frontmatterMatch[0].length)
    : content;
  const lines = bodyContent.split('\n').filter(l => l.trim());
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
  const match = body.match(/^\s*#\s+(.+?)(?:\n|$)/);
  if (match) return match[1].trim();
  return fallback.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

function categorize(slug: string): string {
  if (slug.includes('-vs-') || slug.includes('-comparison')) return 'Comparison';
  if (slug.includes('best-forex-brokers')) return 'Rankings';
  return 'Broker Reviews';
}

// Frontmatter categories that are taken as written; every other article keeps the category derived from its slug.
const FRONTMATTER_CATEGORIES = new Set(['Market news']);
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
      .map(f => f.replace(/\.md$/, ''))
      .filter(slug => INCLUDE_DRAFTS || !isDraft(readArticleFile(slug)));
  } catch {
    return [];
  }
}

function metaFrom(slug: string, content: string): Omit<Article, 'content'> {
  const { meta } = parseFrontmatter(content);
  return {
    slug,
    title: extractTitle(content, slug),
    excerpt: extractExcerpt(content),
    date: /^\d{4}-\d{2}-\d{2}$/.test(meta.date ?? '') ? meta.date : DEFAULT_DATE,
    category: FRONTMATTER_CATEGORIES.has(meta.category) ? meta.category : categorize(slug),
    draft: isDraft(content),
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
    };
  }
}

export function getAllArticleMeta(): Omit<Article, 'content'>[] {
  return getArticleSlugs().map(slug => getArticleMeta(slug));
}

export async function getArticleBySlug(slug: string): Promise<Article> {
  const raw = readArticleFile(slug);
  if (!INCLUDE_DRAFTS && isDraft(raw)) throw new Error(`Article "${slug}" is a draft`);

  return {
    ...metaFrom(slug, raw),
    content: parseFrontmatter(raw).body,
  };
}
