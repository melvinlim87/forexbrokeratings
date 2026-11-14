'use client';

/**
 * Shared building blocks for the in-depth review pages.
 *
 * - <MarkdownProse>   Renders the full `fullReview` field with interactive
 *                     dropdown pointers, 3-pointer preview limit, and blurred
 *                     gate requiring free member sign-up/sign-in to unlock.
 * - <ReviewsPanel>    Surfaces userReviewsData (Trustpilot, FPA, Reddit,
 *                     common complaints, quotes) when present.
 * - <FactRow>         Small label/value row for quick facts.
 */

import React, { useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ExternalLink,
  MessageSquare,
  Quote,
  Star,
  TrendingUp,
  Users,
  ChevronDown,
  Lock,
  Unlock,
  CheckCircle2,
  Shield,
  Sparkles,
  ArrowRight,
  Eye,
  ListFilter,
  Check,
  Award,
  ThumbsUp,
  Filter,
  AlertTriangle,
} from 'lucide-react';
import { useBrokerAuth } from '@/lib/auth-context';
import MemberGate from '@/components/atlas/MemberGate';

/* ------------------------------------------------------------------
 * fullReview deduplication
 * ------------------------------------------------------------------ */

export function deduplicateReview(content: string): string {
  const sections = content.split(/(?=^# [^\n]+$)/m).filter((s) => s.trim().length > 100);
  if (sections.length <= 1) return content;
  return sections.reduce((a, b) => (a.length >= b.length ? a : b));
}

// Notes about how the research was collected (scraping limits, bot detection) aren't findings about the firm.
const COLLECTION_NOTE = /scraping limitation|bot detection|unavailable due to web/i;

export function stripRedundantSections(content: string, opts: { hasEntityRegulations?: boolean } = {}): string {
  if (!content) return content;
  // Keep every research section; drop only collection notes. A list item or heading that is a note goes
  // entirely ("Spreads: N/A (unavailable due to web scraping…)"); in prose, only the sentence goes.
  return content
    .split('\n')
    .map((line) => line.replace(/\s*\((?:incomplete|partial)[^)]*scraping[^)]*\)/gi, ''))
    .map((line) => {
      if (!COLLECTION_NOTE.test(line)) return line;
      if (/^\s*([*-]|\d+\.|#)/.test(line)) return null;
      const kept = line.split(/(?<=[.!?])\s+/).filter((s) => !COLLECTION_NOTE.test(s)).join(' ');
      return kept.trim() ? kept : null;
    })
    .filter((line): line is string => line !== null)
    .join('\n')
    .trim();
}

/* ------------------------------------------------------------------
 * Milestone Timeline Helper
 * ------------------------------------------------------------------ */

function isMilestoneTable(rows: string[][]): boolean {
  if (rows.length < 2) return false;
  const headers = rows[0].map((h) => h.toLowerCase());
  return (
    (headers.some((h) => /year|date/.test(h)) && headers.some((h) => /mile|event|achieve|history/.test(h))) ||
    rows.slice(1).filter((r) => /^\d{4}$/.test(r[0]?.trim())).length >= 2
  );
}

function MilestoneTimeline({ rows }: { rows: string[][] }) {
  const dataRows = rows.slice(1).filter((r) => r.length >= 2);
  return (
    <div className="my-6 space-y-0">
      <div className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-slate-400">
        Company milestones
      </div>
      <div className="relative pl-6">
        <div className="absolute left-[7px] top-2 bottom-2 w-[2px] rounded-full bg-cyan-400/20" />
        {dataRows.map((row, i) => (
          <div key={i} className="relative mb-4 flex items-start gap-3">
            <div
              className="absolute -left-6 mt-[5px] h-3 w-3 rounded-full border-2 shrink-0 border-cyan-400"
              style={{ background: i === 0 ? '#7FA8FF' : '#0B1120' }}
            />
            <div>
              <span className="mr-2 font-mono text-[13px] font-bold text-cyan-400">
                {row[0]?.trim()}
              </span>
              <span className="text-[14px] leading-[1.6] text-slate-200">
                {row[1]?.trim()}
              </span>
              {row[2] && (
                <div className="mt-0.5 text-[13px] text-slate-400">
                  {row[2].trim()}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
 * Markdown Components Config
 * ------------------------------------------------------------------ */

const MARKDOWN_COMPONENTS = {
  h1: ({ children }: any) => (
    <h2 className="mb-4 mt-8 text-xl sm:text-2xl font-bold text-white tracking-tight">
      {children}
    </h2>
  ),
  h2: ({ children }: any) => (
    <h3 className="mb-3 mt-6 text-lg sm:text-xl font-bold" style={{ color: '#64C8FF' }}>
      {children}
    </h3>
  ),
  h3: ({ children }: any) => (
    <h4 className="mb-2 mt-4 text-base sm:text-lg font-semibold text-cyan-300">
      {children}
    </h4>
  ),
  h4: ({ children }: any) => (
    <h5 className="mb-2 mt-3 text-[13px] sm:text-sm font-semibold uppercase tracking-wider text-slate-300">
      {children}
    </h5>
  ),
  p: ({ children }: any) => (
    <p className="mb-3 text-[14px] sm:text-[15px] leading-[1.75] text-slate-200">
      {children}
    </p>
  ),
  strong: ({ children }: any) => (
    <strong className="font-semibold text-white">{children}</strong>
  ),
  em: ({ children }: any) => <em className="text-slate-100 italic">{children}</em>,
  a: ({ href, children }: any) => (
    <a
      href={href}
      target={href?.startsWith('http') ? '_blank' : undefined}
      rel={href?.startsWith('http') ? 'noopener nofollow' : undefined}
      className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 underline font-medium"
    >
      {children}
      {href?.startsWith('http') && <ExternalLink className="h-3 w-3 inline" />}
    </a>
  ),
  ul: ({ children }: any) => (
    <ul className="my-3 space-y-2 pl-1">
      {children}
    </ul>
  ),
  ol: ({ children }: any) => (
    <ol className="my-3 space-y-2 pl-4 list-decimal text-slate-200 text-[14px]">
      {children}
    </ol>
  ),
  li: ({ children }: any) => (
    <li className="flex items-start gap-2.5 text-[14px] sm:text-[15px] leading-[1.65] text-slate-200">
      <span className="mt-2 h-1.5 w-1.5 rounded-full shrink-0" style={{ background: '#43D9A3', boxShadow: '0 0 6px rgba(67, 217, 163,0.8)' }} />
      <span className="flex-1">{children}</span>
    </li>
  ),
  blockquote: ({ children }: any) => (
    <blockquote className="my-4 rounded-xl p-4 text-[14px] italic text-slate-200" style={{ borderLeft: '4px solid #8EA4FF', background: 'rgba(142, 164, 255,0.08)' }}>
      {children}
    </blockquote>
  ),
  code: ({ children, className }: any) => {
    const isInline = !className?.includes('language-');
    if (isInline) {
      return (
        <code className="rounded px-1.5 py-0.5 font-mono text-[13px] bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
          {children}
        </code>
      );
    }
    return (
      <pre className="my-4 overflow-x-auto rounded-xl p-4 text-[13px] leading-[1.6] bg-slate-950 border border-slate-800 text-slate-200">
        <code className="font-mono">{children}</code>
      </pre>
    );
  },
  table: ({ children, node }: any) => {
    try {
      const rows: string[][] = [];
      const extractText = (n: any): string => {
        if (!n) return '';
        if (typeof n === 'string') return n;
        if (n.type === 'text') return n.value ?? '';
        if (Array.isArray(n.children)) return n.children.map(extractText).join('');
        return '';
      };
      const visitTable = (n: any) => {
        if (!n?.children) return;
        for (const child of n.children) {
          if (child.type === 'tableHead' || child.type === 'tableBody') {
            for (const row of (child.children ?? [])) {
              if (row.type === 'tableRow') {
                rows.push((row.children ?? []).map((cell: any) => extractText(cell)));
              }
            }
          }
        }
      };
      visitTable(node);
      if (isMilestoneTable(rows)) {
        return <MilestoneTimeline rows={rows} />;
      }
    } catch { /* fall through */ }
    return (
      <div className="my-4 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/70 p-1 shadow-inner">
        <table className="w-full border-collapse text-[13px] sm:text-[14px]">{children}</table>
      </div>
    );
  },
  thead: ({ children }: any) => (
    <thead className="border-b border-slate-800 bg-slate-900/90 text-slate-300">{children}</thead>
  ),
  th: ({ children }: any) => (
    <th className="px-3.5 py-2.5 text-left text-[13px] font-bold uppercase tracking-wider text-slate-300">
      {children}
    </th>
  ),
  td: ({ children }: any) => (
    <td className="px-3.5 py-2.5 border-b border-slate-800/60 leading-[1.6] text-slate-200">
      {children}
    </td>
  ),
  hr: () => <hr className="my-6 border-slate-800" />,
  img: () => null,
};

/* ------------------------------------------------------------------
 * Pointer Extractor Helper
 * ------------------------------------------------------------------ */

interface AuditPointer {
  id: string;
  index: number;
  title: string;
  badge?: string;
  badgeColor?: string;
  content: string;
}

function extractBadges(title: string): { badge?: string; badgeColor?: string } {
  const t = title.toLowerCase();
  if (t.includes('tier 1')) return { badge: 'Tier 1 (Top-Tier)', badgeColor: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' };
  if (t.includes('tier 2')) return { badge: 'Tier 2 Regulated', badgeColor: 'bg-sky-500/15 text-sky-300 border-sky-500/30' };
  if (t.includes('tier 3') || t.includes('offshore')) return { badge: 'Tier 3 (Offshore)', badgeColor: 'bg-amber-500/15 text-amber-400 border-amber-500/30' };
  if (t.includes('fca')) return { badge: 'FCA Regulated', badgeColor: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' };
  if (t.includes('cysec')) return { badge: 'CySEC Regulated', badgeColor: 'bg-blue-500/15 text-blue-300 border-blue-500/30' };
  if (t.includes('asic')) return { badge: 'ASIC Regulated', badgeColor: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' };
  if (t.includes('efsa')) return { badge: 'EFSA Regulated', badgeColor: 'bg-sky-500/15 text-sky-300 border-sky-500/30' };
  if (t.includes('account')) return { badge: 'Account Type', badgeColor: 'bg-purple-500/15 text-purple-300 border-purple-500/30' };
  if (t.includes('spread') || t.includes('fee')) return { badge: 'Cost Audit', badgeColor: 'bg-green-500/15 text-green-300 border-green-500/30' };
  if (t.includes('metatrader') || t.includes('platform')) return { badge: 'Platform', badgeColor: 'bg-sky-500/15 text-sky-400 border-sky-500/30' };
  if (t.includes('risk')) return { badge: 'Risk Audit', badgeColor: 'bg-rose-500/15 text-rose-400 border-rose-500/30' };
  return {};
}

function parseAuditPointers(rawMarkdown: string): { intro: string; pointers: AuditPointer[] } {
  const normalized = rawMarkdown.replace(/\r\n/g, '\n');
  
  // Try splitting by H3 headers (e.g. ### 2.2 CySEC...)
  const hasH3 = /^###\s+[^\n]+/m.test(normalized);
  const regex = hasH3 ? /(?=^###\s+[^\n]+$)/m : /(?=^##\s+[^\n]+$)/m;

  const chunks = normalized.split(regex);
  const intro = chunks[0]?.trim() || '';
  const pointerChunks = chunks.slice(1);

  const pointers: AuditPointer[] = pointerChunks.map((chunk, idx) => {
    const lines = chunk.trim().split('\n');
    const headerLine = lines[0] || '';
    const title = headerLine.replace(/^#{2,3}\s+/, '').trim();
    const content = lines.slice(1).join('\n').trim();
    const { badge, badgeColor } = extractBadges(title);

    return {
      id: `pointer-${idx}`,
      index: idx + 1,
      title,
      badge,
      badgeColor,
      content,
    };
  });

  return { intro, pointers };
}

/* ------------------------------------------------------------------
 * <MarkdownProse> — Interactive Dropdown Pointers + Free Gating
 * ------------------------------------------------------------------ */

export function MarkdownProse({
  content,
  hasEntityRegulations,
}: {
  content: string;
  hasEntityRegulations?: boolean;
}) {
  const { isAuthenticated, user, openAuthModal, signIn, signOut } = useBrokerAuth();

  const cleanContent = useMemo(() => {
    const deduped = deduplicateReview(content);
    return stripRedundantSections(deduped, { hasEntityRegulations });
  }, [content, hasEntityRegulations]);

  const { intro, pointers } = useMemo(() => parseAuditPointers(cleanContent), [cleanContent]);

  // Track open state for dropdown pointers (open first 3 by default)
  const [openState, setOpenState] = useState<Record<string, boolean>>(() => ({
    'pointer-0': true,
    'pointer-1': true,
    'pointer-2': true,
  }));

  const togglePointer = (id: string) => {
    setOpenState((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const all: Record<string, boolean> = {};
    pointers.forEach((p) => { all[p.id] = true; });
    setOpenState(all);
  };

  const collapseAll = () => {
    setOpenState({});
  };

  // If no structured pointers found, fallback to standard markdown view
  if (pointers.length === 0) {
    return (
      <div className="ph-prose">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
          {cleanContent}
        </ReactMarkdown>
      </div>
    );
  }

  // Gating rule: First 3 pointers are always accessible
  const previewLimit = 3;
  const unlockedPointers = pointers.slice(0, previewLimit);
  const gatedPointers = pointers.slice(previewLimit);

  return (
    <div className="audit-report-container space-y-6">
      {/* Overview Intro text if present */}
      {intro && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 backdrop-blur-md">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
            {intro}
          </ReactMarkdown>
        </div>
      )}

      {/* Top Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: 'rgba(100, 200, 255,0.10)', border: '1px solid rgba(100, 200, 255,0.30)', color: '#64C8FF', boxShadow: '0 0 10px rgba(100, 200, 255,0.15)' }}>
            <ListFilter className="h-4 w-4" />
          </div>
          <div>
            <span className="text-sm font-bold text-white">
              {pointers.length} Verified Audit Pointers
            </span>
            <div className="text-[13px] text-slate-400">
              Interactive dropdown breakdown
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={expandAll}
            className="rounded-lg px-2.5 py-1 text-[13px] font-semibold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="rounded-lg px-2.5 py-1 text-[13px] font-semibold text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Collapse All
          </button>

          {/* User Auth Status Pill */}
          {isAuthenticated ? (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold" style={{ background: 'rgba(67, 217, 163,0.10)', border: '1px solid rgba(67, 217, 163,0.35)', color: '#43D9A3', boxShadow: '0 0 10px rgba(67, 217, 163,0.15)' }}>
                <Unlock className="h-3 w-3" />
                <span>Unlocked ({user?.name || 'Member'})</span>
              </span>
              <button
                type="button"
                onClick={signOut}
                className="text-[13px] text-slate-400 hover:text-red-400 underline cursor-pointer"
                title="Sign out to test locked preview"
              >
                Lock
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 text-[13px] font-semibold text-amber-400">
                <Lock className="h-3 w-3" />
                <span>3 of {pointers.length} Free</span>
              </span>
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="rounded-lg px-3 py-1 text-[13px] font-bold text-black hover:opacity-90 transition-all cursor-pointer"
                style={{ background: 'linear-gradient(135deg,#64C8FF,#43D9A3)', boxShadow: '0 0 16px rgba(100, 200, 255,0.4)' }}
              >
                Sign Up Free
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Unlocked Banner when Signed In */}
      {isAuthenticated && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between gap-3 rounded-2xl p-3.5 text-sm"
          style={{ border: '1px solid rgba(67, 217, 163,0.30)', background: 'linear-gradient(135deg,rgba(100, 200, 255,0.06),rgba(67, 217, 163,0.04))', boxShadow: '0 0 20px rgba(67, 217, 163,0.08)' }}
        >
          <div className="flex items-center gap-2.5 font-semibold" style={{ color: '#43D9A3' }}>
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Full In-Depth Audit Report Unlocked — Viewing as {user?.email}</span>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="text-[13px] text-slate-400 hover:text-white underline cursor-pointer shrink-0"
          >
            Sign Out (Test Locked Preview)
          </button>
        </motion.div>
      )}

      {/* ── First 3 Important Pointers (Always Unlocked & Interactive) ── */}
      <div className="space-y-3">
        {unlockedPointers.map((p) => {
          const isOpen = !!openState[p.id];

          return (
            <div
              key={p.id}
              id={p.id}
              className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 hover:border-slate-700/80 transition-all shadow-md"
            >
              {/* Dropdown Header Button */}
              <button
                type="button"
                id={`btn-${p.id}`}
                aria-controls={`content-${p.id}`}
                aria-expanded={isOpen}
                onClick={() => togglePointer(p.id)}
                className="w-full flex items-center justify-between gap-3 p-4 sm:p-5 text-left transition-colors hover:bg-white/[0.02] cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-mono text-[13px] font-bold"
                    style={{ background: 'rgba(100, 200, 255,0.10)', border: '1px solid rgba(100, 200, 255,0.30)', color: '#64C8FF', boxShadow: '0 0 10px rgba(100, 200, 255,0.15)' }}
                  >
                    {String(p.index).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] sm:text-[16px] font-bold text-white tracking-tight">
                        {p.title}
                      </span>
                      {p.badge && (
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[13px] font-semibold ${p.badgeColor || 'bg-slate-800 text-slate-300 border-slate-700'}`}>
                          {p.badge}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[13px] text-slate-400 hidden sm:inline">
                    {isOpen ? 'Collapse' : 'Expand'}
                  </span>
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800/60 text-slate-300">
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </div>
                </div>
              </button>

              {/* Dropdown Content */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="content"
                    id={`content-${p.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden border-t border-slate-800/80 bg-slate-950/50 p-4 sm:p-6"
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
                      {p.content}
                    </ReactMarkdown>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* ── Remaining Pointers (Pointer 4+) — Gated or Unlocked ── */}
      {gatedPointers.length > 0 && (
        <div className="relative mt-4">
          {isAuthenticated ? (
            /* Unlocked View: All remaining pointers are fully interactive dropdowns */
            <div className="space-y-3">
              {gatedPointers.map((p) => {
                const isOpen = !!openState[p.id];

                return (
                  <div
                    key={p.id}
                    id={p.id}
                    className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 hover:border-slate-700/80 transition-all shadow-md"
                  >
                    <button
                      type="button"
                      id={`btn-${p.id}`}
                      aria-controls={`content-${p.id}`}
                      aria-expanded={isOpen}
                      onClick={() => togglePointer(p.id)}
                      className="w-full flex items-center justify-between gap-3 p-4 sm:p-5 text-left transition-colors hover:bg-white/[0.02] cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-mono text-[13px] font-bold"
                          style={{ background: 'rgba(142, 164, 255,0.10)', border: '1px solid rgba(142, 164, 255,0.30)', color: '#8EA4FF', boxShadow: '0 0 8px rgba(142, 164, 255,0.15)' }}
                        >
                          {String(p.index).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[15px] sm:text-[16px] font-bold text-white tracking-tight">
                              {p.title}
                            </span>
                            {p.badge && (
                              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[13px] font-semibold ${p.badgeColor || 'bg-slate-800 text-slate-300 border-slate-700'}`}>
                                {p.badge}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[13px] text-slate-400 hidden sm:inline">
                          {isOpen ? 'Collapse' : 'Expand'}
                        </span>
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800/60 text-slate-300">
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                          />
                        </div>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="content"
                          id={`content-${p.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden border-t border-slate-800/80 bg-slate-950/50 p-4 sm:p-6"
                        >
                          <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
                            {p.content}
                          </ReactMarkdown>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Guests: the rest of the audit stays in the page (indexable) but is clipped behind a free sign-up. */
            <MemberGate
              title="Read the full audit, free"
              teaser={<>{gatedPointers.length} more {gatedPointers.length === 1 ? 'section' : 'sections'} for members{gatedPointers.length ? <>, starting with {gatedPointers.slice(0, 3).map((p) => p.title).join(', ')}</> : null}.</>}
              previewHeight={260}
            >
              <div className="space-y-3">
                {gatedPointers.map((p) => (
                  <div key={p.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                    <h4 className="mb-2 text-base font-bold text-slate-200">{String(p.index).padStart(2, '0')} {p.title}</h4>
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
                      {p.content}
                    </ReactMarkdown>
                  </div>
                ))}
              </div>
            </MemberGate>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------
 * <ReviewsPanel>: what traders say, from userReviewsData only.
 * Nothing here is filled in when data is missing: no default scores, counts or quotes.
 * A platform without a confirmed score is shown as such, and an entity with no review
 * data gets links to read the platforms directly.
 * ------------------------------------------------------------------ */

type ReviewSource = {
  platform?: string;
  score?: number;
  maxScore?: number;
  reviewCount?: number;
  url?: string;
};

type QuoteType = {
  text?: string;
  source?: string;
  platform?: string;
  date?: string;
  sentiment?: string;
  stars?: number;
  url?: string;
};

type UserReviewsData = {
  trustpilot?: { rating?: number; reviews?: number; url?: string; ratingHidden?: boolean; alerts?: string[] };
  fpa?: { rating?: number; reviews?: number; url?: string };
  reddit?: string;
  responseTime?: string;
  commonComplaints?: string[];
  redditSentiment?: string;
  sources?: ReviewSource[];
  quotes?: QuoteType[];
};

type PlatformKey = 'trustpilot' | 'fpa' | 'reddit' | 'other';

function platformKey(name = ''): PlatformKey {
  const s = name.toLowerCase();
  if (s.includes('trustpilot')) return 'trustpilot';
  if (s.includes('peace') || s.includes('fpa')) return 'fpa';
  if (s.includes('reddit')) return 'reddit';
  return 'other';
}

const PLATFORM_LABEL: Record<PlatformKey, string> = {
  trustpilot: 'Trustpilot',
  fpa: 'Forex Peace Army',
  reddit: 'Reddit',
  other: 'Other forums',
};

/** Rated platforms from the data, Trustpilot first, one card per platform. */
function ratedSourcesOf(r: UserReviewsData): ReviewSource[] {
  const out: ReviewSource[] = [];
  const seen = new Set<string>();
  const add = (s: ReviewSource) => {
    const k = (s.platform || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!k || seen.has(k) || !(typeof s.score === 'number' && s.score > 0)) return;
    seen.add(k);
    out.push(s);
  };
  if (r.trustpilot && !r.trustpilot.ratingHidden) add({ platform: 'Trustpilot', score: r.trustpilot.rating, maxScore: 5, reviewCount: r.trustpilot.reviews, url: r.trustpilot.url });
  for (const s of r.sources ?? []) add(s);
  if (r.fpa) add({ platform: 'Forex Peace Army', score: r.fpa.rating, maxScore: 5, reviewCount: r.fpa.reviews, url: r.fpa.url });
  return out;
}

const httpUrl = (v: unknown): string | null => (typeof v === 'string' && /^https?:\/\//i.test(v) ? v : null);

/** Alert text as stored ("… Source: https://…"), split so the http(s) link it names can be clicked. */
function alertParts(text: string): { text: string; href?: string }[] {
  const parts: { text: string; href?: string }[] = [];
  const re = /https?:\/\/\S+/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const href = m[0].replace(/[.,;:)]+$/, '');
    if (m.index > last) parts.push({ text: text.slice(last, m.index) });
    parts.push({ text: href.replace(/^https?:\/\/(www\.)?/, ''), href });
    last = m.index + href.length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

const scoreTone = (score: number, max: number) => {
  const p = score / (max || 5);
  return p >= 0.8 ? 'text-atl-mint' : p >= 0.6 ? 'text-atl-ice' : 'text-atl-amber';
};

const SENTIMENT: Record<string, [string, string]> = {
  positive: ['Mostly positive', 'text-atl-mint border-atl-mint/30'],
  mixed: ['Mixed', 'text-atl-amber border-atl-amber/30'],
  negative: ['Mostly negative', 'text-atl-red border-atl-red/30'],
};

export function ReviewsPanel({
  reviews,
  entityName,
  isPropFirm = false,
}: {
  reviews?: UserReviewsData | null;
  entityName?: string;
  isPropFirm?: boolean;
}) {
  const [platform, setPlatform] = useState<PlatformKey | 'all'>('all');
  const [showAll, setShowAll] = useState(false);
  const r: UserReviewsData = reviews ?? {};
  const name = entityName || (isPropFirm ? 'this prop firm' : 'this broker');

  const rated = ratedSourcesOf(r);
  const tpUnconfirmed = r.trustpilot?.ratingHidden ? r.trustpilot : null;
  // Why the score is withheld, in Trustpilot's own terms (a consumer alert or a regulator's warning).
  const tpAlerts = (tpUnconfirmed?.alerts ?? []).filter((a): a is string => typeof a === 'string' && a.trim().length > 0).map((a) => a.trim());
  const reddit = r.reddit?.trim() || '';
  const sentiment = SENTIMENT[(r.redditSentiment || '').toLowerCase()];
  const complaints = (r.commonComplaints ?? []).map((c) => c.trim()).filter(Boolean);
  const quotes = (r.quotes ?? []).filter((q) => q.text && q.text.trim().length > 0);
  const quotePlatforms = Array.from(new Set(quotes.map((q) => platformKey(q.source || q.platform))));
  const shown = quotes.filter((q) => platform === 'all' || platformKey(q.source || q.platform) === platform);
  const visible = showAll ? shown : shown.slice(0, 6);
  const hasData = rated.length > 0 || tpUnconfirmed || reddit || complaints.length > 0 || quotes.length > 0;

  const search = encodeURIComponent(name);

  return (
    <section id="community-reviews" aria-labelledby="community-reviews-title" className="rounded-3xl ph-glass-strong p-5 md:p-7">
      <h2 id="community-reviews-title" className="font-display text-[26px] font-semibold leading-tight text-atl-ice">
        What traders say about {name}
      </h2>
      <p className="mt-1.5 text-[14px] text-atl-steel">
        Scores and review counts as shown on each platform when we checked. Quotes come from public reviews; follow the links to read them in full.
      </p>

      {!hasData && (
        <div className="mt-5 rounded-2xl border border-atl-line bg-white/[0.02] p-4 text-[14px] leading-relaxed text-atl-steel">
          We haven&apos;t collected trader reviews for {name} yet, so we don&apos;t show a score. You can read them directly on{' '}
          <a className="atl-link" href={`https://www.trustpilot.com/search?query=${search}`} target="_blank" rel="noopener noreferrer nofollow">Trustpilot</a>
          {!isPropFirm && (
            <>
              ,{' '}
              <a className="atl-link" href={`https://www.forexpeacearmy.com/community/search/?q=${search}`} target="_blank" rel="noopener noreferrer nofollow">Forex Peace Army</a>
            </>
          )}{' '}
          and{' '}
          <a className="atl-link" href={`https://www.reddit.com/search/?q=${encodeURIComponent(`${name} ${isPropFirm ? 'prop firm' : 'broker'}`)}`} target="_blank" rel="noopener noreferrer nofollow">Reddit</a>.
        </div>
      )}

      {(rated.length > 0 || tpUnconfirmed || reddit) && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rated.map((s) => (
            <div key={s.platform} className="rounded-2xl border border-atl-line bg-white/[0.02] p-4">
              <div className="text-[14px] font-semibold text-atl-ice">{s.platform}</div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className={`tnum text-[30px] font-semibold leading-none ${scoreTone(s.score as number, s.maxScore || 5)}`}>{(s.score as number).toFixed(1)}</span>
                <span className="text-[14px] text-atl-steel">/ {s.maxScore || 5}</span>
              </div>
              {typeof s.reviewCount === 'number' && s.reviewCount > 0 && (
                <div className="mt-1 text-[13px] text-atl-steel">{s.reviewCount.toLocaleString('en-US')} reviews</div>
              )}
              {s.url && (
                <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="atl-link mt-3 inline-flex items-center gap-1 text-[13px]">
                  Read on {s.platform} <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          ))}
          {tpUnconfirmed && (
            <div className={`rounded-2xl border bg-white/[0.02] p-4 ${tpAlerts.length > 0 ? 'border-atl-amber/40 sm:col-span-2' : 'border-atl-line'}`}>
              <div className="text-[14px] font-semibold text-atl-ice">Trustpilot</div>
              {tpAlerts.length > 0 ? (
                <>
                  <div className="mt-2 flex items-center gap-1.5 text-[15px] text-atl-amber">
                    <AlertTriangle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    Score withheld
                  </div>
                  <ul className="mt-1.5 space-y-1.5">
                    {tpAlerts.map((a) => (
                      <li key={a} className="break-words text-[14px] leading-relaxed text-[#C9D6E5]">
                        {alertParts(a).map((p, i) =>
                          p.href ? (
                            <a key={i} href={p.href} target="_blank" rel="noopener noreferrer nofollow" className="atl-link break-words">
                              {p.text.split('/').map((seg, j) => (
                                <React.Fragment key={j}>
                                  {j > 0 && <>/<wbr /></>}
                                  {seg}
                                </React.Fragment>
                              ))}
                              <ExternalLink className="ml-1 inline h-3 w-3 align-[-1px]" aria-hidden="true" />
                            </a>
                          ) : (
                            <React.Fragment key={i}>{p.text}</React.Fragment>
                          ),
                        )}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[13px] leading-relaxed text-atl-steel">
                    We don&apos;t show a score for a profile that carries this notice.{tpUnconfirmed.reviews ? ` Trustpilot lists ${tpUnconfirmed.reviews.toLocaleString('en-US')} reviews.` : ''}
                  </p>
                </>
              ) : (
                <>
                  <div className="mt-2 text-[15px] text-atl-amber">Rating not confirmed</div>
                  <p className="mt-1 text-[13px] leading-relaxed text-atl-steel">
                    We couldn&apos;t confirm the score{tpUnconfirmed.reviews ? ` on its ${tpUnconfirmed.reviews.toLocaleString('en-US')} reviews` : ''}, so we don&apos;t show one.
                  </p>
                </>
              )}
              {tpUnconfirmed.url && (
                <a href={tpUnconfirmed.url} target="_blank" rel="noopener noreferrer nofollow" className="atl-link mt-3 inline-flex items-center gap-1 text-[13px]">
                  Read on Trustpilot <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          )}
          {reddit && (
            <div className="rounded-2xl border border-atl-line bg-white/[0.02] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-semibold text-atl-ice">Reddit</span>
                {sentiment && <span className={`rounded-full border px-2 py-0.5 text-[13px] ${sentiment[1]}`}>{sentiment[0]}</span>}
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-atl-steel">{reddit}</p>
              <a
                href={`https://www.reddit.com/search/?q=${encodeURIComponent(`${name} ${isPropFirm ? 'prop firm' : 'broker'}`)}`}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="atl-link mt-3 inline-flex items-center gap-1 text-[13px]"
              >
                Search Reddit <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </div>
      )}

      {complaints.length > 0 && (
        <div className="mt-6">
          <h3 className="text-[16px] font-semibold text-atl-ice">Most common complaints</h3>
          <ul className="mt-2.5 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {complaints.map((c) => (
              <li key={c} className="flex gap-2 text-[14px] leading-relaxed text-atl-steel">
                <AlertTriangle className="mt-1 h-3.5 w-3.5 flex-shrink-0 text-atl-amber" aria-hidden="true" />
                {c}
              </li>
            ))}
          </ul>
        </div>
      )}

      {quotes.length > 0 && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[16px] font-semibold text-atl-ice">In traders&apos; words</h3>
            {quotePlatforms.length > 1 && (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter quotes by platform">
                {(['all', ...quotePlatforms] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => { setPlatform(k); setShowAll(false); }}
                    aria-pressed={platform === k}
                    className={`rounded-full border px-3 py-1 text-[13px] transition-colors ${platform === k ? 'border-atl-arc/50 bg-atl-arc/10 text-atl-ice' : 'border-atl-line text-atl-steel hover:text-atl-ice'}`}
                  >
                    {k === 'all' ? `All (${quotes.length})` : PLATFORM_LABEL[k]}
                  </button>
                ))}
              </div>
            )}
          </div>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {visible.map((q, i) => {
              const tone = SENTIMENT[(q.sentiment || '').toLowerCase()];
              const reviewUrl = httpUrl(q.url);
              const stars = typeof q.stars === 'number' && Number.isInteger(q.stars) && q.stars >= 1 && q.stars <= 5 ? q.stars : null;
              const sourceName = q.source || q.platform || 'Public review';
              return (
                <li key={`${i}-${q.text?.slice(0, 24)}`} className="rounded-2xl border border-atl-line bg-white/[0.02] p-4">
                  <p className="text-[14px] leading-relaxed text-[#C9D6E5]">&ldquo;{q.text?.trim()}&rdquo;</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[13px] text-atl-steel">
                    {stars !== null && (
                      <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${stars} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} className={`h-3.5 w-3.5 ${n <= stars ? 'text-atl-amber' : 'text-atl-steel/40'}`} fill={n <= stars ? 'currentColor' : 'none'} aria-hidden="true" />
                        ))}
                      </span>
                    )}
                    {reviewUrl ? (
                      <a href={reviewUrl} target="_blank" rel="noopener noreferrer nofollow" title={`Read this review on ${sourceName}`} className="atl-link inline-flex items-center gap-1">
                        <span>{sourceName}</span>
                        {q.date && <span className="tnum">/ {q.date}</span>}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <>
                        <span>{sourceName}</span>
                        {q.date && <span className="tnum">/ {q.date}</span>}
                      </>
                    )}
                    {tone && <span className={`rounded-full border px-2 py-0.5 text-[13px] ${tone[1]}`}>{q.sentiment?.toLowerCase() === 'negative' ? 'Critical' : q.sentiment?.toLowerCase() === 'positive' ? 'Positive' : 'Mixed'}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
          {shown.length > 6 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="atl-link mt-3 text-[14px]">
              {showAll ? 'Show fewer' : `Show all ${shown.length}`}
            </button>
          )}
        </div>
      )}

      {r.responseTime && (
        <p className="mt-6 text-[14px] text-atl-steel">
          <span className="text-atl-ice">Support response, as traders report it:</span> {r.responseTime}
        </p>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------
 * <FactRow>
 * ------------------------------------------------------------------ */

export function FactRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b pb-2.5" style={{ borderColor: 'var(--ph-border-subtle)' }}>
      <span className="text-[13px] uppercase tracking-[0.1em]" style={{ color: 'var(--ph-text-3)' }}>
        {label}
      </span>
      <span className="text-right text-[14px] font-medium" style={{ color: 'var(--ph-text-1)' }}>
        {value}
      </span>
    </div>
  );
}
