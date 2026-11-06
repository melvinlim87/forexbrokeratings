// Shape of a Learn guide. Content lives in one file per guide next to this one.
// Text may contain inline links written as [label](url). Internal links start with "/", external ones with "https://".
// Every guide section lists the official pages its facts came from, with the date each was checked.

export interface LearnSource {
  label: string;
  url: string;
  /** ISO date the page was read. */
  checked: string;
}

export type LearnBlock =
  | { t: 'p'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[] }
  | { t: 'note'; title?: string; text: string }
  | { t: 'table'; head: string[]; rows: string[][] };

export interface LearnSection {
  id: string;
  heading: string;
  blocks: LearnBlock[];
  sources?: LearnSource[];
}

export interface LearnFaq { q: string; a: string }

export interface LearnGuide {
  slug: string;
  title: string;
  /** Page title tag, up to 60 characters. */
  seoTitle: string;
  /** Meta description, up to 155 characters. */
  description: string;
  topic: 'Licences' | 'Basics' | 'Safety' | 'Reference';
  /** Short card text on the hub. */
  summary: string;
  /** ISO date the facts were last checked. */
  updated: string;
  intro: string[];
  sections: LearnSection[];
  /** Only when the questions are printed on the page. */
  faq?: LearnFaq[];
  related?: { label: string; href: string }[];
}
