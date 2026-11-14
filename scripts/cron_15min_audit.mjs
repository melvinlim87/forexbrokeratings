import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = process.env.AUDIT_BASE_URL || 'http://localhost:3002';
const ARTIFACT_DIR = 'C:\\Users\\melvi\\.gemini\\antigravity\\brain\\c739a92f-06c8-464c-9b57-b0bd90f55197';
const SCRATCH_DIR = path.join(ARTIFACT_DIR, 'scratch');

fs.mkdirSync(SCRATCH_DIR, { recursive: true });

const ROUTES = [
  { path: '/', shot: 'audit_home.png' },
  { path: '/rebates/', shot: 'audit_rebates.png' },
  { path: '/blog/', shot: 'audit_blog.png' },
  { path: '/blog/nvidia-governance-shockwaves-ai-stocks-nasdaq-cfd-traders-2026/', shot: 'audit_blog_nvidia.png' },
  { path: '/blog/why-gold-crashes-xauusd-dxy-real-yields-correlations-2026/', shot: 'audit_blog_gold.png' },
  { path: '/blog/fx-cashback-rebates-math-how-traders-cut-spread-costs-2026/', shot: null },
  { path: '/blog/how-new-traders-verify-forex-broker-licences-fca-asic-mas-2026/', shot: null },
  { path: '/blog/central-bank-rate-divergence-fed-ecb-boj-forex-guide-2026/', shot: null },
  { path: '/blog/prop-firm-hidden-drawdown-rules-payout-denials-decoded-2026/', shot: null },
  { path: '/blog/bitcoin-weekend-cme-gaps-crypto-cfd-spreads-2026/', shot: 'audit_blog_bitcoin.png' },
  { path: '/blog/forex-broker-withdrawal-speed-test-usdt-wise-bank-wire-2026/', shot: 'audit_blog_withdrawals.png' },
  { path: '/blog/us-cpi-nfp-spread-widening-test-ecn-forex-brokers-2026/', shot: 'audit_blog_nfp.png' },
  { path: '/blog/crude-oil-wti-brent-geopolitical-shocks-usdcad-correlations-2026/', shot: 'audit_blog_oil.png' },
  { path: '/blog/ib-commission-share-vs-spread-rebate-ecn-standard-forex-brokers-2026/', shot: 'audit_blog_ib_rebates.png' },
  { path: '/blog/silver-xagusd-gold-ratio-industrial-ai-solar-squeeze-cfd-guide-2026/', shot: 'audit_blog_silver.png' },
  { path: '/blog/mt4-vs-mt5-vs-ctrader-vs-tradingview-execution-audit-2026/', shot: 'audit_blog_platforms.png' },
  { path: '/blog/swap-free-islamic-forex-accounts-grace-periods-cashback-2026/', shot: 'audit_blog_swapfree.png' },
  { path: '/blog/boj-yen-intervention-usdjpy-gbpjpy-carry-trade-unwind-2026/', shot: 'audit_blog_boj.png' },
  { path: '/blog/forex-deposit-bonus-credit-vs-per-lot-cashback-rebates-2026/', shot: 'audit_blog_bonuses.png' },
  { path: '/blog/copy-trading-pamm-mam-fees-slippage-cashback-audit-2026/', shot: 'audit_blog_copytrading.png' },
  { path: '/blog/negative-balance-protection-stop-out-levels-weekend-gaps-2026/', shot: 'audit_blog_nbp.png' },
  { path: '/blog/category/market-intelligence/', shot: null },
  { path: '/brokers/', shot: 'audit_brokers.png' },
  { path: '/brokers/pepperstone/', shot: 'audit_broker_pepperstone.png' },
  { path: '/brokers/ig/', shot: 'audit_broker_ig.png' },
  { path: '/brokers/ic-markets/', shot: 'audit_broker_icmarkets.png' },
  { path: '/brokers/interactive-brokers/', shot: null },
  { path: '/brokers/saxo-bank/', shot: null },
  { path: '/brokers/fp-markets/', shot: null },
  { path: '/brokers/exness/', shot: null },
  { path: '/brokers/xm/', shot: null },
  { path: '/brokers/gtcfx/', shot: 'audit_broker_gtcfx.png' },
  { path: '/brokers/threetrader/', shot: 'audit_broker_threetrader.png' },
  { path: '/brokers/vantage/', shot: 'audit_broker_vantage.png' },
  { path: '/prop-firms/', shot: 'audit_prop_firms.png' },
  { path: '/prop-firms/ftmo/', shot: 'audit_prop_ftmo.png' },
  { path: '/prop-firms/fundednext/', shot: 'audit_prop_fundednext.png' },
  { path: '/prop-firms/the5ers/', shot: null },
  { path: '/prop-firms/fxify/', shot: null },
  { path: '/prop-firms/fundingpips/', shot: null },
  { path: '/prop-firms/breakout/', shot: 'audit_prop_breakout.png' },
  { path: '/promotions/', shot: 'audit_promotions.png' },
  { path: '/compare/', shot: null },
  { path: '/finder/', shot: null },
  { path: '/finder/?c=gb&x=some&p=MT5&d=250&a=ecn&m=any', shot: 'audit_finder_results.png' },
  { path: '/safety/', shot: 'audit_safety.png' },
  { path: '/check/', shot: 'audit_check.png' },
  { path: '/watch/', shot: 'audit_watch.png' },
  { path: '/news/', shot: 'audit_news.png' },
  { path: '/learn/', shot: 'audit_learn.png' },
  { path: '/best/', shot: 'audit_best.png' },
  { path: '/best/ecn-brokers/', shot: null },
  { path: '/best/low-spread-brokers/', shot: null },
  { path: '/best/beginner-brokers/', shot: null },
  { path: '/guides/how-to-choose/', shot: 'audit_guide_choose.png' },
  { path: '/rankings/', shot: 'audit_rankings.png' },
  { path: '/top-10/', shot: 'audit_top10.png' },
  { path: '/top-10-forex-brokers-2026/', shot: null },
  { path: '/singapore/', shot: 'audit_singapore.png' },
  { path: '/category/ecn/', shot: 'audit_category_ecn.png' },
  { path: '/country/united-kingdom/', shot: 'audit_country_uk.png' },
  { path: '/brokers/regulator/', shot: null },
  { path: '/brokers/regulator/fca/', shot: 'audit_regulator_fca.png' },
  { path: '/brokers/platform/mt5/', shot: 'audit_platform_mt5.png' },
  { path: '/brokers/platform/tradingview/', shot: null },
  { path: '/brokers/payment/paypal/', shot: null },
  { path: '/brokers/feature/islamic-accounts/', shot: null },
  { path: '/compare/ig-vs-pepperstone/', shot: 'audit_compare_pair.png' },
  { path: '/compare/exness-vs-pepperstone/', shot: null },
  { path: '/learn/how-to-check-a-brokers-licence/', shot: 'audit_learn_guide.png' },
  { path: '/changelog/', shot: 'audit_changelog.png' },
  { path: '/report/', shot: 'audit_report.png' },
  { path: '/ib-programmes/', shot: 'audit_ib_programmes.png' },
  { path: '/about/', shot: 'audit_about.png' },
  { path: '/contact/', shot: 'audit_contact.png' },
  { path: '/privacy/', shot: null },
  { path: '/terms/', shot: null },
  { path: '/methodology/', shot: 'audit_methodology.png' },
];

