import type { LearnGuide, LearnSection } from './types';

const D = '2026-11-06';

// Terms are written in plain English. Terms about regulation point to the official page that uses them.
const TERMS: Record<string, [string, string][]> = {
  'a-d': [
    ['Ask price', 'The price at which you can buy. It is always higher than the bid price.'],
    ['Bid price', 'The price at which you can sell.'],
    ['Base currency', 'The first currency in a pair. In EUR/USD it is the euro, and the quoted price is how many US dollars one euro costs.'],
    ['CFD (contract for difference)', 'A contract that pays the difference between the opening and closing price of an asset, without you owning the asset. The FCA, ESMA and ASIC all restrict how CFDs are sold to retail clients.'],
    ['Client money', 'Money a firm holds for clients. Rules on keeping it apart from the firm’s own money differ by country, so see [leverage, margin and client money](/learn/leverage-margin-and-negative-balance/).'],
    ['Clone firm', 'A scam that copies the name, address or licence number of a genuine regulated firm. See [how to spot a scam](/learn/how-to-spot-a-scam-broker/).'],
    ['Commission', 'A fee charged per trade or per lot, on top of the spread. See [spreads and commission](/learn/account-types-spreads-and-execution/).'],
    ['Counterparty', 'The other side of your trade. The NFA defines a forex dealer member as a firm that acts as counterparty to at least one customer.'],
    ['Dealing desk (market maker)', 'A broker model in which the broker takes the other side of client trades. Industry term; we found no regulator definition.'],
  ],
  'e-l': [
    ['ECN', 'Electronic communication network. Brokers using the label say they pass client orders to a network of liquidity providers. Industry term; we found no regulator definition.'],
    ['ESMA', 'The European Securities and Markets Authority, which set the 2018 CFD leverage tiers before national authorities took over.'],
    ['FRN (Firm Reference Number)', 'The unique number the FCA gives each firm on its Financial Services Register. Clone firms can copy it, so match the contact details too.'],
    ['Hedging', 'Holding opposite positions to offset risk. US retail forex dealers must offset positions first-in, first-out, so the NFA guide does not allow hedging in the same account.'],
    ['IB (introducing broker)', 'A person or firm that refers clients to a broker for payment. In the US, the NFA says entities introducing forex customers must register as IBs.'],
    ['Inducement', 'A reward for opening an account or trading, such as a deposit bonus. The FCA ban and ASIC’s order cover inducements for retail CFD clients.'],
    ['Leverage', 'Controlling a larger position than your deposit. At 30:1, 1,000 of margin supports a 30,000 position.'],
    ['Liquidity provider', 'A bank or other firm that supplies prices a broker uses to quote you.'],
    ['Lot', 'A standard trade size. In forex a standard lot is usually 100,000 units of the base currency, a mini lot is 10,000 and a micro lot is 1,000. Brokers can define their own sizes.'],
  ],
  'm-r': [
    ['Margin', 'The money set aside to hold a leveraged position. See [leverage and margin](/learn/leverage-margin-and-negative-balance/).'],
    ['Margin call', 'A broker warning that your funds have fallen close to the level needed to keep positions open.'],
    ['Margin close-out', 'The FCA rule that positions are closed when funds fall to 50% of the margin required for retail CFD clients.'],
    ['Negative balance protection', 'A rule or promise that you cannot lose more than the money in your account. The FCA and ESMA state it for retail CFD clients, and ASIC limits CFD losses to the funds in the account.'],
    ['Order execution policy', 'A broker’s document describing how it fills client orders.'],
    ['Pip', 'The smallest usual price move in a currency pair, typically the fourth decimal place (0.0001), or the second for yen pairs. Brokers may quote fractional pips as well.'],
    ['Professional client', 'A client category with fewer protections than retail. The FCA says a client who opts up to professional status loses some protections.'],
    ['Quote currency', 'The second currency in a pair, in which the price is stated.'],
    ['Rebate (cashback)', 'A share of the broker’s revenue on your trades paid back to you. See [deposits and cashback](/learn/deposits-withdrawals-and-cashback/).'],
    ['RED List', 'The CFTC list of foreign entities that appear to need CFTC registration but are not registered. A listing is not a finding of violation.'],
    ['Retail client', 'An ordinary customer, as opposed to a professional one. Retail clients get the strongest CFD protections in the UK, EU and Australia.'],
  ],
  's-z': [
    ['Segregation', 'Keeping client money apart from a firm’s own. The Japan FSA requires trust-bank segregation for OTC FX. The NFA forbids US forex dealers from calling funds segregated.'],
    ['Slippage', 'The difference between the price you asked for and the price you got, often during fast markets.'],
    ['Spread', 'The gap between the bid and ask price. It is a cost you pay on opening and closing a trade.'],
    ['Stop-out', 'The point at which a broker closes your positions automatically. A broker term whose level each firm sets.'],
    ['Swap (rollover)', 'A charge or credit for holding a position overnight, based on the interest difference between the two currencies and the broker’s mark-up. Swap-free accounts remove it.'],
    ['STP (straight-through processing)', 'A label for brokers that say they route orders on to liquidity providers without a dealing desk. Industry term; we found no regulator definition.'],
    ['Warning list', 'A regulator’s list of firms it says operate without authorisation or are not what they claim. See [licence checks](/learn/how-to-check-a-brokers-licence/).'],
  ],
};

