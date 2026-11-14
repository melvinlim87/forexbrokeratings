import type { LearnGuide } from './types';

const D = '2026-11-06';
const NFA_GUIDE = { label: 'NFA: forex regulatory guide', url: 'https://www.nfa.futures.org/members/member-resources/files/forex-regulatory-guide.html', checked: D };
const FCA_CFD = { label: 'FCA: contracts for differences (updated 13 June 2025)', url: 'https://www.fca.org.uk/firms/contract-for-differences', checked: D };

const costs: LearnGuide = {
  slug: 'account-types-spreads-and-execution',
  title: 'Account types, spreads and execution models',
  seoTitle: 'Forex account types, spreads and execution explained',
  description: 'How forex account types, spread versus commission and ECN, STP and market maker execution work, with what regulators say about dealer conflicts of interest.',
  topic: 'Basics',
  summary: 'What you pay on each account type, and what it means that most brokers trade against you.',
  updated: D,
  intro: [
    'Two brokers can quote the same pair at the same price and still cost very different amounts, depending on the account type and on how your order is executed. This guide explains the terms in plain English and is careful about which parts regulators define and which are industry words.',
    'It does not rank brokers. For costs by broker, use our [broker reviews](/brokers/) and [comparison tool](/compare/), which show the figures each broker publishes.',
  ],
  sections: [
    {
      id: 'accounts',
      heading: 'Account types',
      blocks: [
        { t: 'p', text: 'Names vary by broker, but most offer variations of the same few accounts. These are industry labels, not regulated terms, so always read the account page for the real conditions.' },
        { t: 'ul', items: [
          '**Standard** accounts usually build the broker’s charge into a wider spread and charge no separate commission.',
          '**Raw or ECN-style** accounts quote tighter spreads and add a commission per lot.',
          '**Swap-free (Islamic)** accounts remove overnight interest on positions. Brokers may replace it with another fee, so read the terms.',
          '**Cent or micro** accounts allow very small trade sizes. Check the minimum deposit and lot size on each broker’s page.',
        ].map((x) => x.replace(/\*\*/g, '')) },
        { t: 'p', text: 'There is also a legal split that matters more than names: retail and professional clients. In the UK, the FCA says a client who opts up to professional status loses some protections, and its 30 October 2025 statement says firms must not push elective professional status onto retail clients. Check which category you have been placed in before you accept a higher-leverage offer.' },
      ],
      sources: [
        FCA_CFD,
        { label: 'FCA: warns investors about CFDs and loss of protections (30 Oct 2025)', url: 'https://www.fca.org.uk/news/press-releases/fca-warns-investors-cfds-risk-losing-out-protections', checked: D },
      ],
    },
    {
      id: 'spread',
      heading: 'Spread versus commission',
      blocks: [
        { t: 'p', text: 'The spread is the gap between the price you can buy at and the price you can sell at. Opening and closing a trade means paying that gap, so a tight spread costs less. A commission is a separate fee, usually a fixed amount per lot, charged on top.' },
        { t: 'p', text: 'To compare accounts, add them up: the spread cost plus the commission for a round trip. A “zero commission” account with a wider spread can cost more than a raw account with a commission, and the reverse is also true. The comparison changes with the pair and the time of day, because spreads widen around news.' },
        { t: 'p', text: 'There is also the overnight financing charge on positions held past the daily rollover. The FCA’s 15 October 2026 good and poor practice page for CFD firms says overnight funding mark-ups can be opaque, so look for how the broker states them.' },
        { t: 'note', title: 'We did not find an official definition of the spread', text: 'The regulator glossaries we could open were blocked or defined “spread” for futures. The description above is the standard market meaning, not a quoted regulator definition.' },
      ],
      sources: [
        { label: 'FCA: good and poor practice for CFD firms (15 Oct 2026)', url: 'https://www.fca.org.uk/publications/good-and-poor-practice/contracts-difference-firms', checked: D },
        NFA_GUIDE,
      ],
    },
    {
      id: 'execution',
      heading: 'Execution models: market maker, STP and ECN',
      blocks: [
        { t: 'p', text: 'Brokers describe themselves as market maker (dealing desk), STP (straight-through processing) or ECN (electronic communication network). These are industry labels. We found no regulator page that defines them, so we cannot offer a regulator’s wording for the difference.' },
        { t: 'p', text: 'What regulators do say is more useful. The CFTC’s customer advisory on forex says that when you trade with a dealer, you are trading only against your dealer, and that salespeople may have hidden conflicts. The NFA’s forex guide defines a forex dealer member as a firm that acts as counterparty to at least one customer. FINRA’s 2008 notice makes the same point: the dealer is the counterparty and has a conflict of interest.' },
        { t: 'p', text: 'So, whatever label a broker uses, ask these questions and look for the answers in its terms:' },
        { t: 'ul', items: [
          'Is the broker the counterparty to my trades, or does it pass them to liquidity providers?',
          'If it passes some orders on, can it keep others on its own book?',
          'How does it handle slippage and requotes, and where does its order execution policy say so?',
          'Who is the legal entity that holds my account?',
        ] },
        { t: 'p', text: 'We did not find a regulator page on best execution that we could open, so look for these answers in the broker’s own legal documents.' },
      ],
      sources: [
        { label: 'CFTC: customer advisory on forex', url: 'https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/CustomerAdvisory_MustKnowForex.html', checked: D },
        NFA_GUIDE,
        { label: 'FINRA: Notice 08-66 (4 Nov 2008)', url: 'https://www.finra.org/rules-guidance/notices/08-66', checked: D },
      ],
    },
    {
      id: 'losses',
      heading: 'What the numbers say about results',
      blocks: [
        { t: 'p', text: 'The CFTC’s advisory says two out of three forex customers lose money. Its figures cover the period from the second quarter of 2021 to the first quarter of 2022. In the UK and the EU, a CFD firm’s risk warning must state the percentage of its own retail accounts that lose money. Find that figure on the broker’s site before you open an account.' },
      ],
      sources: [
        { label: 'CFTC: customer advisory on forex', url: 'https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/CustomerAdvisory_MustKnowForex.html', checked: D },
        FCA_CFD,
      ],
    },
  ],
  faq: [
    { q: 'Is an ECN account always cheaper?', a: 'Not always. A raw account adds commission to a tighter spread. Add both for a round trip and compare with the standard account on the same pair.' },
    { q: 'Does a market maker trade against me?', a: 'Regulators say that when you trade with a dealer, the dealer is your counterparty and has a conflict of interest. Read the broker’s order execution policy.' },
  ],
  related: [
    { label: 'Leverage and margin', href: '/learn/leverage-margin-and-negative-balance/' },
    { label: 'Deposits and cashback', href: '/learn/deposits-withdrawals-and-cashback/' },
    { label: 'Compare brokers', href: '/compare/' },
  ],
};

