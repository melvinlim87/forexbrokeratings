import type { LearnGuide } from './types';

const D = '2026-11-06';

const spot: LearnGuide = {
  slug: 'how-to-spot-a-scam-broker',
  title: 'How to spot a scam or clone broker',
  seoTitle: 'How to spot a scam or clone forex broker',
  description: 'Warning signs of scam and clone forex brokers, taken from the FCA, CFTC, FTC and other official sources, and the checks that catch them.',
  topic: 'Safety',
  summary: 'The warning signs regulators list, and the five checks that catch a clone before you deposit.',
  updated: D,
  intro: [
    'Scam brokers do not look like scams. They have polished websites, platforms that show live prices and sometimes a real licence number copied from a genuine firm. The signs below come from warnings published by regulators and consumer agencies, not from our opinion.',
    'We do not call any firm a scam in our own words. When this site mentions a warning, it states which regulator published it and when.',
  ],
  sections: [
    {
      id: 'signs',
      heading: 'Warning signs regulators describe',
      blocks: [
        { t: 'p', text: 'The FCA’s page on forex trading scams lists these signs. The details are the FCA’s; the wording is ours.' },
        { t: 'ul', items: [
          'Guaranteed returns. The NFA’s forex guide says promotional material may never guarantee against loss.',
          'Small early payouts that build trust before you are asked to deposit much more.',
          'Clones that copy the name and Firm Reference Number of a genuine authorised firm.',
          'False claims to be authorised or regulated by the FCA.',
          'Adverts in search results that lead to a trading site.',
        ] },
        { t: 'p', text: 'The CFTC adds practical red flags: the firm is not registered, the website has many spelling and grammar mistakes, there is no physical address or phone number, and the domain was registered very recently. The CFTC points to the ICANN lookup at lookup.icann.org to see a domain’s age.' },
        { t: 'p', text: 'The US Federal Trade Commission’s investment scam guidance lists an unsolicited “manager” who contacts you, guaranteed returns, demands to pay in cryptocurrency, and fees to withdraw your own money.' },
        { t: 'p', text: 'The FCA also warns about recovery room scams. These contact people who have already lost money, ask for an upfront fee and may claim to be from the FCA or the police. The FCA says it never uses webmail addresses, and that an unauthorised firm gives you no access to the compensation scheme or the Ombudsman.' },
      ],
      sources: [
        { label: 'FCA: forex trading scams', url: 'https://www.fca.org.uk/consumers/forex-trading-scams', checked: D },
        { label: 'FCA: recovery room scams', url: 'https://www.fca.org.uk/consumers/recovery-room-scams', checked: D },
        { label: 'CFTC: consumer protection', url: 'https://www.cftc.gov/ConsumerProtection/index.htm', checked: D },
        { label: 'FTC: what to know about cryptocurrency and scams', url: 'https://consumer.ftc.gov/articles/what-know-about-cryptocurrency-and-scams', checked: D },
        { label: 'NFA: forex regulatory guide', url: 'https://www.nfa.futures.org/members/member-resources/files/forex-regulatory-guide.html', checked: D },
      ],
    },
    {
      id: 'clones',
      heading: 'How clone firms work',
      blocks: [
        { t: 'p', text: 'A clone firm copies a real, regulated company: its name, address and licence number. The register entry is genuine, but the website and phone number belong to someone else. That is why the FCA tells you to use the contact details on its Register, not the ones you were given.' },
        { t: 'p', text: 'Regulators have also described clones of the regulator itself. CySEC lists a fake website impersonating CySEC among its warnings, the DFSA has cautioned that its public register has been cloned, and the FSA Seychelles has alerted people to a cloned copy of its website and a forged securities dealer licence. A page that looks official is not proof. Always type the regulator’s address yourself.' },
        { t: 'p', text: 'The FSA Seychelles also reports firms misusing another firm’s licence number, and its register shows no licence numbers. If a broker only quotes a number, ask for the company name and check that.' },
        { t: 'p', text: 'See the [licence check guide](/learn/how-to-check-a-brokers-licence/) for the register of each regulator, including the clone tricks each one has published.' },
      ],
      sources: [
        { label: 'FCA: avoid scams and unauthorised firms', url: 'https://www.fca.org.uk/consumers/avoid-scams-unauthorised-firms', checked: D },
        { label: 'CySEC: warnings', url: 'https://www.cysec.gov.cy/en-GB/investor-protection/warnings/cysec/', checked: D },
        { label: 'DFSA: caution on cloned public register', url: 'https://www.dfsa.ae/alerts/dfsa-cautions-dfsas-public-register-cloned', checked: D },
        { label: 'FSA Seychelles: alerts', url: 'https://fsaseychelles.sc/media-corner/regulatory-updates', checked: D },
      ],
    },
    {
      id: 'checks',
      heading: 'Five checks before you deposit',
      blocks: [
        { t: 'ol', items: [
          'Search the legal company name on the regulator’s own register, which you open by typing its address. Match the website and contact details.',
          'Search the regulator’s warning list. Examples: [FCA](https://www.fca.org.uk/consumers/warning-list-unauthorised-firms), [CySEC](https://www.cysec.gov.cy/en-GB/investor-protection/warnings/cysec/), [MAS](https://www.mas.gov.sg/investor-alert-list), [Japan FSA](https://www.fsa.go.jp/ordinary/chuui/mutouroku.html) and the [CFTC RED List](https://www.cftc.gov/LearnAndProtect/Resources/Check/redlist.htm). A warning list only names firms the regulator has already found, so a clean result is not a clearance.',
          'Paste the broker’s website into our [website checker](/check/), which looks for clone and warned domains.',
          'Look the broker up in our [safety verdicts](/safety/), which list closures, takeovers and regulator warnings with dated evidence.',
          'Test a small withdrawal early. Fees or delays on your own money are one of the FTC’s listed warning signs.',
        ] },
        { t: 'note', title: 'If a stranger contacted you first', text: 'An unsolicited “manager” or adviser who found you through social media or a chat app is one of the signs the FTC lists. Stop and check independently before you reply.' },
      ],
      sources: [
        { label: 'FCA: warning list', url: 'https://www.fca.org.uk/consumers/warning-list-unauthorised-firms', checked: D },
        { label: 'MAS: Investor Alert List', url: 'https://www.mas.gov.sg/investor-alert-list', checked: D },
        { label: 'Japan FSA: unregistered operators warned', url: 'https://www.fsa.go.jp/ordinary/chuui/mutouroku.html', checked: D },
        { label: 'CFTC: RED List', url: 'https://www.cftc.gov/LearnAndProtect/Resources/Check/redlist.htm', checked: D },
      ],
    },
    {
      id: 'limits',
      heading: 'What these checks cannot tell you',
      blocks: [
        { t: 'ul', items: [
          'The CFTC says its RED List is not a finding of violation, and that absence from it does not mean a firm is registered.',
          'The Japanese FSA says its list only names parties confirmed as unregistered at the time, so unlisted firms may still operate unregistered.',
          'MAS no longer publishes the names of firms that impersonate regulated institutions, so its list will not show a clone.',
        ] },
        { t: 'p', text: 'If you have already paid money, go to [what to do if you have been scammed](/learn/if-you-have-been-scammed/).' },
      ],
      sources: [
        { label: 'CFTC: RED List', url: 'https://www.cftc.gov/LearnAndProtect/Resources/Check/redlist.htm', checked: D },
        { label: 'Japan FSA: unregistered operators warned', url: 'https://www.fsa.go.jp/ordinary/chuui/mutouroku.html', checked: D },
        { label: 'MAS: Investor Alert List', url: 'https://www.mas.gov.sg/investor-alert-list', checked: D },
      ],
    },
  ],
  faq: [
    { q: 'Can a scam broker have a real licence number?', a: 'A clone can quote a real number copied from a genuine firm. The FCA tells you to use the contact details on its Register, not the ones the firm gives you.' },
    { q: 'Is a firm that is not on a warning list safe?', a: 'No. Warning lists only name firms the regulator has already identified. Check the register as well.' },
    { q: 'Should I pay an upfront fee to get my money back?', a: 'The FCA describes upfront fees for recovery as a feature of recovery room scams. See the next guide for the official routes.' },
  ],
  related: [
    { label: 'If you have been scammed', href: '/learn/if-you-have-been-scammed/' },
    { label: 'Check a website', href: '/check/' },
    { label: 'Safety verdicts', href: '/safety/' },
  ],
};

