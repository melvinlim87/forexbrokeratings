// "How it compares": where this broker sits against every broker we list, metric by metric. Each figure is computed
// from our own data at build time (app/(atlas)/brokers/[slug]/page.tsx, benchmarkFor), counting only brokers that have
// that figure. Neutral arc colour: this is position, not licence status.

export type BenchRow = { key: string; label: string; value: string; share: number; n: number; better: 'higher' | 'lower' };

const NOUN: Record<string, string> = {
  rating: 'rated brokers',
  cost: 'brokers with a cost figure',
  licences: 'brokers we list',
  deposit: 'brokers with a stated deposit',
};

function phrase(r: BenchRow): string {
  const n = r.n.toLocaleString('en-US');
  if (r.key === 'cost') return `Cheaper than ${r.share}% of ${n} ${NOUN.cost}`;
  if (r.key === 'deposit') return `Lower than ${r.share}% of ${n} ${NOUN.deposit}`;
  if (r.key === 'licences') return `More than ${r.share}% of ${n} ${NOUN.licences}`;
  return `Higher than ${r.share}% of ${n} ${NOUN.rating}`;
}

export default function Benchmark({ rows, brokerName }: { rows?: BenchRow[] | null; brokerName: string }) {
  if (!rows || rows.length === 0) return null;
  return (
    <section id="benchmark" aria-labelledby="benchmark-title" className="mb-6 scroll-mt-24 rounded-3xl ph-glass-strong p-5 md:p-6">
      <h2 id="benchmark-title" className="text-lg font-bold text-atl-ice md:text-xl">How {brokerName} compares</h2>
      <p className="mt-0.5 max-w-[70ch] text-[13.5px] leading-relaxed text-atl-steel">
        Its position among the brokers we list, computed from our own data. Each line counts only the brokers that have that
        figure. Ties count half.
      </p>
      <ul className="mt-5 space-y-5">
        {rows.map((r) => (
          <li key={r.key}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="text-[14px] text-atl-steel">
                {r.label} <span className="tnum font-semibold text-atl-ice">{r.value}</span>
              </span>
              <span className="tnum text-[13.5px] text-[#C3D0DE]">{phrase(r)}</span>
            </div>
            {/* Track: left is the weakest, right the strongest; the tick marks the middle broker. */}
            <div className="relative mt-2 h-2 rounded-full bg-white/[0.06]" role="img" aria-label={`${r.label}: ${phrase(r)}`}>
              <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-atl-arc/20 to-atl-arc/60" style={{ width: `${r.share}%` }} />
              <div aria-hidden="true" className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-atl-steel/60" style={{ left: '50%' }} />
              <div aria-hidden="true" className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#02050A] bg-atl-arc shadow-[0_0_0_3px_rgba(100,200,255,0.18)]" style={{ left: `${Math.min(98, Math.max(2, r.share))}%` }} />
            </div>
            <div className="mt-1 flex justify-between text-[13px] text-atl-steel" aria-hidden="true">
              <span>{r.better === 'lower' ? 'Highest' : 'Lowest'}</span>
              <span>Middle</span>
              <span>{r.better === 'lower' ? 'Lowest' : 'Highest'}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