const leverage: LearnGuide = {
  slug: 'leverage-margin-and-negative-balance',
  title: 'Leverage, margin and negative balance protection',
  seoTitle: 'Leverage, margin and negative balance protection',
  description: 'How leverage and margin work, and the retail limits set by the FCA, ESMA, ASIC, the NFA and Japan’s FSA, with official sources and dates.',
  topic: 'Basics',
  summary: 'Retail leverage limits in the UK, EU, Australia, the US and Japan, with negative balance protection and client money.',
  updated: D,
  intro: [
    'Leverage lets you control a position larger than your deposit. The money you put up is the margin. It magnifies profits and losses in the same way, which is why several regulators cap it for retail clients.',
    'The limits below were read on regulators’ own pages on 6 November 2026. Rules for other countries are not summarised unless we found them on an official page.',
  ],
  sections: [
    {
      id: 'how',
      heading: 'How leverage and margin work',
      blocks: [
        { t: 'p', text: 'At 30:1 leverage, a position worth 30,000 needs 1,000 of margin. If the market moves against you by about 3.3%, a position that size loses all of that margin. A margin call is the broker’s warning that your funds are close to the minimum, and a stop-out is the point where the broker closes positions automatically. “Stop-out” is a broker term, not an official one, and brokers set their own levels.' },
        { t: 'p', text: 'For retail CFD clients in the UK, the FCA sets the close-out point at 50% of the margin required. ESMA’s 2018 measures also use a 50% close-out level, per account.' },
      ],
      sources: [FCA_CFD,
        { label: 'ESMA: agrees to restrict CFDs (27 Mar 2018)', url: 'https://www.esma.europa.eu/press-news/esma-news/esma-agrees-prohibit-binary-options-and-restrict-cfds-protect-retail-investors', checked: D }],
    },
    {
      id: 'limits',
      heading: 'Retail leverage limits by regulator',
      blocks: [
        { t: 'table', head: ['Regulator', 'Limit for retail clients', 'Source and date'], rows: [
          ['ESMA (EU), 2018', '30:1 major currency pairs; 20:1 other pairs, gold and major indices; 10:1 other commodities and other indices; 5:1 equities; 2:1 crypto', 'ESMA, 27 March 2018 and 1 June 2018. ESMA let its own measure lapse on 31 July 2019 because national measures were in place, so the binding rule today is national.'],
          ['FCA (UK)', 'Between 30:1 and 2:1 depending on the underlying', 'FCA CFD page, updated 13 June 2025. Rules apply from 1 August 2019.'],
          ['ASIC (Australia)', '30:1 major pairs; 20:1 minor pairs, gold, major indices; 10:1 other commodities and minor indices; 5:1 shares; 2:1 crypto', 'ASIC, effective 29 March 2021; the order runs to 23 May 2027, with an extension to 1 April 2031 proposed in October 2026.'],
          ['NFA (US)', 'Security deposit of 2% for ten specified major currencies and 5% for other transactions, which equals 50:1 and 20:1', 'NFA Financial Requirements Section 12. The percentages are in the rule, the ratios are our arithmetic.'],
          ['JFSA (Japan)', 'Minimum margin 4% for individuals, which the FSA states as leverage of 25 times or less', 'Japan FSA, in force since 1 August 2011. The page shows an update date of 21 February 2020.'],
        ] },
        { t: 'p', text: 'For CySEC, FSCA, DFSA, FSA Seychelles, VFSC, FSC Mauritius, CIMA and MAS we found no retail leverage limit stated on the pages we read. That is not proof that none exists, but it means a broker offering very high leverage under those licences is not necessarily breaking a rule you can point to. See each regulator’s guide in the [licence checks](/learn/how-to-check-a-brokers-licence/).' },
      ],
      sources: [
        { label: 'ESMA: final product intervention measures (1 Jun 2018)', url: 'https://www.esma.europa.eu/press-news/esma-news/esma-adopts-final-product-intervention-measures-cfds-and-binary-options', checked: D },
        { label: 'ESMA: ceases renewal (31 Jul 2019)', url: 'https://www.esma.europa.eu/press-news/esma-news/esma-ceases-renewal-product-intervention-measures-relating-contracts', checked: D },
        FCA_CFD,
        { label: 'ASIC: CFD protections strengthened (20-254MR)', url: 'https://www.asic.gov.au/about-asic/news-centre/find-a-media-release/2020-releases/20-254mr-asic-product-intervention-order-strengthens-cfd-protections', checked: D },
        { label: 'ASIC: moves to extend CFD protections (26-239MR)', url: 'https://www.asic.gov.au/about-asic/news-centre/find-a-media-release/2026-releases/26-239mr-asic-moves-to-extend-and-strengthen-cfd-consumer-protections', checked: D },
        { label: 'NFA: Financial Requirements Section 12', url: 'https://www.nfa.futures.org/rulebooksql/rules.aspx?RuleID=SECTION+12&Section=7', checked: D },
        { label: 'Japan FSA: OTC FX explanation (Japanese)', url: 'https://www.fsa.go.jp/ordinary/iwagai/', checked: D },
      ],
    },
    {
      id: 'nbp',
      heading: 'Negative balance protection',
      blocks: [
        { t: 'p', text: 'Negative balance protection means you cannot lose more than the money in your account. The FCA states it for UK retail CFD clients. ESMA’s measures include it per account, and ASIC’s order limits a client’s CFD losses to the funds in their CFD trading account.' },
        { t: 'p', text: 'Outside those regimes we did not find an official statement. Under the FCA’s opt-up rules, a client who is treated as professional loses some protections, so check your category.' },
      ],
      sources: [FCA_CFD,
        { label: 'ESMA: agrees to restrict CFDs (27 Mar 2018)', url: 'https://www.esma.europa.eu/press-news/esma-news/esma-agrees-prohibit-binary-options-and-restrict-cfds-protect-retail-investors', checked: D },
        { label: 'ASIC: CFD protections strengthened (20-254MR)', url: 'https://www.asic.gov.au/about-asic/news-centre/find-a-media-release/2020-releases/20-254mr-asic-product-intervention-order-strengthens-cfd-protections', checked: D }],
    },
    {
      id: 'segregation',
      heading: 'Client money and segregation',
      blocks: [
        { t: 'p', text: 'Segregation means the broker keeps your money apart from its own. The Japanese FSA says OTC FX operators must hold client funds in cash trusts at trust banks, separate from their own assets. In the UK, a search result pointed to the FCA’s CASS rules for client money, but we could not open the rule text, so we do not describe them.' },
        { t: 'p', text: 'The US is the opposite case. The NFA’s forex guide forbids members from telling you forex funds are “segregated”, and the CFTC advisory states that your deposits are not protected. The practical lesson is that “segregated funds” on a broker’s website is a claim to check against the regulator’s rules, not a guarantee.' },
      ],
      sources: [
        { label: 'Japan FSA: OTC FX explanation (Japanese)', url: 'https://www.fsa.go.jp/ordinary/iwagai/', checked: D },
        NFA_GUIDE,
        { label: 'CFTC: customer advisory on forex', url: 'https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/CustomerAdvisory_MustKnowForex.html', checked: D },
      ],
    },
  ],
  faq: [
    { q: 'Does lower leverage mean lower risk?', a: 'Lower leverage reduces how fast a given market move uses up your margin, but you can still lose your whole deposit. Regulators cap leverage for retail clients for that reason.' },
    { q: 'Is the ESMA limit still in force?', a: 'ESMA let its own temporary measure lapse on 31 July 2019 because national authorities had adopted permanent rules. The binding rule is national, so check your regulator.' },
  ],
  related: [
    { label: 'Account types and costs', href: '/learn/account-types-spreads-and-execution/' },
    { label: 'Licence checks', href: '/learn/how-to-check-a-brokers-licence/' },
    { label: 'Glossary', href: '/learn/glossary/' },
  ],
};

