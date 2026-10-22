import fs from 'fs';

const rawResults = JSON.parse(fs.readFileSync('scripts/audit_results_cache.json', 'utf8'));

// Filter by categories
const active200 = rawResults.filter(r => r.audit?.status === 200);
const redirects = rawResults.filter(r => r.audit?.redirected || [301, 302, 307, 308].includes(r.audit?.status));
const clientBlocked403 = rawResults.filter(r => r.audit?.status === 403);
const notFound404 = rawResults.filter(r => r.audit?.status === 404);
const deadDnsOrError = rawResults.filter(r => r.audit?.status === 'ERROR' || r.audit?.status === 'INVALID_URL');
const timeouts = rawResults.filter(r => r.audit?.status === 'TIMEOUT');

console.log('=== OFFICIAL WEB AUDIT BREAKDOWN ===');
console.log('Total Brokers Probed:', rawResults.length);
console.log('Active (200 OK):', active200.length);
console.log('Redirected (301/302 Canonical/Rebrand):', redirects.length);
console.log('Cloudflare / Bot Protected (403):', clientBlocked403.length);
console.log('Dead / Not Found (404):', notFound404.length);
console.log('Connection Failed / DNS Dead:', deadDnsOrError.length);
console.log('Timeouts:', timeouts.length);

console.log('\n--- TOP 25 REDIRECTS (Domain Migrations / Rebrands) ---');
redirects.slice(0, 25).forEach(r => {
  console.log(`- ${r.name} (${r.slug}): ${r.targetUrl} -> [${r.audit.status}] ${r.audit.finalUrl}`);
});

console.log('\n--- 404 DEAD BROKERS ---');
notFound404.forEach(r => {
  console.log(`- ${r.name} (${r.slug}): ${r.targetUrl}`);
});

console.log('\n--- SAMPLE DNS / CONNECTION FAILURES ---');
deadDnsOrError.slice(0, 15).forEach(r => {
  console.log(`- ${r.name} (${r.slug}): ${r.targetUrl} (${r.audit.error})`);
});