const scammed: LearnGuide = {
  slug: 'if-you-have-been-scammed',
  title: 'What to do if you have been scammed',
  seoTitle: 'What to do if a forex broker scammed you: official routes',
  description: 'Steps if you lost money to a forex or CFD scam: card disputes, reporting routes, and ombudsman limits from the FCA, FOS, CFTC, IC3 and others.',
  topic: 'Safety',
  summary: 'Stop paying, protect your evidence, dispute card payments, report to the right agency, and avoid recovery scams.',
  updated: D,
  intro: [
    'If you think you have lost money to a fake or clone broker, act quickly and calmly. This guide lists the official routes we could confirm on regulators’ and agencies’ own sites. Time limits are short, so read them early.',
    'We cannot recover money for you, and nobody who promises to for a fee should be trusted. The FCA describes upfront recovery fees as a feature of recovery room scams.',
  ],
  sections: [
    {
      id: 'first',
      heading: 'The first hour',
      blocks: [
        { t: 'ol', items: [
          'Stop sending money, including “fees”, “taxes” or “unlock” payments to release your balance.',
          'Save everything: the website address, screenshots, emails, chat messages, account numbers, transaction receipts and wallet addresses. Do not delete the account.',
          'Tell your bank or card provider straight away. See the next section for the rights the FCA describes.',
          'Do not give remote access to your computer or share your passwords with anyone offering to help.',
        ] },
        { t: 'p', text: 'The first two steps are our practical advice. The card rights and reporting routes below come from official pages.' },
      ],
    },
    {
      id: 'card',
      heading: 'Card payments and bank transfers',
      blocks: [
        { t: 'p', text: 'The FCA’s page on fraudulent payments says debit card payments can be disputed through a chargeback, and credit card payments between £100 and under £30,000 may be covered by Section 75 of the Consumer Credit Act. For payments you did not authorise, it says to tell your bank within 13 months.' },
        { t: 'p', text: 'These rules are for the UK. Other countries have their own card dispute rules, which your card provider can explain. Whether a payment to a broker counts as unauthorised depends on how it was made, so ask your bank rather than assuming.' },
      ],
      sources: [{ label: 'FCA: fraudulent payments (updated 15 May 2026)', url: 'https://www.fca.org.uk/consumers/fraudulent-payments', checked: D }],
    },
    {
      id: 'report',
      heading: 'Where to report',
      blocks: [
        { t: 'table', head: ['Country', 'Report to', 'Notes'], rows: [
          ['UK', 'Report Fraud on 0300 123 2040, then the [FCA](https://www.fca.org.uk/consumers/report-scam) on 0800 111 6768', 'The FCA says it cannot help you recover money.'],
          ['US', 'The [CFTC complaint form](https://www.cftc.gov/complaint) or 866-366-2382, the FBI’s [IC3](https://www.ic3.gov/Home/ComplaintChoice), and the FTC at ReportFraud.ftc.gov', 'IC3 says it does not work with recovery services or law firms to recover funds.'],
          ['Australia', 'Scamwatch at scamwatch.gov.au', 'The ASIC page we read points to Scamwatch. We could not open Scamwatch itself.'],
          ['Cyprus', 'Complain to the firm, then the Financial Ombudsman', 'CySEC says it has no restitution powers.'],
          ['South Africa', 'The provider, then the FAIS Ombud', 'Its determinations have the effect of a court judgment.'],
          ['Japan', 'FSA user consultation office on 0570-050588', 'The FSA says it does not mediate individual disputes.'],
        ] },
        { t: 'p', text: 'For each regulator’s own reporting page, see the [licence guides](/learn/how-to-check-a-brokers-licence/). If the firm is regulated, also tell the regulator that supervises it. If it is not, tell the regulator in your country.' },
      ],
      sources: [
        { label: 'FCA: report a scam', url: 'https://www.fca.org.uk/consumers/report-scam', checked: D },
        { label: 'CFTC: complaint', url: 'https://www.cftc.gov/complaint', checked: D },
        { label: 'FBI IC3: complaint choice', url: 'https://www.ic3.gov/Home/ComplaintChoice', checked: D },
        { label: 'CySEC: Financial Ombudsman', url: 'https://www.cysec.gov.cy/en-GB/investor-protection/fin-ombud/', checked: D },
        { label: 'FAIS Ombud', url: 'https://www.faisombud.co.za/', checked: D },
        { label: 'Japan FSA: unregistered operators warned', url: 'https://www.fsa.go.jp/ordinary/chuui/mutouroku.html', checked: D },
      ],
    },
    {
      id: 'ombudsman',
      heading: 'Complaining about a regulated firm',
      blocks: [
        { t: 'p', text: 'If the firm is genuinely authorised, an ombudsman can look at your complaint, but only after the firm has had its chance to answer.' },
        { t: 'ul', items: [
          'UK: complain to the firm, which has up to 8 weeks to respond (15 days for fraud, scam and payment complaints). Then refer the case to the [Financial Ombudsman Service](https://www.financial-ombudsman.org.uk/consumers/complaints-can-help/expect/time-limits) within 6 months of the final response. The maximum award is £455,000 for complaints referred on or after 1 April 2026 about acts on or after 1 April 2019.',
          'Australia: the Australian Financial Complaints Authority is the external dispute service. We could not open its pages, so check its limits at afca.org.au.',
          'South Africa: the provider has six weeks to respond, and you can then file with the FAIS Ombud within six months.',
          'Cyprus: the Financial Ombudsman, after the investment firm has answered.',
        ] },
        { t: 'note', title: 'Unauthorised firms', text: 'The FCA says an unauthorised firm gives you no access to the Financial Services Compensation Scheme or the Financial Ombudsman Service. For those cases the main routes are your card provider and the police.' },
      ],
      sources: [
        { label: 'FOS: time limits', url: 'https://www.financial-ombudsman.org.uk/consumers/complaints-can-help/expect/time-limits', checked: D },
        { label: 'FOS: compensation limits', url: 'https://www.financial-ombudsman.org.uk/consumers/expect/compensation', checked: D },
        { label: 'FCA: recovery room scams', url: 'https://www.fca.org.uk/consumers/recovery-room-scams', checked: D },
        { label: 'FAIS Ombud', url: 'https://www.faisombud.co.za/', checked: D },
      ],
    },
    {
      id: 'recovery',
      heading: 'Beware of recovery scams',
      blocks: [
        { t: 'p', text: 'People who have lost money are often targeted again. The FCA says recovery room scammers ask for an upfront fee, may claim to be from the FCA or the police, and that the FCA never uses webmail. The FBI’s IC3 also warns about impersonators.' },
        { t: 'p', text: 'Contact the agencies above using addresses you type yourself. Do not call a number sent to you after you reported a loss.' },
      ],
      sources: [
        { label: 'FCA: recovery room scams', url: 'https://www.fca.org.uk/consumers/recovery-room-scams', checked: D },
        { label: 'FBI IC3: complaint choice', url: 'https://www.ic3.gov/Home/ComplaintChoice', checked: D },
      ],
    },
  ],
  faq: [
    { q: 'Can the FCA get my money back?', a: 'No. The FCA’s report-a-scam page says it cannot help you recover money, but reports help it warn others and take action.' },
    { q: 'How long do I have to complain to the UK Financial Ombudsman?', a: 'Six months from the date of the firm’s final response, after the firm has had up to 8 weeks to answer (15 days for fraud and scam complaints).' },
  ],
  related: [
    { label: 'How to spot a scam', href: '/learn/how-to-spot-a-scam-broker/' },
    { label: 'Licence checks', href: '/learn/how-to-check-a-brokers-licence/' },
    { label: 'Safety verdicts', href: '/safety/' },
  ],
};

export const safetyGuides: LearnGuide[] = [spot, scammed];
