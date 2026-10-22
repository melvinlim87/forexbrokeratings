// Minimal RSS 2.0 / RSS 1.0 (RDF) reader: just the fields the feed needs. No dependencies.
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function decode(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
}

/** Plain text of an element's inner XML: CDATA unwrapped, tags removed, entities decoded, whitespace collapsed. */
export function plain(s = '') {
  const noCdata = s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  const text = decode(decode(noCdata.replace(/<[^>]*>/g, ' ')).replace(/<[^>]*>/g, ' '));
  return text.replace(/\s+/g, ' ').trim();
}

function tag(block, name) {
  const re = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i');
  const m = block.match(re);
  return m ? m[1] : '';
}

export function parseFeed(xml) {
  const items = [];
  for (const m of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)) {
    const b = m[1];
    const link = plain(tag(b, 'link')) || (m[0].match(/rdf:about="([^"]+)"/) || [])[1] || '';
    items.push({
      title: plain(tag(b, 'title')),
      link,
      description: plain(tag(b, 'description') || tag(b, 'content:encoded')),
      date: plain(tag(b, 'pubDate') || tag(b, 'dc:date') || tag(b, 'dcterms:issued')),
      guid: plain(tag(b, 'guid')),
    });
  }
  return items;
}