async function scrollAndSettle(page) {
  // Wait for React hydration to complete first so mutating img.loading never triggers a hydration warning
  await new Promise((r) => setTimeout(r, 450));
  await page.evaluate(async () => {
    for (const img of Array.from(document.querySelectorAll('img'))) {
      if (img.loading === 'lazy') img.loading = 'eager';
    }
    const total = Math.min(document.body.scrollHeight || 0, 12000);
    const step = 800;
    for (let y = step; y <= total; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 75));
    }
    window.scrollTo(0, 0);
    await Promise.all(
      Array.from(document.querySelectorAll('img')).map((img) =>
        img.complete && img.naturalWidth > 0
          ? Promise.resolve()
          : new Promise((resolve) => {
              const done = () => resolve();
              img.addEventListener('load', done, { once: true });
              img.addEventListener('error', done, { once: true });
              setTimeout(done, 2500);
            }),
      ),
    );
  });
  await new Promise((r) => setTimeout(r, 350));
}

async function runAudit() {
  const startedAt = new Date().toISOString();
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--window-size=1440,920'],
    defaultViewport: { width: 1440, height: 920, deviceScaleFactor: 1 },
  });

  const routeReports = [];
  const mobileReports = [];
  let e2eResult = { loginOk: false, rebateLinkOk: false, payoutOk: false, details: '' };

  try {
    for (const r of ROUTES) {
      const page = await browser.newPage();
      const consoleErrors = [];
      const pageErrors = [];
      const failedResourceUrls = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          const text = msg.text();
          if (!/favicon\.ico/i.test(text)) consoleErrors.push(text);
        }
      });
      page.on('pageerror', (err) => pageErrors.push(err.message));
      page.on('response', (res) => {
        if (res.status() >= 400 && !/favicon\.ico/i.test(res.url())) {
          failedResourceUrls.push(`${res.status()} ${res.url()}`);
        }
      });

      const url = `${BASE_URL}${r.path}`;
      let status = 0;
      try {
        const res = await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });
        status = res ? res.status() : 0;
      } catch (e) {
        pageErrors.push(`Navigation error: ${e.message}`);
      }

      await scrollAndSettle(page);

      const domAudit = await page.evaluate(() => {
        // 1. Check images
        const brokenImages = [];
        for (const img of Array.from(document.querySelectorAll('img'))) {
          const rect = img.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) continue;
          // If an image is lazy and still far below fold (past 12000px), skip if not started loading
          if (img.loading === 'lazy' && !img.complete && rect.top > 12000) continue;
          if (!img.complete || img.naturalWidth === 0) {
            brokenImages.push(img.currentSrc || img.getAttribute('src') || img.alt || 'unknown-img');
          }
        }

        // 2. Check minimum 13px font size on visible text nodes
        const smallTextNodes = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          const txt = (node.nodeValue || '').trim();
          if (!txt) continue;
          const el = node.parentElement;
          if (!el) continue;
          if (el.closest('.sr-only,[aria-hidden="true"],script,style,noscript')) continue;
          const style = window.getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width < 2 || rect.height < 2) continue;
          const px = parseFloat(style.fontSize);
          if (Number.isFinite(px) && px < 12.9) {
            smallTextNodes.push({
              tag: el.tagName.toLowerCase(),
              className: String(el.className || '').slice(0, 60),
              px: Math.round(px * 10) / 10,
              text: txt.slice(0, 45),
            });
            if (smallTextNodes.length >= 12) break;
          }
        }

        // 3. SEO & JSON-LD checks
        const title = document.title || '';
        const metaDesc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
        const h1Count = document.querySelectorAll('h1').length;
        const ldScripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
        let validJsonLdCount = 0;
        const invalidJsonLd = [];
        for (const s of ldScripts) {
          try {
            JSON.parse(s.textContent || '{}');
            validJsonLdCount++;
          } catch (err) {
            invalidJsonLd.push(err.message);
          }
        }

        return {
          title,
          titleLen: title.length,
          metaDescLen: metaDesc.length,
          canonical,
          h1Count,
          validJsonLdCount,
          invalidJsonLd,
          brokenImages,
          smallTextCount: smallTextNodes.length,
          smallTextSample: smallTextNodes.slice(0, 5),
        };
      });

      if (r.shot) {
        await page.screenshot({ path: path.join(ARTIFACT_DIR, r.shot), fullPage: false });
      }
      if (r.path === '/brokers/pepperstone/') {
        const calcEl = await page.$('#cashback');
        if (calcEl) {
          await calcEl.scrollIntoView();
          await new Promise((res) => setTimeout(res, 350));
          await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_broker_ib_calc_pepperstone.png'), fullPage: false });
        }
        const revEl = await page.$('#community-reviews');
        if (revEl) {
          await revEl.scrollIntoView();
          await new Promise((res) => setTimeout(res, 350));
          await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_broker_pepperstone_reviews.png'), fullPage: false });
        }
      }
      if (r.path === '/brokers/xm/') {
        const xmCalcEl = await page.$('#cashback');
        if (xmCalcEl) {
          await xmCalcEl.scrollIntoView();
          await new Promise((res) => setTimeout(res, 350));
          await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_broker_ib_calc_xm.png'), fullPage: false });
        }
      }
      if (r.path === '/prop-firms/ftmo/') {
        const propCalcEl = await page.$('#cashback');
        if (propCalcEl) {
          await propCalcEl.scrollIntoView();
          await new Promise((res) => setTimeout(res, 350));
          await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_prop_calc_ftmo.png'), fullPage: false });
        }
      }

      routeReports.push({
        path: r.path,
        status,
        consoleErrors,
        failedResourceUrls,
        pageErrors,
        ...domAudit,
      });

      await page.close();
    }

    // Mobile Responsive Visual & Overflow Check (390x844 iPhone 14 Pro viewport)
    for (const m of [
      { path: '/', shot: 'audit_mobile_home.png' },
      { path: '/rebates/', shot: 'audit_mobile_rebates.png' },
      { path: '/brokers/pepperstone/', shot: 'audit_mobile_broker_calc.png' },
      { path: '/blog/', shot: 'audit_mobile_blog.png' },
    ]) {
      const mPage = await browser.newPage();
      await mPage.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await mPage.goto(`${BASE_URL}${m.path}`, { waitUntil: 'networkidle2', timeout: 45000 });
      await new Promise((r) => setTimeout(r, 400));
      const overflowAudit = await mPage.evaluate(() => {
        const docW = document.documentElement.clientWidth;
        const scrollW = document.documentElement.scrollWidth;
        return { docW, scrollW, hasHorizontalOverflow: scrollW > docW + 4 };
      });
      await mPage.screenshot({ path: path.join(ARTIFACT_DIR, m.shot), fullPage: false });
      mobileReports.push({ path: m.path, ...overflowAudit });
      await mPage.close();
    }

    // End-to-End Functional Test: Member Sign-In + FX Cashback Account Link + Payout Config + Withdrawal
    const e2ePage = await browser.newPage();
    await e2ePage.goto(`${BASE_URL}/rebates/?broker=pepperstone&lots=50`, { waitUntil: 'networkidle2', timeout: 45000 });
    await new Promise((r) => setTimeout(r, 500));

    const clickedSignIn = await e2ePage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const target = btns.find((b) => /Sign In.*Wallet|Sign In.*Cashback/i.test(b.textContent || ''));
      if (target) {
        target.click();
        return true;
      }
      return false;
    });

    if (clickedSignIn) {
      await new Promise((r) => setTimeout(r, 400));
      await e2ePage.type('#auth-email', 'trader.audit@forexbrokeratings.com');
      const nameInput = await e2ePage.$('#auth-name');
      if (nameInput) await nameInput.type('Alex Mercer');
      await e2ePage.evaluate(() => {
        const dialog = document.querySelector('[role="dialog"]');
        const submit = dialog?.querySelector('button[type="submit"]');
        if (submit) submit.click();
      });
      await new Promise((r) => setTimeout(r, 500));
    }

    const loginVerified = await e2ePage.evaluate(() => {
      return /Cashback Member Active|Alex Mercer|trader\.audit/i.test(document.body.innerText);
    });

    await e2ePage.type('#trading-acct-id', '88412095');
    await e2ePage.evaluate(() => {
      const form = document.querySelector('#link-account form');
      const btn = form?.querySelector('button[type="submit"]');
      if (btn) btn.click();
    });
    await new Promise((r) => setTimeout(r, 500));

    const rebateLinked = await e2ePage.evaluate(() => {
      return /#88412095/.test(document.body.innerText) && /Active Tracking/i.test(document.body.innerText);
    });

    await e2ePage.type('#payout-dest', 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE');
    await e2ePage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const saveBtn = btns.find((b) => /Save Payout Destination/i.test(b.textContent || ''));
      if (saveBtn) saveBtn.click();
    });
    await new Promise((r) => setTimeout(r, 300));
    await e2ePage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const wdBtn = btns.find((b) => /Withdraw Accrued/i.test(b.textContent || ''));
      if (wdBtn) wdBtn.click();
    });
    await new Promise((r) => setTimeout(r, 400));

    const payoutScheduled = await e2ePage.evaluate(() => {
      return /Withdrawal of \$/i.test(document.body.innerText) || /Recent Payout Requests/i.test(document.body.innerText);
    });

    await e2ePage.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_rebates_linked_e2e.png'), fullPage: false });

    // Also E2E test the Broker-Specific IB Cashback Calculator directly on /brokers/pepperstone/
    await e2ePage.goto(`${BASE_URL}/brokers/pepperstone/`, { waitUntil: 'networkidle2', timeout: 45000 });
    await new Promise((r) => setTimeout(r, 500));
    const calcBefore = await e2ePage.evaluate(() => {
      const sec = document.querySelector('#cashback');
      if (!sec) return { found: false, text: '' };
      sec.scrollIntoView();
      return { found: true, text: sec.innerText };
    });

    await e2ePage.evaluate(() => {
      const sec = document.querySelector('#cashback');
      if (!sec) return;
      const btns = Array.from(sec.querySelectorAll('button'));
      const goldBtn = btns.find((b) => /Gold.*XAU/i.test(b.textContent || ''));
      if (goldBtn) goldBtn.click();
      const preset100 = btns.find((b) => /^\s*100\s*lots\s*$/i.test(b.textContent || ''));
      if (preset100) preset100.click();
    });
    await new Promise((r) => setTimeout(r, 350));

    const inlineInput = await e2ePage.$(`#ib-acct-pepperstone`);
    if (inlineInput) {
      await inlineInput.type('99204511');
      await e2ePage.evaluate(() => {
        const form = document.querySelector('#cashback form');
        const submit = form?.querySelector('button[type="submit"]');
        if (submit) submit.click();
      });
      await new Promise((r) => setTimeout(r, 450));
    }

    const brokerCalcE2e = await e2ePage.evaluate(() => {
      const sec = document.querySelector('#cashback');
      const txt = sec ? sec.innerText : '';
      return {
        hasIbHeader: /Pepperstone Specific IB Rebate Calculator/i.test(txt),
        hasIbCode: /FBR-PEPPERSTONE-2026/i.test(txt),
        vipTierUpdated: /100\s*lots\/mo/i.test(txt) && /85% of IB Commission Pool/i.test(txt),
        inlineLinked: /#99204511/.test(txt) || /2 Pepperstone accounts active/i.test(txt),
      };
    });

    await e2ePage.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_broker_ib_calc_e2e.png'), fullPage: false });

    // 5. E2E test Prop Firm Challenge Cashback Calculator on /prop-firms/ftmo/#cashback
    await e2ePage.goto(`${BASE_URL}/prop-firms/ftmo/`, { waitUntil: 'networkidle2', timeout: 45000 });
    await e2ePage.evaluate(() => {
      const sec = document.querySelector('#cashback');
      if (sec) sec.scrollIntoView({ behavior: 'instant', block: 'start' });
      const btns = Array.from((sec || document).querySelectorAll('button'));
      const btn5x = btns.find((b) => /5x\s*\/\s*yr/i.test(b.textContent || ''));
      if (btn5x) btn5x.click();
    });
    await new Promise((r) => setTimeout(r, 350));
    const propInput = await e2ePage.$('#cashback form input[type="text"], #cashback form input:not([type])');
    if (propInput) {
      await propInput.type('FTMO-90210');
      await e2ePage.evaluate(() => {
        const submit = document.querySelector('#cashback form button[type="submit"]');
        if (submit) submit.click();
      });
      await new Promise((r) => setTimeout(r, 400));
    }
    const propCalcE2e = await e2ePage.evaluate(() => {
      const txt = document.querySelector('#cashback')?.innerText || '';
      return {
        hasPropCalc: /Net Effective Challenge Fee/i.test(txt),
        scaled5x: /5\s*challenges\s*\/\s*yr/i.test(txt),
        trackedEval: /evaluation.*tracked in your Rebate Wallet|FTMO-90210/i.test(txt),
      };
    });
    await e2ePage.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_prop_calc_e2e.png'), fullPage: false });

    // 6. E2E test Fake Website Checker (/check/) + direct Calculate IB Cashback CTA
    await e2ePage.goto(`${BASE_URL}/check/`, { waitUntil: 'networkidle2', timeout: 45000 });
    await e2ePage.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const pep = btns.find((b) => (b.textContent || '').trim() === 'pepperstone.com');
      if (pep) pep.click();
    });
    await new Promise((r) => setTimeout(r, 700));
    const siteCheckE2e = await e2ePage.evaluate(() => {
      const txt = document.body.innerText || '';
      return {
        confirmedOfficial: /Confirmed official site/i.test(txt),
        hasIbCashbackCta: /Calculate Pepperstone IB Cashback/i.test(txt),
      };
    });
    await e2ePage.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_check_e2e.png'), fullPage: false });

    await e2ePage.close();

    e2eResult = {
      loginOk: loginVerified,
      rebateLinkOk: rebateLinked,
      payoutOk: payoutScheduled,
      brokerIbCalcOk: Boolean(
        calcBefore.found &&
          brokerCalcE2e.hasIbHeader &&
          brokerCalcE2e.hasIbCode &&
          brokerCalcE2e.vipTierUpdated &&
          brokerCalcE2e.inlineLinked,
      ),
      propCalcOk: Boolean(propCalcE2e.hasPropCalc && propCalcE2e.scaled5x && propCalcE2e.trackedEval),
      siteCheckOk: Boolean(siteCheckE2e.confirmedOfficial && siteCheckE2e.hasIbCashbackCta),
      brokerCalcE2e,
      propCalcE2e,
      siteCheckE2e,
      details: `clickedSignIn=${clickedSignIn}, login=${loginVerified}, linked=${rebateLinked}, payout=${payoutScheduled}, brokerCalc=${JSON.stringify(brokerCalcE2e)}, propCalc=${JSON.stringify(propCalcE2e)}, siteCheck=${JSON.stringify(siteCheckE2e)}`,
    };
  } finally {
    await browser.close();
  }

  const summary = {
    startedAt,
    finishedAt: new Date().toISOString(),
    routesChecked: routeReports.length,
    non200Routes: routeReports.filter((r) => r.status !== 200).map((r) => ({ path: r.path, status: r.status })),
    totalConsoleErrors: routeReports.reduce((s, r) => s + r.consoleErrors.length, 0),
    totalPageErrors: routeReports.reduce((s, r) => s + r.pageErrors.length, 0),
    totalBrokenImages: routeReports.reduce((s, r) => s + r.brokenImages.length, 0),
    totalSmallTextNodes: routeReports.reduce((s, r) => s + r.smallTextCount, 0),
    mobileOverflowRoutes: mobileReports.filter((m) => m.hasHorizontalOverflow),
    e2eResult,
    mobileReports,
    routeReports,
  };

  const outPath = path.join(SCRATCH_DIR, 'latest_cron_audit.json');
  fs.writeFileSync(outPath, JSON.stringify(summary, null, 2), 'utf8');
  console.log(JSON.stringify({
    routesChecked: summary.routesChecked,
    non200Routes: summary.non200Routes,
    totalConsoleErrors: summary.totalConsoleErrors,
    totalPageErrors: summary.totalPageErrors,
    totalBrokenImages: summary.totalBrokenImages,
    totalSmallTextNodes: summary.totalSmallTextNodes,
    mobileOverflowRoutes: summary.mobileOverflowRoutes,
    e2eResult: summary.e2eResult,
  }, null, 2));
}

runAudit().catch((err) => {
  console.error(err);
  process.exit(1);
});
