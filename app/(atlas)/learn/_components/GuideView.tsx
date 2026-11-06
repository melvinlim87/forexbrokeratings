import Link from 'next/link';
import type { LearnGuide, LearnBlock } from '@/content/learn/types';
import { RichText, plain } from './RichText';

const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function Block({ b }: { b: LearnBlock }) {
  switch (b.t) {
    case 'p':
      return <p className="mt-3 text-[16px] leading-[1.75] text-[#B3C3D6]"><RichText text={b.text} /></p>;
    case 'ul':
      return (
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[16px] leading-[1.7] text-[#B3C3D6] marker:text-atl-arc">
          {b.items.map((i, k) => <li key={k}><RichText text={i} /></li>)}
        </ul>
      );
    case 'ol':
      return (
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[16px] leading-[1.7] text-[#B3C3D6] marker:text-atl-arc">
          {b.items.map((i, k) => <li key={k}><RichText text={i} /></li>)}
        </ol>
      );
    case 'note':
      return (
        <aside className="atl-panel mt-4 p-4">
          {b.title && <p className="text-[14px] font-semibold text-atl-ice">{b.title}</p>}
          <p className="mt-1 text-[14.5px] leading-relaxed text-atl-steel"><RichText text={b.text} /></p>
        </aside>
      );
    case 'table':
      return (
        <div className="mt-4 overflow-x-auto rounded-[10px] border border-atl-line">
          <table className="w-full min-w-[520px] border-collapse text-left text-[14.5px]">
            <thead>
              <tr className="bg-[#0A1422] text-atl-ice">
                {b.head.map((h) => <th key={h} scope="col" className="px-3 py-2.5 font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i} className="border-t border-atl-line align-top text-[#B3C3D6]">
                  {r.map((c, j) => <td key={j} className="px-3 py-2.5"><RichText text={c} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function GuideView({ guide }: { guide: LearnGuide }) {
  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-[1100px] px-4 pb-24 pt-8 md:px-8 md:pt-12">
        <nav aria-label="Breadcrumb" className="text-[13px] text-atl-steel">
          <Link href="/learn/" className="atl-link">Learn</Link> <span aria-hidden="true">/</span> <span>{guide.topic}</span>
        </nav>
        <header className="mt-3 max-w-3xl">
          <h1 className="font-display text-[38px] font-semibold leading-[1.08] text-atl-ice md:text-[48px]">{guide.title}</h1>
          {guide.intro.map((p, i) => (
            <p key={i} className="mt-4 text-[17px] leading-relaxed text-[#B3C3D6]"><RichText text={p} /></p>
          ))}
          <p className="mt-4 text-[13px] text-atl-steel">Facts last checked against official sources on {longDate(guide.updated)}. Each section lists its sources.</p>
        </header>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[240px_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-[13px] font-semibold uppercase tracking-wide text-atl-steel">On this page</p>
            <ul className="mt-2 space-y-1">
              {guide.sections.map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="atl-link inline-flex min-h-[32px] items-center text-[14px]">{s.heading}</a></li>
              ))}
              {guide.faq && <li><a href="#faq" className="atl-link inline-flex min-h-[32px] items-center text-[14px]">Questions</a></li>}
            </ul>
          </aside>

          <article className="min-w-0 max-w-3xl">
            {guide.sections.map((s, idx) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className={idx ? 'mt-12 scroll-mt-24 border-t border-atl-line pt-10' : 'scroll-mt-24'}>
                <h2 id={`${s.id}-h`} className="font-display text-[28px] font-semibold leading-tight text-atl-ice">{s.heading}</h2>
                {s.blocks.map((b, i) => <Block key={i} b={b} />)}
                {s.sources && s.sources.length > 0 && (
                  <details className="mt-5 text-[13.5px] text-atl-steel">
                    <summary className="cursor-pointer select-none py-1 text-atl-ice">Sources for this section</summary>
                    <ul className="mt-2 space-y-1">
                      {s.sources.map((src) => (
                        <li key={src.url}>
                          <a href={src.url} target="_blank" rel="noopener noreferrer nofollow" className="atl-link">{src.label}</a>
                          <span> (checked {longDate(src.checked)})</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </section>
            ))}

            {guide.faq && (
              <section id="faq" aria-labelledby="faq-h" className="mt-12 scroll-mt-24 border-t border-atl-line pt-10">
                <h2 id="faq-h" className="font-display text-[28px] font-semibold leading-tight text-atl-ice">Questions</h2>
                <dl className="mt-4 space-y-5">
                  {guide.faq.map((f) => (
                    <div key={f.q}>
                      <dt className="text-[16px] font-semibold text-atl-ice">{f.q}</dt>
                      <dd className="mt-1 text-[15.5px] leading-relaxed text-[#B3C3D6]"><RichText text={f.a} /></dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {guide.related && guide.related.length > 0 && (
              <section className="mt-12 border-t border-atl-line pt-8">
                <h2 className="text-[18px] font-semibold text-atl-ice">Keep reading</h2>
                <ul className="mt-3 flex flex-wrap gap-3">
                  {guide.related.map((r) => <li key={r.href}><Link href={r.href} className="atl-btn">{r.label}</Link></li>)}
                </ul>
              </section>
            )}

            <p className="mt-12 text-[13px] leading-relaxed text-atl-steel">
              This guide is general information, not financial advice. CFDs are complex instruments and come with a high risk of
              losing money rapidly due to leverage. Rules change, so confirm the current position on the regulator’s own site
              before you act. We may earn a commission when you open an account through our links, which never affects what a guide says.
            </p>
          </article>
        </div>
      </div>
    </div>
  );
}

/** FAQPage JSON-LD built from the same questions that are printed on the page. */
export function faqJsonLd(guide: LearnGuide) {
  if (!guide.faq?.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })),
  };
}
