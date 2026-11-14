import type { LearnGuide, LearnSection, LearnBlock } from './types';
import { REGULATORS, CHECKED, type RegulatorFacts } from './regulators';

const lnk = (u: string) => `[${u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}](${u})`;

function regulatorGuide(r: RegulatorFacts): LearnGuide {
  const warnBlocks: LearnBlock[] = [
    { t: 'p', text: `Where ${r.short} publishes warnings: ${r.warnings.map(lnk).join(', ')}. Check the firm’s name and website against it, but remember that a warning list only names firms the regulator has already spotted.` },
  ];
  const sections: LearnSection[] = [
    {
      id: 'register',
      heading: `Check a firm on the ${r.short} register`,
      blocks: [
        { t: 'p', text: `The official list is the [${r.registerName}](${r.registerUrl}). Type the address into your browser yourself instead of following a link from a broker, an advert or a message.` },
        { t: 'ol', items: r.steps },
        { t: 'p', text: 'Last, match three things: the legal company name, the website you are on, and the contact details. A real licence held by a different company, or by a company with a different website, does not cover the firm you are dealing with.' },
      ],
      sources: r.sourcesRegister,
    },
    {
      id: 'shows',
      heading: 'What the register shows',
      blocks: [{ t: 'ul', items: r.shows }],
      sources: r.sourcesRegister,
    },
    {
      id: 'protections',
      heading: 'What protection the regime gives you',
      blocks: [
        { t: 'ul', items: r.protection },
        { t: 'note', title: 'Leverage in one line', text: r.leverageLine },
      ],
      sources: r.sourcesProtection,
    },
    {
      id: 'clones',
      heading: 'Clone firms and impersonation',
      blocks: [{ t: 'ul', items: r.clone }, ...warnBlocks],
      sources: r.sourcesWarn,
    },
    {
      id: 'complaints',
      heading: 'If something goes wrong',
      blocks: [
        { t: 'ul', items: r.complaints },
        { t: 'p', text: 'For the steps that apply to any broker, including what to keep as evidence, read [what to do if you have been scammed](/learn/if-you-have-been-scammed/).' },
      ],
      sources: r.sourcesWarn,
    },
    {
      id: 'limits',
      heading: 'What we could not check',
      blocks: [
        { t: 'ul', items: r.notChecked },
        ...(r.ourPage ? [{ t: 'p' as const, text: `Brokers on our site that claim or hold a ${r.short} licence are listed on [${r.short} regulated brokers](${r.ourPage}), with each licence marked confirmed or claimed.` }] : [{ t: 'p' as const, text: `We do not yet have a ${r.short} page of brokers. To see how we mark licences as confirmed or claimed, read our [methodology](/methodology/).` }]),
      ],
    },
  ];
  return {
    slug: `check-licence-${r.slug}`,
    title: `How to check a ${r.short} licence`,
    seoTitle: `How to check a ${r.short} licence (${r.place})`,
    description: `Step-by-step: check a broker on the ${r.short} register, what it shows, the protection on offer and ${r.short} clone-firm warnings. Checked ${CHECKED}.`,
    topic: 'Licences',
    summary: `${r.full}, ${r.place}. The register, the protection and the warning list.`,
    updated: CHECKED,
    intro: [
      `The ${r.full} (${r.short}) is a regulator in ${r.place}. This guide shows how to look a firm up on its official register, what you can and cannot learn there, and where its warning lists are.`,
      'Everything below was read on the regulator’s own site or on the site of a body it names. Where a page was blocked or silent, we say so and do not fill the gap.',
    ],
    sections,
    related: [
      { label: 'All licence checks', href: '/learn/how-to-check-a-brokers-licence/' },
      { label: 'Check a broker’s website', href: '/check/' },
      ...(r.ourPage ? [{ label: `${r.short} brokers`, href: r.ourPage }] : []),
    ],
  };
}

