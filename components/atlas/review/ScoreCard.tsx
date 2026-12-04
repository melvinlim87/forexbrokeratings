// At-a-glance score card for the broker review hero: six tiles that answer "is it safe and what does it cost?" before
// any reading. Every tile is computed from data already on the page; colour carries status only
// (mint = confirmed, amber = claimed or caution, red = warned, closed or lost).

type Tone = 'ok' | 'warn' | 'bad' | 'plain';
const TONE_TEXT: Record<Tone, string> = { ok: 'text-atl-mint', warn: 'text-atl-amber', bad: 'text-atl-red', plain: 'text-atl-ice' };

export type ScoreCardProps = {
  rating: number | null;
  /** One tone per licence row, from the review page's regState(): ok = confirmed on the register, warn = claimed,
   *  bad = revoked, lapsed, withdrawn, suspended or unregulated. */
  licences: ('ok' | 'warn' | 'bad')[];
  /** Warnings from a regulator's own warning list. */
  warningCount: number;
  /** Cautions from our research (amber), e.g. licence numbers that don't match. */
  cautionCount?: number;
  platforms?: string[];
  safety: { tone: 'ok' | 'warn' | 'bad'; label: string } | null;
  status: { tone: 'ok' | 'warn' | 'bad'; label: string } | null;
  minDeposit: number | null;
  /** All-in EUR/USD cost per standard lot, or the spread in pips when there is no commission figure. */
  costPerLot: number | null;
  spreadPips: number | null;
  cashbackPerLot: number | null;
  cashbackAccount?: string | null;
  /** True when the page has a spread or fee table even without an all-in figure. */
  hasFeeTable?: boolean;
  checkedOn?: string | null;
};

function Tile({ label, value, sub, tone = 'plain', subTone = 'plain', small = false }: { label: string; value: string; sub?: string; tone?: Tone; subTone?: Tone; small?: boolean }) {
  return (
    <div className="bg-[#050B14] px-4 py-3.5">
      <dt className="text-[13px] text-atl-steel">{label}</dt>
      <dd className={`tnum mt-1 font-display font-semibold ${small ? 'text-[19px] leading-tight' : 'text-[24px] leading-none'} ${TONE_TEXT[tone]}`}>{value}</dd>
      {sub && <dd className={`mt-1.5 text-[13px] leading-snug ${subTone === 'plain' ? 'text-atl-steel' : TONE_TEXT[subTone]}`}>{sub}</dd>}
    </div>
  );
}

export default function ScoreCard(p: ScoreCardProps) {
  const confirmed = p.licences.filter((t) => t === 'ok').length;
  const lost = p.licences.filter((t) => t === 'bad').length;
  const claimed = p.licences.filter((t) => t === 'warn').length;

  const licSub = [claimed ? `${claimed} claimed only` : '', lost ? `${lost} lost or unregulated` : ''].filter(Boolean).join(', ');

  // Safety tile: a warning-list match or our own verdict outranks the operating status.
  const safety = p.warningCount > 0
    ? { value: `${p.warningCount} warning${p.warningCount === 1 ? '' : 's'}`, tone: 'bad' as Tone, sub: 'On a regulator’s warning list' }
    : p.safety
      ? { value: p.safety.label, tone: p.safety.tone as Tone, sub: 'Our safety check' }
      : p.cautionCount
          ? { value: `${p.cautionCount} caution${p.cautionCount === 1 ? '' : 's'}`, tone: 'warn' as Tone, sub: 'From our research, with sources' }
          : p.status && p.status.tone !== 'ok'
            ? { value: p.status.label, tone: p.status.tone as Tone, sub: 'Operating status' }
            : { value: 'No flag', tone: 'plain' as Tone, sub: 'No warning or safety flag on file' };

  return (
    <section aria-label="At a glance" className="mt-6">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-atl-line bg-[rgba(120,190,255,0.14)] sm:grid-cols-3 lg:grid-cols-6">
        {/* The rating itself is in the ring above; status shows in the safety tile when it matters. */}
        <Tile
          label="Platforms"
          value={p.platforms?.length ? p.platforms.slice(0, 2).join(', ') : 'Not listed'}
          sub={p.platforms && p.platforms.length > 2 ? `and ${p.platforms.length - 2} more` : p.checkedOn ? `Checked ${p.checkedOn}` : undefined}
          small
        />
        <Tile
          label="Licences"
          value={p.licences.length ? `${confirmed} confirmed` : 'None on file'}
          tone={confirmed ? 'ok' : p.licences.length ? 'warn' : 'plain'}
          sub={licSub || (confirmed ? 'On the regulator’s register' : undefined)}
          subTone={lost ? 'bad' : claimed ? 'warn' : 'plain'}
        />
        <Tile label="Safety" value={safety.value} tone={safety.tone} sub={safety.sub} />
        <Tile label="Min. deposit" value={p.minDeposit === null ? 'Not stated' : p.minDeposit === 0 ? 'None' : `$${p.minDeposit.toLocaleString('en-US')}`} />
        <Tile
          label="EUR/USD cost"
          value={p.costPerLot !== null ? `$${p.costPerLot.toFixed(2)}` : p.spreadPips !== null ? `${p.spreadPips} pips` : p.hasFeeTable ? 'By account' : 'Not recorded'}
          sub={p.costPerLot !== null ? 'Per standard lot, all in' : p.spreadPips !== null ? 'Average spread' : p.hasFeeTable ? 'See the costs table' : undefined}
        />
        <Tile
          label="Cashback"
          value={p.cashbackPerLot !== null ? `$${p.cashbackPerLot.toFixed(2)}` : 'None'}
          sub={p.cashbackPerLot !== null ? `${p.cashbackAccount ? `${p.cashbackAccount} · ` : ''}Per lot, indicative` : 'Not offered here'}
        />
      </dl>
    </section>
  );
}