const payments: LearnGuide = {
  slug: 'deposits-withdrawals-and-cashback',
  title: 'Deposits, withdrawals and how cashback works',
  seoTitle: 'Forex deposits, withdrawals, IB and cashback rebates',
  description: 'How deposits and withdrawals work, what regulators say about bonuses and card disputes, and how introducing brokers and cashback rebates are paid.',
  topic: 'Basics',
  summary: 'Payment checks, why bonuses are restricted, and where cashback and IB commissions come from.',
  updated: D,
  intro: [
    'Money in and money out is where most disputes start. This guide covers what to check before you deposit, what regulators say about bonuses and cards, and how introducing broker and cashback arrangements are paid.',
    'We earn a commission when you open an account through our partner links, and we share part of it as cashback. That is the model this guide describes, and we say where it can affect what you see.',
  ],
  sections: [
    {
      id: 'deposits',
      heading: 'Deposits and withdrawals',
      blocks: [
        { t: 'ul', items: [
          'Pay with a method in your own name. Card payments can be disputed in some cases. The FCA says debit card payments can go through a chargeback, and credit card payments between £100 and under £30,000 may be covered by Section 75 in the UK.',
          'In the US, the NFA’s forex guide says forex dealers may not let customers fund accounts by credit card.',
          'Read the withdrawal terms before you deposit: minimum withdrawal, fees, processing times and whether the same method is required. Our broker reviews list the payment methods each broker publishes.',
          'Do not pay fees to “release” a balance. The FTC lists fees to withdraw your own money among the warning signs of investment scams.',
        ] },
      ],
      sources: [
        { label: 'FCA: fraudulent payments (updated 15 May 2026)', url: 'https://www.fca.org.uk/consumers/fraudulent-payments', checked: D },
        NFA_GUIDE,
        { label: 'FTC: what to know about cryptocurrency and scams', url: 'https://consumer.ftc.gov/articles/what-know-about-cryptocurrency-and-scams', checked: D },
      ],
    },
    {
      id: 'bonuses',
      heading: 'Bonuses and inducements',
      blocks: [
        { t: 'p', text: 'The FCA’s rules for retail CFDs ban inducements. ASIC’s order also includes an inducement ban, and ESMA’s measures restrict incentives. Offers of a deposit bonus to retail clients are therefore tightly limited in those regimes. Bonuses with withdrawal conditions are common elsewhere, so read the terms.' },
        { t: 'p', text: 'We found no regulator statement on whether client cashback or rebates count as an inducement under these rules. We make no claim either way. See the [promotions page](/promotions/) for what each offer says, and treat the rates as indicative until confirmed in your account.' },
      ],
      sources: [
        { label: 'FCA: permanent restrictions announcement (1 Jul 2019)', url: 'https://www.fca.org.uk/news/press-releases/fca-confirms-permanent-restrictions-sale-cfds-and-cfd-options-retail-consumers', checked: D },
        { label: 'ASIC: CFD protections strengthened (20-254MR)', url: 'https://www.asic.gov.au/about-asic/news-centre/find-a-media-release/2020-releases/20-254mr-asic-product-intervention-order-strengthens-cfd-protections', checked: D },
        { label: 'ESMA: agrees to restrict CFDs (27 Mar 2018)', url: 'https://www.esma.europa.eu/press-news/esma-news/esma-agrees-prohibit-binary-options-and-restrict-cfds-protect-retail-investors', checked: D },
      ],
    },
    {
      id: 'ib',
      heading: 'Introducing brokers and rebates',
      blocks: [
        { t: 'p', text: 'An introducing broker (IB) sends clients to a broker and is paid by the broker, usually a share of the spread or a fixed amount per lot traded. An affiliate is similar, sometimes paid per new client instead. In the US, the NFA says entities that introduce forex customers must register as introducing brokers.' },
        { t: 'p', text: 'A rebate or cashback scheme passes part of that payment back to you. The money comes from the broker’s revenue on your trades, so a rebate is worth more on an account with high trading volume and little when you trade rarely. Compare it against the account’s total cost, not the rebate alone.' },
        { t: 'p', text: 'Conflicts of interest exist on both sides. ASIC’s 2026 release says finfluencers need an AFS licence or must be authorised representatives. Whoever recommends a broker may be paid for it, which is why our [about page](/about/) states how we are funded and our [methodology](/methodology/) says payment cannot buy a rating.' },
      ],
      sources: [
        { label: 'NFA: who has to register as an IB', url: 'https://www.nfa.futures.org/registration-membership/who-has-to-register/ib.html', checked: D },
        NFA_GUIDE,
        { label: 'ASIC: finfluencer crackdown (26-081MR)', url: 'https://www.asic.gov.au/about-asic/news-centre/find-a-media-release/2026-releases/26-081mr-asic-continues-finfluencer-crackdown-alongside-global-regulators', checked: D },
      ],
    },
  ],
  faq: [
    { q: 'Does using a cashback link change my spreads?', a: 'We have no evidence it does, and we do not state that it does or does not. Check the account terms and the rebate conditions before you sign up.' },
    { q: 'Can I dispute a card payment to a broker?', a: 'The FCA describes chargeback for debit cards and Section 75 for credit card payments of £100 to under £30,000 in the UK. Other countries differ, so ask your card provider.' },
  ],
  related: [
    { label: 'Promotions and cashback', href: '/promotions/' },
    { label: 'Account types', href: '/learn/account-types-spreads-and-execution/' },
    { label: 'How to spot a scam', href: '/learn/how-to-spot-a-scam-broker/' },
  ],
};

export const basicsGuides: LearnGuide[] = [costs, leverage, payments];