const overview: LearnGuide = {
  slug: 'how-to-check-a-brokers-licence',
  title: 'How to check a broker’s licence',
  seoTitle: 'How to check a forex broker’s licence: 12 regulators',
  description: 'Where to look a broker up on the registers of the FCA, ASIC, CySEC, FSCA, DFSA, FSA Seychelles, VFSC, FSC Mauritius, CIMA, MAS, JFSA and NFA/CFTC.',
  topic: 'Licences',
  summary: 'The five-step check that works with any regulator, and a table of twelve official registers.',
  updated: CHECKED,
  intro: [
    'A broker saying it is regulated proves nothing. The check takes about five minutes, and the only proof is the regulator’s own register, which you open yourself.',
    'This guide gives the method that works anywhere, then a table of twelve regulators with a link to each register and a full guide for each. We read every page listed here on 6 November 2026 and mark anything we could not open.',
  ],
  sections: [
    {
      id: 'method',
      heading: 'The five-step check',
      blocks: [
        { t: 'ol', items: [
          'Find the legal company name and any licence number in the broker’s website footer or legal documents. The brand you see in adverts is often not the licensed company.',
          'Find out which regulator it names, then open that regulator’s register by typing the address yourself. Do not click a “verify” link on the broker’s site.',
          'Search for the company name. Confirm the status, the permissions or licence class, and that the register entry covers forex or CFDs.',
          'Match the website and contact details on the register to the site you are using. Clone firms copy a real firm’s name and number but use their own website.',
          'Search the regulator’s warning list and our [website checker](/check/) for the firm and its domain, then read the [safety verdicts](/safety/) if the broker is listed there.',
        ] },
        { t: 'p', text: 'Different entities of the same group often hold different licences. A broker can be licensed in one country for one company, while the entity you are signing up with sits in a place with lighter rules. Read the client agreement to see which company holds your account.' },
        { t: 'note', title: 'Licensed does not mean protected', text: 'A licence tells you who supervises the firm. What you get if it fails depends on the regime: some have a compensation scheme and some do not. The table below and each regulator guide state what we could confirm.' },
      ],
    },
    {
      id: 'table',
      heading: 'Twelve regulators at a glance',
      blocks: [
        { t: 'table', head: ['Regulator', 'Country', 'Official register', 'What we confirmed on retail leverage'],
          rows: REGULATORS.map((r) => [
            `[${r.short}](/learn/check-licence-${r.slug}/)`,
            r.place,
            `[${r.registerName}](${r.registerUrl})`,
            r.leverageLine,
          ]) },
        { t: 'p', text: 'Open a regulator’s name in the table for the step-by-step check, what the register shows and its complaint routes. “We found no limit stated” means exactly that: we did not find one on the pages we read, not that none exists.' },
      ],
      sources: [
        { label: 'See each regulator guide for its sources', url: 'https://www.cftc.gov/check', checked: CHECKED },
      ],
    },
    {
      id: 'protection',
      heading: 'Where the protection is real, and where it is not',
      blocks: [
        { t: 'p', text: 'Three regimes publish a compensation figure we could read. The UK Financial Services Compensation Scheme can pay up to £85,000 per eligible person, per firm. Cyprus’s Investor Compensation Fund pays the lower of 90% of covered claims and €20,000 and covers non-professional clients only.' },
        { t: 'p', text: 'Japan is the opposite case. The Japan Investor Protection Fund pays up to ¥10 million per person per failed firm, but its own Q&A lists FX margin trading and OTC derivatives, including CFDs, as not covered. A licence there gives you rules on margin and segregated client money, not a payout.' },
        { t: 'p', text: 'For the other regulators we found no compensation scheme, retail leverage cap or negative balance rule stated on the pages we read. The right reading is “not confirmed”, so do not assume protection that you cannot point to on an official page.' },
        { t: 'p', text: 'For how leverage limits work and how they differ, see [leverage and margin](/learn/leverage-margin-and-negative-balance/).' },
      ],
      sources: [
        { label: 'FSCS: investments', url: 'https://www.fscs.org.uk/what-we-cover/investments/', checked: CHECKED },
        { label: 'CySEC: Investor Compensation Fund', url: 'https://www.cysec.gov.cy/en-GB/investor-protection/tae/information/', checked: CHECKED },
        { label: 'Japan Investor Protection Fund Q&A (Japanese)', url: 'https://jipf.or.jp/qa/', checked: CHECKED },
      ],
    },
    {
      id: 'tricks',
      heading: 'Clone-firm tricks regulators have described',
      blocks: [
        { t: 'ul', items: [
          'Copying a real firm’s name and reference number. The FCA publishes clone warnings for this, and says to use the contact details on the Register.',
          'Impersonating the regulator. CySEC’s warnings include a fake website impersonating CySEC, and the DFSA has cautioned that its public register has been cloned. Type the regulator’s address yourself.',
          'Misusing another firm’s licence number. The FSA Seychelles has issued alerts about this, and its register shows no licence numbers, so match names and websites instead.',
          'Look-alike regulator names. The VFSC has said it does not recognise a body calling itself the “Vanuatu Independent Financial Regulatory Authority”.',
          'Posing as regulator staff. The NFA has published an advisory about imposters.',
        ] },
        { t: 'p', text: 'Our full list of red flags is in [how to spot a scam or clone broker](/learn/how-to-spot-a-scam-broker/).' },
      ],
      sources: [
        { label: 'FCA: avoid scams and unauthorised firms', url: 'https://www.fca.org.uk/consumers/avoid-scams-unauthorised-firms', checked: CHECKED },
        { label: 'CySEC: warnings', url: 'https://www.cysec.gov.cy/en-GB/investor-protection/warnings/cysec/', checked: CHECKED },
        { label: 'DFSA: caution on cloned public register', url: 'https://www.dfsa.ae/alerts/dfsa-cautions-dfsas-public-register-cloned', checked: CHECKED },
        { label: 'VFSC: public notices', url: 'https://www.vfsc.vu/press-releases/public-notices/', checked: CHECKED },
        { label: 'NFA: investor resources', url: 'https://www.nfa.futures.org/investors/investor-resources/index.html', checked: CHECKED },
      ],
    },
    {
      id: 'ours',
      heading: 'How this site marks licences',
      blocks: [
        { t: 'p', text: 'On Forex Broker Ratings a licence is “confirmed” only when we found it on the regulator’s own register. If only the broker says it holds a licence, or the register blocked our access, it stays “claimed”. Browse brokers by regulator: [FCA](/brokers/regulator/fca/), [ASIC](/brokers/regulator/asic/), [CySEC](/brokers/regulator/cysec/) and [FSA Seychelles](/brokers/regulator/fsa-seychelles/). The rules are on our [methodology](/methodology/) page.' },
      ],
    },
  ],
  faq: [
    { q: 'Is a broker that says it is regulated safe?', a: 'Not by itself. Only the regulator’s register can confirm a licence, and even then protection depends on the regime. Read the register and the protection sections above.' },
    { q: 'What if I cannot find the broker on the register?', a: 'Search the exact legal company name and check the regulator’s warning list. If the firm is not there, treat it as unlicensed with that regulator until it shows otherwise on the register.' },
    { q: 'Can a clone firm show a real licence number?', a: 'Yes. The FCA, the FSA Seychelles and others describe firms copying names and numbers. Match the website and contact details on the register, not just the number.' },
  ],
  related: [
    { label: 'Check a broker’s website', href: '/check/' },
    { label: 'How to spot a scam', href: '/learn/how-to-spot-a-scam-broker/' },
    { label: 'Safety verdicts', href: '/safety/' },
  ],
};

export const licenceGuides: LearnGuide[] = [overview, ...REGULATORS.map(regulatorGuide)];
