import Link from 'next/link';
import type { ReactNode } from 'react';

// Renders text with [label](url) links. Internal links use next/link; external ones open in a new tab.
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

export function RichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  LINK.lastIndex = 0;
  while ((m = LINK.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [, label, href] = m;
    out.push(
      href.startsWith('/') ? (
        <Link key={m.index} href={href} className="atl-link">{label}</Link>
      ) : (
        <a key={m.index} href={href} target="_blank" rel="noopener noreferrer nofollow" className="atl-link">{label}</a>
      ),
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

export const plain = (text: string) => text.replace(LINK, '$1');
