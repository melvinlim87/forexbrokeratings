// Per-regulator facts for the licence-check guides. Every fact comes from the regulator's own site (or, for US
// leverage and Japanese protection, from NFA and Japan Investor Protection Fund pages) and carries its check date.
// Source notes with quotes: data-validation/results/content-sources-01.json.
// Where a page could not be opened or no statement was found, the text says so rather than guessing.

import type { LearnSource } from './types';

export const CHECKED = '2026-11-06';
const s = (label: string, url: string): LearnSource => ({ label, url, checked: CHECKED });

export interface RegulatorFacts {
  slug: string; // guide slug suffix
  short: string;
  full: string;
  place: string;
  /** Our own data page for brokers under this regulator, where one exists. */
  ourPage?: string;
  registerName: string;
  registerUrl: string;
  steps: string[];
  shows: string[];
  protection: string[];
  leverageLine: string;
  clone: string[];
  warnings: string[];
  complaints: string[];
  notChecked: string[];
  sourcesRegister: LearnSource[];
  sourcesProtection: LearnSource[];
  sourcesWarn: LearnSource[];
}

export const REGULATORS: RegulatorFacts[] = [
  {
    slug: 'fca',
    short: 'FCA',
    full: 'Financial Conduct Authority',
    place: 'United Kingdom',
    ourPage: '/brokers/regulator/fca/',
    registerName: 'Financial Services Register',
    registerUrl: 'https://register.fca.org.uk/',
    steps: [
      'Type register.fca.org.uk into your browser yourself. Do not follow a link from the broker or from an advert.',
      'Search by the firm’s name or by its Firm Reference Number (FRN), the unique number the FCA gives each firm.',
      'Open the firm’s entry and read its status and permissions, which list the activities it may carry out.',
      'Compare the contact details on the register with the ones you were given. If the entry has none, or they differ, call the FCA on 0800 111 6768.',
    ],
    shows: [
      'The firm’s permissions, meaning the activities it is allowed to carry out',
      'Contact details and the Firm Reference Number',
      'Unauthorised firms are flagged in search results, and firms that were once authorised can still be looked up',
    ],
    protection: [
      'The Financial Services Compensation Scheme (FSCS) can pay up to £85,000 per eligible person, per firm, for investment claims against a failed authorised firm. Check that your claim type qualifies with the FSCS.',
      'FCA rules for retail CFDs set leverage between 30:1 and 2:1 depending on the underlying asset, close positions out when funds fall to 50% of the required margin, cap your loss at the money in the account, and require a standardised risk warning. The permanent rules apply from 1 August 2019 (1 September 2019 for CFD-like options), and the FCA’s 2019 announcement also banned inducements such as sign-up bonuses. The FCA’s CFD page was last updated on 13 June 2025.',
    ],
    leverageLine: 'Retail CFD leverage is limited to between 30:1 and 2:1, depending on the underlying asset.',
    clone: [
      'The FCA publishes clone warnings, which are notices that a scam firm is copying the name or details of a genuinely authorised firm. Its warning list is the first place to look.',
      'A clone can show a real firm’s name and reference number. Only the contact details on the register tell you whether you are talking to the real firm.',
    ],
    warnings: ['https://www.fca.org.uk/consumers/warning-list-unauthorised-firms'],
    complaints: [
      'Complain to the firm first. It has up to 8 weeks to respond, or 15 days for fraud, scam and payment complaints. If you are not satisfied, you can go to the [Financial Ombudsman Service](https://www.financial-ombudsman.org.uk/consumers/how-to-complain) within 6 months of the firm’s final response. The FOS’s maximum award is £455,000 for complaints referred on or after 1 April 2026 about acts on or after 1 April 2019. An unauthorised firm gives you no access to the FSCS or the FOS.',
      'To report a suspect firm, contact the FCA on 0800 111 6768. If you have already lost money, report to Report Fraud on 0300 123 2040 first, then to the FCA. The FCA says it cannot help you recover money.',
    ],
    notChecked: [
      'The register itself loads with JavaScript, so we could not read an example entry to show you. The steps above come from the FCA’s own guidance pages (the register page was last updated 13 February 2026).',
      'We could not open the FCA Handbook text, so the per-asset-class leverage table and the client money (CASS) rules are not reproduced. The FCA page states the 30:1 to 2:1 range.',
    ],
    sourcesRegister: [
      s('FCA: using the Financial Services Register', 'https://www.fca.org.uk/consumers/using-financial-services-register'),
      s('FCA: avoid scams and unauthorised firms', 'https://www.fca.org.uk/consumers/avoid-scams-unauthorised-firms'),
    ],
    sourcesProtection: [
      s('FSCS: investments', 'https://www.fscs.org.uk/what-we-cover/investments/'),
      s('FCA: contracts for differences', 'https://www.fca.org.uk/firms/contract-for-differences'),
      s('FCA: permanent restrictions announcement, 1 July 2019', 'https://www.fca.org.uk/news/press-releases/fca-confirms-permanent-restrictions-sale-cfds-and-cfd-options-retail-consumers'),
    ],
    sourcesWarn: [
      s('FCA: warning list', 'https://www.fca.org.uk/consumers/warning-list-unauthorised-firms'),
      s('FOS: how to complain', 'https://www.financial-ombudsman.org.uk/consumers/how-to-complain'),
      s('FOS: time limits', 'https://www.financial-ombudsman.org.uk/consumers/complaints-can-help/expect/time-limits'),
      s('FOS: compensation limits', 'https://www.financial-ombudsman.org.uk/consumers/expect/compensation'),
      s('FCA: forex trading scams', 'https://www.fca.org.uk/consumers/forex-trading-scams'),
      s('FCA: report a scam', 'https://www.fca.org.uk/consumers/report-scam'),
    ],
  },
  {
    slug: 'asic',
    short: 'ASIC',
    full: 'Australian Securities and Investments Commission',
    place: 'Australia',
    ourPage: '/brokers/regulator/asic/',
    registerName: 'Professional registers search',
    registerUrl: 'https://service.asic.gov.au/search/',
    steps: [
      'Open ASIC’s “Search ASIC registers” page at asic.gov.au and choose the professional registers search.',
      'Search by the organisation’s name or number to see whether it holds an Australian financial services (AFS) licence.',
      'Check ASIC’s public warning notices register for the same name.',
      'Compare the contact details you were given with those on the register, and use the licence holder’s own details rather than ones sent to you.',
    ],
    shows: [
      'The professional registers list people and organisations that are licensed or registered to provide a financial service',
      'ASIC’s page does not spell out the exact fields, so we do not list them here. Open an entry to see what it shows',
    ],
    protection: [
      'ASIC’s product intervention order for retail CFDs sets leverage at 30:1 for major currency pairs, 20:1 for minor pairs, gold and major indices, 10:1 for other commodities and minor indices, 5:1 for shares and 2:1 for crypto-assets.',
      'Under the order, a client’s CFD losses are limited to the funds in their CFD trading account. The order took effect on 29 March 2021.',
      'The order runs to 23 May 2027. ASIC published a draft instrument on 12 October 2026 proposing to extend it to 1 April 2031, with feedback due by 16 November 2026. That needs ministerial approval, so it is a proposal, not a decision.',
      'We did not find a statement on a compensation scheme for forex or CFD clients on ASIC’s pages, so we do not claim one exists.',
    ],
    leverageLine: 'Retail CFD leverage is limited to between 30:1 and 2:1, depending on the underlying asset.',
    clone: [
      'ASIC says to check the licence on its register and to compare contact details. Scammers can quote a real licence number, so the number alone proves nothing.',
      'Report suspicious websites to Scamwatch at scamwatch.gov.au.',
    ],
    warnings: ['https://www.asic.gov.au/about-asic/news-centre/find-a-media-release/2023-releases/23-296mr-asic-releases-new-alert-list-highlighting-suspicious-investment-opportunities'],
    complaints: [
      'The Australian Financial Complaints Authority (AFCA) is the free external dispute service for financial firms. ASIC’s guidance is to go to AFCA if you are unhappy with the firm’s response. We could not open AFCA’s own pages to confirm its time limits or caps, so check them at afca.org.au.',
    ],
    notChecked: [
      'AFCA’s and Moneysmart’s pages returned an access error when we tried to read them, so the investor alert list and AFCA limits are not described in detail.',
    ],
    sourcesRegister: [
      s('ASIC: search ASIC registers', 'https://asic.gov.au/online-services/search-asics-registers/'),
    ],
    sourcesProtection: [
      s('ASIC: CFD protections strengthened (20-254MR)', 'https://asic.gov.au/about-asic/news-centre/find-a-media-release/2020-releases/20-254mr-asic-product-intervention-order-strengthens-cfd-protections/'),
      s('ASIC: ASIC order extension, 2022 (22-082MR)', 'https://www.asic.gov.au/about-asic/news-centre/find-a-media-release/2022-releases/22-082mr-asic-s-cfd-product-intervention-order-extended-for-five-years'),
      s('Federal Register of Legislation: ASIC CFD order', 'https://www.legislation.gov.au/F2020L01338/latest/text'),
      s('ASIC: moves to extend CFD protections (26-239MR)', 'https://www.asic.gov.au/about-asic/news-centre/find-a-media-release/2026-releases/26-239mr-asic-moves-to-extend-and-strengthen-cfd-consumer-protections'),
    ],
    sourcesWarn: [
      s('ASIC: alert list release (23-296MR)', 'https://www.asic.gov.au/about-asic/news-centre/find-a-media-release/2023-releases/23-296mr-asic-releases-new-alert-list-highlighting-suspicious-investment-opportunities'),
    ],
  },
  {
    slug: 'cysec',
    short: 'CySEC',
    full: 'Cyprus Securities and Exchange Commission',
    place: 'Cyprus',
    ourPage: '/brokers/regulator/cysec/',
    registerName: 'CIF regulated entities list',
    registerUrl: 'https://www.cysec.gov.cy/en-GB/entities/investment-firms/cypriot/',
    steps: [
      'Open the Cypriot Investment Firms list on cysec.gov.cy. The list we read was dated 4 May 2026.',
      'Use the A to Z index, the entity search, or download the full Excel list.',
      'Open the firm’s entry and check its licence number, licence date and any status note.',
      'Check that the website you are on is on CySEC’s list of approved domains, and make sure it is not on the list of non-approved domains.',
    ],
    shows: [
      'Licence number and licence date, and the company registration number',
      'Contact details and the approved trade names',
      'Status notes, such as a voluntary suspension or an application to give up the authorisation',
    ],
    protection: [
      'The Investor Compensation Fund pays the lower of 90% of covered claims and €20,000, and covers non-professional clients only.',
      'ESMA’s 2018 rules set CFD leverage from 30:1 for major currency pairs down to 2:1 for crypto, with a 50% close-out rule and negative balance protection. ESMA stopped renewing its own measure in 2019 because national authorities had adopted permanent national rules, so check CySEC’s own notices for the rule that applies today. We did not open CySEC’s rule text.',
      'CySEC’s complaints page says it does not have restitution powers, meaning it cannot order a firm to pay you back.',
    ],
    leverageLine: 'ESMA’s 2018 tiers ran from 30:1 to 2:1. Today’s binding rules are national, so confirm them on CySEC’s site.',
    clone: [
      'CySEC’s warnings page (227 entries when we read it, the latest dated 23 October 2026) includes a notice about a fake website impersonating CySEC itself. A page that looks like the regulator is not proof of anything.',
      'Most warnings are about unregulated entities. A firm that uses a CySEC licence it does not hold, or a website not on the approved domains list, is a red flag.',
    ],
    warnings: ['https://www.cysec.gov.cy/en-GB/investor-protection/warnings/cysec/'],
    complaints: [
      'Complain to the firm first. It should acknowledge you within 5 days. You can then take the case to the [Financial Ombudsman of the Republic of Cyprus](https://www.cysec.gov.cy/en-GB/investor-protection/fin-ombud/) (CySEC’s page on the route) within four months of the final response.',
    ],
    notChecked: [
      'We did not open CySEC’s directive text on leverage, so we state only what ESMA’s pages say.',
    ],
    sourcesRegister: [
      s('CySEC: Cypriot investment firms list', 'https://www.cysec.gov.cy/en-GB/entities/investment-firms/cypriot/'),
      s('CySEC: approved domains', 'https://www.cysec.gov.cy/entities/investment-firms/approved-domains/'),
    ],
    sourcesProtection: [
      s('CySEC: Investor Compensation Fund information', 'https://www.cysec.gov.cy/en-GB/investor-protection/tae/information/'),
      s('ESMA: final product intervention measures', 'https://www.esma.europa.eu/press-news/esma-news/esma-adopts-final-product-intervention-measures-cfds-and-binary-options'),
      s('ESMA: ceases renewal of the measures', 'https://www.esma.europa.eu/press-news/esma-news/esma-ceases-renewal-product-intervention-measures-relating-contracts'),
    ],
    sourcesWarn: [
      s('CySEC: warnings', 'https://www.cysec.gov.cy/en-GB/investor-protection/warnings/cysec/'),
      s('CySEC: how to complain', 'https://www.cysec.gov.cy/en-GB/investor-protection/how-to-complain/'),
      s('CySEC: Financial Ombudsman route', 'https://www.cysec.gov.cy/en-GB/investor-protection/fin-ombud/'),
    ],
  },
  {
    slug: 'fsca',
    short: 'FSCA',
    full: 'Financial Sector Conduct Authority',
    place: 'South Africa',
    registerName: 'FSP search',
    registerUrl: 'https://www.fsca.co.za/Entity-Persons-Search/?iframe_target=financial-services-providers',
    steps: [
      'Open the FSCA’s search page for financial services providers (FSPs) on fsca.co.za.',
      'Search the firm’s name and confirm its status is authorised.',
      'Check the FSCA’s warnings and alerts section for the same name.',
      'Make sure the company name, not just a trading name, matches what is on the broker’s legal documents.',
    ],
    shows: [
      'Whether the provider is authorised. We could not confirm the exact list of fields, so open an entry to see what it holds',
    ],
    protection: [
      'We found no retail leverage limit, compensation scheme, negative balance rule or client-money rule stated on the FSCA pages we read. That is not the same as proof that none exists.',
      'The FAIS Ombud can issue determinations, and its site says a determination has the effect of a civil judgment of a court.',
    ],
    leverageLine: 'We found no retail leverage limit stated on the FSCA pages we read.',
    clone: [
      'The FSCA publishes warnings and alerts, including notices about people impersonating it. We did not find a dedicated page on clone firms.',
    ],
    warnings: ['https://www.fsca.co.za/Latest-News/#warnings-and-alert'],
    complaints: [
      'Complain to the provider first, which has six weeks to respond. You can then file with the [FAIS Ombud](https://www.faisombud.co.za/) within six months. Its phone number is 012 762 5000.',
      'The FSCA takes enquiries on 0800 203 722.',
    ],
    notChecked: [
      'We did not find the FAIS Ombud’s monetary limit or any compensation fund for forex clients. We do not state one.',
    ],
    sourcesRegister: [
      s('FSCA: FSP search', 'https://www.fsca.co.za/Entity-Persons-Search/?iframe_target=financial-services-providers'),
      s('FSCA: FAIS verifications', 'https://www.fsca.co.za/FAIS-Verifications'),
    ],
    sourcesProtection: [s('FAIS Ombud', 'https://www.faisombud.co.za/')],
    sourcesWarn: [s('FSCA: warnings and alerts', 'https://www.fsca.co.za/Latest-News/#warnings-and-alert')],
  },
  {
    slug: 'dfsa',
    short: 'DFSA',
    full: 'Dubai Financial Services Authority',
    place: 'Dubai International Financial Centre',
    registerName: 'DFSA public register',
    registerUrl: 'https://www.dfsa.ae/public-register/firms',
    steps: [
      'Go to dfsa.ae and open the public register by typing the address yourself. The DFSA has warned about cloned copies of its register, and a genuine register address starts with dfsa.ae.',
      'Search the firm and check which financial services it is licensed to provide.',
      'Also check the list of prohibited or restricted individuals.',
    ],
    shows: ['Whether a firm or person is regulated, and the financial services it is licensed to provide'],
    protection: [
      'We found no retail leverage limit, compensation scheme or negative balance rule on DFSA pages. The DFSA’s site blocked our automated access, so this rests on search summaries and we cannot confirm the absence of such rules.',
      'The DFSA says it is not an ombudsman. It considers complaints about authorised firms and does not settle disputes for you.',
    ],
    leverageLine: 'We could not confirm any retail leverage limit, because the DFSA site blocked our access.',
    clone: [
      'The DFSA has published a caution that its public register has been cloned. This is why the address matters: a copy of the register can show anything.',
    ],
    warnings: ['https://www.dfsa.ae/your-resources/dfsa-alerts/alerts'],
    complaints: [
      'Send a written complaint through the online form on the DFSA’s complaints page. It considers complaints about authorised firms.',
    ],
    notChecked: [
      'Every dfsa.ae page returned an access error to us, so what the register shows and the rules above rest on search summaries. Read the DFSA pages yourself before relying on them.',
    ],
    sourcesRegister: [s('DFSA: public register', 'https://www.dfsa.ae/public-register/firms')],
    sourcesProtection: [s('DFSA: complaints', 'https://www.dfsa.ae/your-resources/consumer/complaints')],
    sourcesWarn: [
      s('DFSA: alerts', 'https://www.dfsa.ae/your-resources/dfsa-alerts/alerts'),
      s('DFSA: caution on cloned public register', 'https://www.dfsa.ae/alerts/dfsa-cautions-dfsas-public-register-cloned'),
    ],
  },
  {
    slug: 'fsa-seychelles',
    short: 'FSA Seychelles',
    full: 'Financial Services Authority, Seychelles',
    place: 'Seychelles',
    ourPage: '/brokers/regulator/fsa-seychelles/',
    registerName: 'Regulated entities, capital markets',
    registerUrl: 'https://fsaseychelles.sc/regulated-entities',
    steps: [
      'Open the regulated entities section on fsaseychelles.sc and choose capital markets.',
      'Find the securities dealer by name. Entries are blocks of text, not a table.',
      'Compare the company name, trade name, website and address with what the broker states.',
      'Do not expect a licence number on the page. The register does not show one.',
    ],
    shows: [
      'Legal name, trade name, website (for most entries), address, phone and email',
      'Occasionally a status, for example “Assessment”',
      'Accredited securities dealer representatives and the firm they work for',
    ],
    protection: [
      'We found no retail leverage limit, compensation scheme or negative balance rule on the pages we read.',
      'The FSA has said in a press release that it could not help recover funds where no licence was issued. That is a reason to check the register before you deposit, not after.',
    ],
    leverageLine: 'We found no retail leverage limit stated on the pages we read.',
    clone: [
      'The FSA has issued alerts about a cloned copy of its own website and a forged securities dealer licence.',
      'It has also warned about firms that misuse another firm’s licence number. Because the register does not list numbers, a number quoted by a broker cannot be checked against it. Match the company name and website instead.',
    ],
    warnings: [
      'https://fsaseychelles.sc/media-corner/regulatory-updates',
      'https://fsaseychelles.sc/enforcement/regulatory-enforcements',
    ],
    complaints: [
      'Complain to the provider first and allow 21 business days. If it is not resolved, use the FSA’s [online complaint form](https://fsaseychelles.sc/complaint-handling).',
    ],
    notChecked: ['We did not read the last part of the capital markets page, so a firm that is not found may still be further down.'],
    sourcesRegister: [
      s('FSA Seychelles: regulated entities', 'https://fsaseychelles.sc/regulated-entities'),
      s('FSA Seychelles: capital markets list', 'https://www.fsaseychelles.sc/regulated-entities/capital-markets'),
    ],
    sourcesProtection: [s('FSA Seychelles: press releases', 'https://fsaseychelles.sc/media-corner/press-releases')],
    sourcesWarn: [
      s('FSA Seychelles: regulatory updates', 'https://fsaseychelles.sc/media-corner/regulatory-updates'),
      s('FSA Seychelles: complaint handling', 'https://fsaseychelles.sc/complaint-handling'),
    ],
  },
  {
    slug: 'vfsc',
    short: 'VFSC',
    full: 'Vanuatu Financial Services Commission',
    place: 'Vanuatu',
    registerName: 'Financial dealers licensee list',
    registerUrl: 'https://www.vfsc.vu/financial-dealers-licensee-list',
    steps: [
      'Open the financial dealers licensee list on vfsc.vu and look for the firm’s legal name or company number.',
      'Read the class of licence and the licence status columns. The page does not explain the classes.',
      'Then open the VFSC public notices page. It carries revocation and intention-to-revoke notices that can be newer than the list.',
    ],
    shows: [
      'Five columns: date of licence, company number, name of licensee, class of licence and licence status',
      'When we read it, the list had 67 licensees and every one was marked “Active”. The page gives no “as of” date',
    ],
    protection: [
      'We found no compensation scheme, retail leverage limit, negative balance rule or client-money rule on the VFSC pages we read. Do not assume any of them applies to a Vanuatu licence.',
      'The public notices page showed a batch of licence revocation notices in November 2026 for more than a dozen named dealers, while the list still showed “Active” for licensees. The list can lag the notices, so always read both.',
    ],
    leverageLine: 'We found no retail leverage limit stated on the VFSC pages we read.',
    clone: [
      'The public notices page includes a 2017 notice that the VFSC does not recognise a body calling itself the “Vanuatu Independent Financial Regulatory Authority”. Look-alike regulator names are a known tactic.',
    ],
    warnings: ['https://www.vfsc.vu/press-releases/public-notices/'],
    complaints: [
      'We did not find a dedicated complaints page. The VFSC site lists registrar@vfsc.vu and info@vfsc.vu as contact addresses.',
    ],
    notChecked: ['The registry services portal, and any VFSC complaints procedure, were not located.'],
    sourcesRegister: [s('VFSC: financial dealers licensee list', 'https://www.vfsc.vu/financial-dealers-licensee-list')],
    sourcesProtection: [s('VFSC: public notices', 'https://www.vfsc.vu/press-releases/public-notices/')],
    sourcesWarn: [s('VFSC: public notices', 'https://www.vfsc.vu/press-releases/public-notices/')],
  },
  {
    slug: 'fsc-mauritius',
    short: 'FSC Mauritius',
    full: 'Financial Services Commission, Mauritius',
    place: 'Mauritius',
    registerName: 'Register of licensees',
    registerUrl: 'https://www.fscmauritius.org/en/being-supervised/register-of-licensees',
    steps: [
      'Open the Register of Licensees on fscmauritius.org by typing the address yourself.',
      'Search for the exact legal name of the firm, not just the brand.',
      'Read the FSC’s investor alerts and communiqués before you deal with the firm.',
    ],
    shows: ['We could not read the register, because the FSC’s site blocked our access, so we cannot say which fields it shows'],
    protection: [
      'We could not read any FSC statement on compensation, leverage, negative balance protection or client-money segregation. We do not state any.',
    ],
    leverageLine: 'We could not check any leverage rule, because the FSC site blocked our access.',
    clone: [
      'The FSC’s investor alerts exist as PDF notices on its site. We could not open them, so we cannot describe clone tactics from them.',
    ],
    warnings: ['https://www.fscmauritius.org/en/news'],
    complaints: [
      'The FSC has an online complaints portal. A search result snippet said complaints must use it from 16 March 2026, but we could not open the page to confirm that. Check the FSC site.',
    ],
    notChecked: [
      'The register, the news and alerts page and the complaints document all returned HTTP 403 to us. Everything here is only a pointer. Read the FSC pages yourself.',
    ],
    sourcesRegister: [s('FSC Mauritius: register of licensees (could not open)', 'https://www.fscmauritius.org/en/being-supervised/register-of-licensees')],
    sourcesProtection: [],
    sourcesWarn: [s('FSC Mauritius: news and investor alerts (could not open)', 'https://www.fscmauritius.org/en/news')],
  },
  {
    slug: 'cima',
    short: 'CIMA',
    full: 'Cayman Islands Monetary Authority',
    place: 'Cayman Islands',
    registerName: 'Search entities',
    registerUrl: 'https://www.cima.ky/search-entities-cima',
    steps: [
      'Open the “Search entities” page on cima.ky.',
      'Type all or part of the entity name in the text box.',
      'Pick a sector from the drop-down (for securities there are full, registered person and restricted categories) or leave it on “All”.',
      'Click submit and read the reference number, name, type, status effective date and status columns.',
    ],
    shows: [
      'Reference number, name, type, status effective date and status',
      'CIMA’s page says the search covers entities currently licensed or registered by it',
    ],
    protection: [
      'We found no compensation scheme, retail leverage limit or negative balance rule on the CIMA pages we read. We do not claim any exists.',
    ],
    leverageLine: 'We found no retail leverage limit stated on the CIMA pages we read.',
    clone: [
      'CIMA publishes warning notices and a list of fraudulent websites. A list dated 21 October 2026 appeared in search results, but the file returned an error when we tried to open it, so we cannot describe its contents.',
    ],
    warnings: ['https://www.cima.ky/warning-notices'],
    complaints: ['We did not find a CIMA complaints page. The warning notices page lists a phone number, +1 (345) 949-7089, without saying what it is for.'],
    notChecked: ['CIMA’s investor tips page did not load, and its fraudulent websites list returned an error.'],
    sourcesRegister: [s('CIMA: search entities', 'https://www.cima.ky/search-entities-cima')],
    sourcesProtection: [s('CIMA: warning notices', 'https://www.cima.ky/warning-notices')],
    sourcesWarn: [s('CIMA: warning notices', 'https://www.cima.ky/warning-notices')],
  },
  {
    slug: 'mas',
    short: 'MAS',
    full: 'Monetary Authority of Singapore',
    place: 'Singapore',
    registerName: 'Financial Institutions Directory',
    registerUrl: 'https://eservices.mas.gov.sg/fid',
    steps: [
      'Open the Financial Institutions Directory on eservices.mas.gov.sg.',
      'Choose to see all financial institutions, or browse by sector and category.',
      'Use the licence type and status filter to narrow the list, then open the entity to see its licences and regulated activities.',
      'For an individual adviser or representative, use the separate Representatives Register.',
    ],
    shows: ['The regulated institutions and the regulated activities each one may carry out'],
    protection: [
      'We found no MAS page stating compensation for forex or CFD clients, or a retail CFD leverage cap, so we do not state either.',
    ],
    leverageLine: 'We found no retail CFD leverage cap on the MAS pages we read.',
    clone: [
      'MAS says scammers may impersonate MAS-regulated institutions. Verify the institution’s identity through the directory and official channels, and do not rely on contact details given by the other party.',
      'MAS no longer publishes the names of firms that impersonate regulated institutions on its Investor Alert List, so a firm missing from that list is not cleared.',
    ],
    warnings: ['https://www.mas.gov.sg/investor-alert-list'],
    complaints: [
      'MAS’s Investor Alert List page links to a contact page but does not say it takes reports. We did not verify a dedicated complaints route.',
    ],
    notChecked: ['We did not confirm whether the directory has a keyword search box.'],
    sourcesRegister: [
      s('MAS: Financial Institutions Directory', 'https://eservices.mas.gov.sg/fid'),
      s('MAS: directories', 'https://www.mas.gov.sg/directories'),
    ],
    sourcesProtection: [s('MAS: Investor Alert List', 'https://www.mas.gov.sg/investor-alert-list')],
    sourcesWarn: [s('MAS: Investor Alert List', 'https://www.mas.gov.sg/investor-alert-list')],
  },
  {
    slug: 'jfsa',
    short: 'JFSA',
    full: 'Financial Services Agency, Japan',
    place: 'Japan',
    registerName: 'Registered financial instruments business operators',
    registerUrl: 'https://www.fsa.go.jp/ordinary/iwagai/',
    steps: [
      'The FSA says an operator offering FX to people in Japan must be registered as a financial instruments business operator. Overseas licences are not enough to solicit Japanese residents.',
      'The FSA publishes registered operators in PDF lists and has a search tool for names and phone numbers. Start from the FSA’s FX explanation page, which links to them (the page is in Japanese).',
      'Then check the FSA’s list of unregistered operators that received warnings. A firm missing from the warning list is not thereby registered.',
    ],
    shows: ['Registered operators are published in FSA lists. We did not extract the exact list address, so start from the FSA page above'],
    protection: [
      'Individuals trading over-the-counter FX must keep margin of at least 4% of the transaction value, which the FSA converts to leverage of 25 times or less. The rule has applied since 1 August 2011.',
      'Operators must hold client money in cash trusts at trust banks, separate from their own assets.',
      'The Japan Investor Protection Fund pays up to ¥10 million per person per failed firm, but its own Q&A lists FX margin trading and OTC derivatives, including CFDs, as not covered. Do not assume your FX deposit is protected.',
    ],
    leverageLine: 'Individuals face a cap of 25 times, since 1 August 2011.',
    clone: [
      'The FSA notes some scammers use the names of registered firms. Its unregistered operator list only names parties confirmed as unregistered at the time of the warning, so unlisted firms may still operate illegally.',
    ],
    warnings: ['https://www.fsa.go.jp/ordinary/chuui/mutouroku.html'],
    complaints: [
      'The FSA’s user consultation office takes fraud consultations on 0570-050588 on weekdays from 10:00 to 17:00, and the SESC information desk is 0570-00-3581. The FSA says its desk does not mediate individual disputes.',
      'The FSA names FINMAC (the Financial Futures Association of Japan) as the body for complaints and arbitration about its member firms.',
    ],
    notChecked: ['The FX page shows an update date of 21 February 2020, so check the live page. We did not open the statute text.'],
    sourcesRegister: [
      s('FSA Japan: OTC FX explanation (Japanese)', 'https://www.fsa.go.jp/ordinary/iwagai/'),
      s('FSA Japan: unregistered operators warned (Japanese)', 'https://www.fsa.go.jp/ordinary/chuui/mutouroku.html'),
    ],
    sourcesProtection: [
      s('FSA Japan: minister’s press conference, 12 August 2011', 'https://www.fsa.go.jp/en/conference/minister/2011/20110812.html'),
      s('Japan Investor Protection Fund: Q&A (Japanese)', 'https://jipf.or.jp/qa/'),
    ],
    sourcesWarn: [s('FSA Japan: unregistered operators warned (Japanese)', 'https://www.fsa.go.jp/ordinary/chuui/mutouroku.html')],
  },
  {
    slug: 'nfa-cftc',
    short: 'NFA and CFTC',
    full: 'National Futures Association and Commodity Futures Trading Commission',
    place: 'United States',
    registerName: 'NFA BASIC',
    registerUrl: 'https://www.nfa.futures.org/basicnet/',
    steps: [
      'Go to cftc.gov/check, which sends you to NFA BASIC (Background Affiliation Status Information Center).',
      'Choose the Firm tab, type the firm’s name and search.',
      'Open the full profile and read the registration status, NFA membership and any regulatory or disciplinary history. Look for forex dealer member status. An NFA ID number alone does not show membership.',
      'Also check the CFTC’s RED List, which names unregistered entities that claim to be registered or appear to need registration, even if the firm is not on it.',
    ],
    shows: [
      'Registration status, including the basis of any exemption',
      'Disciplinary or regulatory history, and financial information',
    ],
    protection: [
      'US retail forex dealers must take a security deposit of 2% of the notional value for ten specified major currencies, equal to 50:1, and 5% for other transactions, equal to 20:1. The ten currencies named are GBP, CHF, CAD, JPY, EUR, AUD, NZD, SEK, NOK and DKK. This sits in NFA Financial Requirements Section 12, which states the percentages, not the ratios. We did not verify any later per-pair increases.',
      'The NFA’s forex guide requires that positions are offset first-in, first-out, so hedging is not allowed (Compliance Rule 2-43(b)).',
      'The NFA’s guide does not describe segregation for forex, and forbids members from telling you forex funds are “segregated”.',
      'We found no compensation scheme on the pages we read. The CFTC warns you may have little or no protection with unregistered firms.',
    ],
    leverageLine: 'Retail forex leverage works out at 50:1 on specified majors and 20:1 on other transactions.',
    clone: [
      'The NFA has published an advisory about fraudsters posing as NFA staff. The CFTC’s RED List is a list of entities, not a finding of violation.',
    ],
    warnings: ['https://www.cftc.gov/LearnAndProtect/Resources/Check/redlist.htm'],
    complaints: [
      'The NFA’s [online complaint form](https://www.nfa.futures.org/basicnet/Complaint.aspx) is for complaints about NFA members only. For others, the CFTC takes tips and complaints at [cftc.gov/complaint](https://www.cftc.gov/complaint) or on 866-366-2382.',
      'The CFTC also runs a customer reparations process for those who lose money through a registrant’s violation.',
      'The CFTC page links the FBI’s Internet Crime Complaint Center at ic3.gov.',
    ],
    notChecked: ['We did not run BASIC searches, as they are interactive.'],
    sourcesRegister: [
      s('CFTC: verify registration', 'https://www.cftc.gov/check'),
      s('NFA: BASIC', 'https://www.nfa.futures.org/basicnet/'),
    ],
    sourcesProtection: [
      s('NFA: Financial Requirements Section 12', 'https://www.nfa.futures.org/rulebooksql/rules.aspx?RuleID=SECTION+12&Section=7'),
      s('NFA: forex regulatory guide', 'https://www.nfa.futures.org/members/member-resources/files/forex-regulatory-guide.html'),
      s('CFTC: RED List', 'https://www.cftc.gov/LearnAndProtect/Resources/Check/redlist.htm'),
    ],
    sourcesWarn: [
      s('CFTC: RED List', 'https://www.cftc.gov/LearnAndProtect/Resources/Check/redlist.htm'),
      s('NFA: investor resources', 'https://www.nfa.futures.org/investors/investor-resources/index.html'),
      s('CFTC: complaint', 'https://www.cftc.gov/complaint'),
    ],
  },
];
