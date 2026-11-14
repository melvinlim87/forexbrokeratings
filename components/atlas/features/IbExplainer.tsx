// Plain-English explainer of the main partner models. Definitions only: no rates or market statistics,
// because those differ by broker and are listed per broker in the table.

import { SKIN as S } from './skin';

const MODELS: [string, string, string][] = [
  ['Introducing broker (IB)', 'You refer clients and earn a share of what they pay in trading costs, usually a set amount per lot traded or a part of the spread and commission.',
    'Pay keeps coming while your clients trade, so it suits people with an active audience or a trading community. It rises and falls with client volume.'],
  ['CPA (cost per acquisition)', 'You earn a one-off fee when a referred client meets the broker’s conditions, typically opening an account, passing checks, depositing a minimum amount and placing some trades.',
    'Simple and paid once. Read the qualifying conditions closely: they decide whether a referral pays anything at all.'],
  ['Revenue share', 'You earn a percentage of the net revenue the broker makes from your clients, for as long as the agreement runs.',
    'Can pay more over time than a one-off fee, but depends on how the broker calculates its net revenue, which you cannot see directly.'],
  ['Multi-tier (sub-IB)', 'You also earn a smaller share from partners you recruit yourself, as well as from your own clients.',
    'Check how many levels are paid and whether the broker caps them. Some regulators restrict how retail clients are introduced.'],
  ['Hybrid', 'A mix of the above, most often a smaller CPA plus a revenue share.',
    'Useful when you want some money up front and some ongoing income from the same client.'],
  ['Rebates and cashback', 'Part of the IB payment is passed back to the trader, which lowers their cost per trade.',
    'This is how cashback sites work: the broker pays the partner, and the partner shares it with the trader.'],
];

export default function IbExplainer() {
  return (
    <section aria-labelledby="models-title">
      <h2 id="models-title" className={`${S.display} text-[clamp(1.7rem,3.4vw,2.3rem)] font-semibold leading-tight ${S.ice}`}>How IB and affiliate programmes pay</h2>
      <p className={`mt-2 max-w-3xl text-[15.5px] leading-relaxed ${S.muted}`}>
        Brokers pay partners who bring them clients. The money comes from the trading costs those clients pay, so a partner
        always has a reason to recommend one broker over another. That is worth knowing whenever someone recommends a broker to you, us included.
      </p>
      <dl className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
        {MODELS.map(([t, what, note]) => (
          <div key={t} className={`${S.panel} p-5`}>
            <dt className={`text-[17px] font-semibold ${S.ice}`}>{t}</dt>
            <dd className={`mt-1.5 text-[14.5px] leading-relaxed ${S.body}`}>{what}</dd>
            <dd className={`mt-2 text-[14px] leading-relaxed ${S.muted}`}>{note}</dd>
          </div>
        ))}
      </dl>
      <div className={`mt-6 max-w-3xl space-y-2 text-[14.5px] leading-relaxed ${S.soft}`}>
        <p><span className={S.ice}>Before you sign up as a partner:</span> read the full partner agreement, not only the landing page. Check which company you contract with and where it is licensed, how and when payouts are made, what counts as a qualified client, and which countries you may not market to.</p>
        <p>Rules on paying for client introductions differ by country. In the UK, EU and Australia, for example, regulators limit inducements and the marketing of CFDs to retail clients. Check the rules where you and your audience live.</p>
      </div>
    </section>
  );
}