const HEADS: Record<string, string> = { 'a-d': 'A to D', 'e-l': 'E to L', 'm-r': 'M to R', 's-z': 'S to Z' };

const sections: LearnSection[] = Object.entries(TERMS).map(([id, list]) => ({
  id,
  heading: HEADS[id],
  blocks: [{ t: 'ul', items: list.map(([term, def]) => `${term}: ${def}`) }],
}));

sections.push({
  id: 'sources',
  heading: 'Where the regulatory terms come from',
  blocks: [
    { t: 'p', text: 'Terms like margin close-out, negative balance protection, inducement and professional client are used on the official pages listed below. Market terms such as pip, lot, ECN and STP are standard industry usage. We looked for regulator definitions of those and did not find ones we could open, so we describe them without attributing them to a regulator.' },
  ],
  sources: [
    { label: 'FCA: contracts for differences', url: 'https://www.fca.org.uk/firms/contract-for-differences', checked: D },
    { label: 'ESMA: agrees to restrict CFDs (27 Mar 2018)', url: 'https://www.esma.europa.eu/press-news/esma-news/esma-agrees-prohibit-binary-options-and-restrict-cfds-protect-retail-investors', checked: D },
    { label: 'ASIC: CFD protections strengthened (20-254MR)', url: 'https://www.asic.gov.au/about-asic/news-centre/find-a-media-release/2020-releases/20-254mr-asic-product-intervention-order-strengthens-cfd-protections', checked: D },
    { label: 'NFA: forex regulatory guide', url: 'https://www.nfa.futures.org/members/member-resources/files/forex-regulatory-guide.html', checked: D },
    { label: 'NFA: who has to register as an IB', url: 'https://www.nfa.futures.org/registration-membership/who-has-to-register/ib.html', checked: D },
    { label: 'CFTC: RED List', url: 'https://www.cftc.gov/LearnAndProtect/Resources/Check/redlist.htm', checked: D },
    { label: 'Japan FSA: OTC FX explanation (Japanese)', url: 'https://www.fsa.go.jp/ordinary/iwagai/', checked: D },
    { label: 'FCA: Financial Services Register', url: 'https://www.fca.org.uk/firms/financial-services-register', checked: D },
  ],
});

export const glossaryGuide: LearnGuide = {
  slug: 'glossary',
  title: 'Forex and CFD glossary',
  seoTitle: 'Forex and CFD glossary: plain-English terms',
  description: 'Plain-English definitions of forex and CFD terms such as pip, lot, spread, leverage, margin call, negative balance protection and ECN, with regulator sources.',
  topic: 'Reference',
  summary: 'Short definitions of the terms brokers and regulators use, linked to the guides.',
  updated: D,
  intro: ['Short definitions of the words you meet when you read a broker’s terms or a regulator’s warning. Where a term is used on an official page, we link it in the sources at the end.'],
  sections,
  related: [
    { label: 'Leverage and margin', href: '/learn/leverage-margin-and-negative-balance/' },
    { label: 'Account types and costs', href: '/learn/account-types-spreads-and-execution/' },
    { label: 'Licence checks', href: '/learn/how-to-check-a-brokers-licence/' },
  ],
};
