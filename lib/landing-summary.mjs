// Intro sentences for the landing pages, built only from a group's own stored fields.
// One place so every family (regulator, platform, country, payment, feature) reads the same way and every page differs
// by its numbers and names.

const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const list = (a) => (a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

/**
 * Sentences about a group of brokers: how many are rated and which rate highest, stated minimum deposits (a stored 0
 * is "not stated" and never counted), the most common listed platform, and how many register-confirmed licence
 * entries back the list.
 * @param {any[]} brokers rows of a landingData() group
 * @param {{ skip?: string[] }} [opts] topics to leave out when the page itself is about them ('platforms', 'licences')
 * @returns {string[]}
 */
export function summarize(brokers, opts = {}) {
  const skip = opts.skip || [];
  const out = [];
  const rated = brokers.filter((b) => typeof b.rating === 'number');
  if (rated.length > 0) {
    const top = [...rated].sort((a, b) => b.rating - a.rating).slice(0, 3);
    out.push(`${rated.length === brokers.length ? `All ${brokers.length}` : `${rated.length} of the ${brokers.length}`} carry an overall rating from us; ${list(top.map((b) => `${b.name} (${b.rating.toFixed(1)}/10)`))} rate highest.`);
  } else {
    out.push(`None of the ${brokers.length} has an overall rating from us yet, so they are listed by popularity.`);
  }
  const dep = brokers.map((b) => b.minDeposit).filter((x) => typeof x === 'number' && x > 0).sort((a, b) => a - b);
  if (dep.length >= 2) {
    const med = dep.length % 2 ? dep[(dep.length - 1) / 2] : (dep[dep.length / 2 - 1] + dep[dep.length / 2]) / 2;
    out.push(`${dep.length} state a minimum deposit: the median is ${money(med)} and the range runs from ${money(dep[0])} to ${money(dep[dep.length - 1])}.`);
  } else if (dep.length === 1) {
    out.push(`Only one states a minimum deposit (${money(dep[0])}); for the rest we hold no figure.`);
  } else {
    out.push('None states a minimum deposit in the data we hold.');
  }
  if (!skip.includes('platforms')) {
    const c = {};
    for (const b of brokers) for (const p of new Set(b.platforms || [])) c[p] = (c[p] || 0) + 1;
    const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
    if (top) out.push(`${top[0]} is the platform listed most often (${top[1]} of ${brokers.length}).`);
  }
  const entries = brokers.reduce((n, b) => n + (b.licences ? b.licences.length : 0), 0);
  if (!skip.includes('licences') && entries > 0) out.push(`Together they hold ${entries} register-confirmed licence entr${entries === 1 ? 'y' : 'ies'}.`);
  return out;
}
