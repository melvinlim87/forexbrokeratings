import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';
import { URL } from 'url';

const BROKERS_JSON_PATH = 'app/preview-hero/_data/generated/brokers.json';
const BROKERS_RICH_DIR = 'app/preview-hero/_data/generated/brokers-rich';
const MASTER_CATALOG_PATH = 'lib/brokers-master-catalog.json';

// Load sources
const brokersData = JSON.parse(fs.readFileSync(BROKERS_JSON_PATH, 'utf8'));
const brokers = brokersData.brokers || [];

let catalog = [];
if (fs.existsSync(MASTER_CATALOG_PATH)) {
  catalog = JSON.parse(fs.readFileSync(MASTER_CATALOG_PATH, 'utf8'));
}
const catalogMap = new Map();
catalog.forEach(c => {
  if (c.slug) catalogMap.set(c.slug, c);
  if (c.id) catalogMap.set(String(c.id), c);
});

console.log(`Aggregating official URLs for ${brokers.length} brokers...`);

// Extract official URL for each broker
const brokerTargets = [];

for (const b of brokers) {
  let targetUrl = b.affiliateUrl || '';
  
  // Check rich data
  const richPath = path.join(BROKERS_RICH_DIR, `${b.slug}.json`);
  let richData = null;
  if (fs.existsSync(richPath)) {
    try {
      richData = JSON.parse(fs.readFileSync(richPath, 'utf8'));
      if (richData.companyProfileData?.website) {
        targetUrl = richData.companyProfileData.website;
      } else if (richData.website) {
        targetUrl = richData.website;
      }
    } catch (e) {}
  }

  // Check catalog
  if (!targetUrl || targetUrl.includes('affiliate') || targetUrl.includes('track')) {
    const cat = catalogMap.get(b.slug) || catalogMap.get(String(b.id));
    if (cat?.website) {
      targetUrl = cat.website;
    }
  }

  // If URL has no protocol, add https://
  if (targetUrl && !targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    targetUrl = 'https://' + targetUrl;
  }

  // If still empty, infer from slug
  if (!targetUrl) {
    targetUrl = `https://www.${b.slug}.com`;
  }

  brokerTargets.push({
    name: b.name,
    slug: b.slug,
    rating: b.rating,
    founded: b.founded,
    headquarters: b.headquarters,
    minDeposit: b.minDeposit,
    platforms: b.platforms,
    jurisdictionIds: b.jurisdictionIds,
    targetUrl,
    hasRichData: !!richData,
    richDataRegulations: richData?.entityRegulations || richData?.regulations || [],
    richQuickStats: richData?.quickStats || null
  });
}

console.log(`Prepared ${brokerTargets.length} broker targets for audit.`);

// Helper to probe a URL with timeout & redirect tracking
function probeUrl(targetUrl, timeoutMs = 8000, maxRedirects = 3) {
  return new Promise((resolve) => {
    try {
      const parsed = new URL(targetUrl);
      const client = parsed.protocol === 'http:' ? http : https;
      
      const options = {
        method: 'GET',
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'http:' ? 80 : 443),
        path: parsed.pathname + parsed.search,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Cache-Control': 'no-cache'
        },
        timeout: timeoutMs,
        rejectUnauthorized: false
      };

      const req = client.request(options, (res) => {
        const statusCode = res.statusCode;
        const redirectUrl = res.headers.location;

        if ([301, 302, 307, 308].includes(statusCode) && redirectUrl && maxRedirects > 0) {
          let resolvedRedirect = redirectUrl;
          if (redirectUrl.startsWith('/')) {
            resolvedRedirect = `${parsed.protocol}//${parsed.host}${redirectUrl}`;
          }
          resolve({
            ok: true,
            status: statusCode,
            redirected: true,
            finalUrl: resolvedRedirect,
            server: res.headers.server || '',
            contentType: res.headers['content-type'] || ''
          });
          return;
        }

        let bodyChunk = '';
        res.on('data', (chunk) => {
          if (bodyChunk.length < 5000) bodyChunk += chunk;
        });

        res.on('end', () => {
          const titleMatch = bodyChunk.match(/<title[^>]*>([^<]*)<\/title>/i);
          resolve({
            ok: statusCode >= 200 && statusCode < 400,
            status: statusCode,
            redirected: false,
            finalUrl: targetUrl,
            title: titleMatch ? titleMatch[1].trim() : '',
            server: res.headers.server || '',
            contentType: res.headers['content-type'] || ''
          });
        });
      });

      req.on('timeout', () => {
        req.destroy();
        resolve({ ok: false, status: 'TIMEOUT', error: 'Request timed out after ' + timeoutMs + 'ms' });
      });

      req.on('error', (err) => {
        resolve({ ok: false, status: 'ERROR', error: err.message });
      });

      req.end();
    } catch (err) {
      resolve({ ok: false, status: 'INVALID_URL', error: err.message });
    }
  });
}

// Concurrency pool
async function runAuditPool(items, concurrency = 15) {
  const results = [];
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const currentIdx = index++;
      const item = items[currentIdx];
      const probeRes = await probeUrl(item.targetUrl);
      results[currentIdx] = {
        ...item,
        audit: probeRes
      };
      if (currentIdx % 25 === 0 || currentIdx === items.length - 1) {
        console.log(`[Audit Progress] ${currentIdx + 1} / ${items.length} processed...`);
      }
    }
  }

  const workers = Array.from({ length: concurrency }, () => worker());
  await Promise.all(workers);
  return results;
}

(async () => {
  console.log('Starting automated audit of official websites (pool concurrency 15)...');
  const auditResults = await runAuditPool(brokerTargets, 15);
  
  const reportSummary = {
    totalBrokers: auditResults.length,
    timestamp: new Date().toISOString(),
    status200: auditResults.filter(r => r.audit?.status === 200).length,
    redirects: auditResults.filter(r => r.audit?.redirected || [301, 302, 307, 308].includes(r.audit?.status)).length,
    clientErrors4xx: auditResults.filter(r => typeof r.audit?.status === 'number' && r.audit?.status >= 400 && r.audit?.status < 500).length,
    serverErrors5xx: auditResults.filter(r => typeof r.audit?.status === 'number' && r.audit?.status >= 500).length,
    timeouts: auditResults.filter(r => r.audit?.status === 'TIMEOUT').length,
    errors: auditResults.filter(r => r.audit?.status === 'ERROR' || r.audit?.status === 'INVALID_URL').length
  };

  console.log('Audit completed! Summary:', JSON.stringify(reportSummary, null, 2));

  fs.writeFileSync('scripts/audit_results_cache.json', JSON.stringify(auditResults, null, 2));
  fs.writeFileSync('scripts/audit_summary.json', JSON.stringify(reportSummary, null, 2));
  console.log('Saved audit results to scripts/audit_results_cache.json and scripts/audit_summary.json');
})();
