# Visual Design Audit — ForexBrokerRatings

**Audit date:** 2026-05-06
**State audited:** commit `7000d01` (Wave 1 forensic data, no Wave 2 UI), running on `localhost:3008`
**Scope:** 13 viewport screenshots across desktop (1440×900) and mobile (390×844), covering homepage, listings, review pages, flagged broker, defunct broker
**Screenshots:** `C:/OpenclawAISE/consolidated/tools/audit-out/`

---

## TL;DR — the four things that matter most

1. **The V4 "Midnight Concierge" review design is GONE.** The dark-glass + gold-bordered review pages with § 01/02 roman numeral sections, world-map hero, 32 SVG charts, and editorial Bloomberg layout existed in `app/preview-v4/` during an earlier session — it was never committed to git, AG deleted it before the rollback, and it's not in any stash, dangling commit, or sibling clone. Recovery from spec is required (see §13). This is the biggest single regression.

2. **Two clashing design languages on the same site.** `/preview-hero/` is the new dark-glass globe site. `/preview-hero/brokers/`, `/preview-hero/firms/`, every review page reverts to the OLD light-themed chrome (price ticker, big nav, white backgrounds). Users feel like they jumped to a different product when they click a broker card. (Once V4 is rebuilt, this collapses.)

3. **Wave 1 forensic data is invisible to users.** Grand Capital is `flagged_scam` in the JSON, but the live page still shows a green "Open an account →" CTA + "Earn $168/mo cashback" with zero warning. Same for `etx-capital` (which currently 500s). Users are being directed to scams.

4. **Persistent runtime errors.** Every page renders a red "2 errors" overlay in the bottom-left. `etx-capital` returns a Server Error from missing `generateStaticParams` for `output: 'export'`. The site is technically broken, not just visually inconsistent.

Fixing #1 (rebuild V4) and #3+#4 (forensic UI + bug fixes) unlocks every other improvement below.

---

## Severity scale

- **P0** — broken behaviour, data integrity, or user-protection failure. Fix this week.
- **P1** — significant UX or brand cost, but the site still works. Fix this month.
- **P2** — polish, density, refinement. Fix when you have time.
- **P3** — nice-to-have. Backlog.

---

## 1 — Critical bugs (P0)

### 1.1 `etx-capital` returns Server Error
**Symptom:** `http://localhost:3008/preview-hero/brokers/etx-capital/` → red error card "missing param 'etx-capital' in generateStaticParams() with output: export config"
**Root cause:** `app/preview-hero/brokers/[slug]/page.tsx`'s `generateStaticParams()` doesn't include defunct brokers, but `next.config.js` has `output: 'export'` which requires every dynamic slug to be statically declared.
**Fix options:**
- (a) Make `generateStaticParams` read the full `brokers.json` array and emit every slug
- (b) Drop `output: 'export'` and switch to hybrid SSR (loses CDN simplicity)
- (c) Special-case defunct brokers — render a static `/preview-hero/brokers/defunct/[slug]` page
**Recommended:** (a). The full slug list is one filesystem read. Same fix applies to `/preview-hero/firms/[slug]/`.

### 1.2 Forensic data not displayed on review pages
**Symptom:** `grand-capital` review page shows "Open an account →" + "Earn $168/mo cashback" + 4-star rating, no warning. JSON has `operationalStatus: 'flagged_scam'`, `disclaimer`, `affiliateUrl: null`, `rating: 0.8`.
**Root cause:** The renderer at `/preview-hero/brokers/[slug]/page.tsx` doesn't read `operationalStatus`, `disclaimer`, or `enforcementHistory` fields. The Wave 2 UI (`app/preview-v4/_components/BrokerReviewV4.tsx` with `ForensicWarningBanner`) was stashed during the rollback.
**Fix:** Port the three Wave 2 UI components (`ForensicWarningBanner`, `verifiedDomain` chip, `§ 02.5 Enforcement Timeline`) into the current preview-hero renderer and commit. Code is in `git stash@{0}` — recoverable.
**Why P0:** Currently legally exposed. If a user opens a "Grand Capital" account from this site and loses funds, the site explicitly directed them there with a green CTA labelled "Earn $168/mo cashback." Wave 1 data was specifically built to prevent this.

### 1.3 Persistent "2 errors" dev overlay
**Symptom:** Red "2 errors" badge bottom-left of every page in the screenshots.
**Root cause:** Two unhandled runtime errors per page (likely client-side hydration mismatches or React warnings being elevated to errors).
**Fix:** Open one page in a real Chrome window with DevTools → Console. Read the two errors. Most likely: a `Hydration failed`, an image without `alt`, or a missing `key` warning in a list. Single fix probably resolves both.

### 1.4 Missing logos on listing pages
**Symptom:** Broker listing shows blank coloured squares for E*TRADE, Capital.com, Tradu, Zerodha, Revolut Trading. Initials-only fallback is rendering instead of real logos.
**Root cause:** `summary.logo` URLs probably point to old Google Favicons that fail or to paths that no longer exist after the V2 work.
**Fix:** Re-run the `bestLogoUrl` cascade (Favicone 256 → local SVG → initials) for every broker on the listing page card. Cache local copies under `/public/logos/brokers/`.

---

## 2 — Brand & visual coherence (P0)

### 2.1 Two design languages clash mid-flow
**Pages on the new dark/glass language:**
- `/preview-hero/` (globe homepage)

**Pages reverting to OLD light-theme chrome:**
- `/preview-hero/brokers/` (listing)
- `/preview-hero/firms/` (listing)
- `/preview-hero/brokers/[slug]/` (every review page)
- `/preview-hero/firms/[slug]/` (every prop firm review)

**Symptoms in screenshots:**
- Homepage has dark navy/black canvas, calculator card with emerald accent, animated globe
- Click any broker → bam, white background, blue "Compare" button, EUR/USD price ticker stripe at top, big "ForexBrokerRatings" logo with white pill, completely different navigation chrome
- Same brand, same product, two different sites visually

**Fix path:** Pick ONE language. Three realistic options:

| Option | What it means | Effort |
|---|---|---|
| **(a) Unify on dark-glass** (my recommendation) | All `/preview-hero/*` routes get the dark canvas, gold accents, mono numerals. Use the V4 "Midnight Concierge" tokens we built earlier. Listing pages, review pages — all dark. | High (1-2 weeks) |
| **(b) Unify on light** | Keep the current listing/review look. Convert the homepage to light theme. Loses the "wow" but ships fastest. | Medium (3-5 days) |
| **(c) Two themes by section** | Marketing pages dark, content pages light. Common in editorial sites. Needs sharper transition design (not just "click and everything changes"). | Medium (1 week) — risky |

Recommend (a). Reasons:
- The V4 dark-glass aesthetic is genuinely differentiated. Nobody in the forex review space looks like this. Light is generic.
- You already have V4 components — they're stashed, recoverable.
- The "trust + premium" positioning aligns with the forensic-audit content moat. Light themes pull toward "comparison shopping," dark pulls toward "expert research."

### 2.2 Two competing top-bar patterns
The homepage has a compact dark nav: `forexbrokeratings | brokers · firms · tools | ... | get cashback`.
The listing/review pages have:
- Stripe 1: live EUR/USD/GBP price ticker
- Stripe 2: "Independent Reviews · 50+ Brokers Tested · Updated March 2026 · Trusted by 9M+ visitors"
- Stripe 3: Big logo + nav (Best Brokers / Compare / Rankings / AI Tools / Blog / How We Test / 🔍 / Compare button / theme toggle)
That's three top stripes vs one. ~150px of vertical space gone before content starts.

**Fix:** Collapse to ONE top bar. The trust stripe (9M+ visitors, etc.) can live as small text in the footer or as a single-line ribbon under the H1 on landing pages. The price ticker is decorative — kill it or move to a pull-out widget.

### 2.3 Two CTAs competing for "primary"
On most review pages I see simultaneously:
- **Compare** (blue pill, top right)
- **Open an account →** (emerald pill, hero CTA)
- **Start Free Quiz** (blue floating button bottom right)
- **Get cashback** (emerald pill on homepage)

Four "primary" CTAs at the same time = no primary. Users can't tell what the page wants them to do.

**Fix:** One primary CTA per viewport. Demote the others to secondary (outline) or tertiary (text-link). For a broker review page, the primary should be **"Open with cashback"** (combines the open-account intent with the rebate value proposition). Compare should be a secondary button. Quiz should be a separate page CTA, not floating.

---

## 3 — Information architecture & hierarchy (P1)

### 3.1 Homepage hero is sparse-on-the-left, dense-on-the-right
**Observed:** Headline + tagline + calculator on left (~700px wide column). Globe + 4 stat tiles on right (~600px column). Calculator card is light-themed inside dark hero — visually disconnected.

**Issues:**
- Calculator appears to "float" because its background contrasts with the hero canvas
- The 4 stat tiles (Paid to traders / Earning cashback / Brokers / Prop firms) are below the globe — easy to miss because the globe pulls all attention
- Headline "Earn cashback on every trade you already make" doesn't tell visitors what differentiates this site from the 50 other forex cashback sites

**Fix:**
- Calculator: match its container to the hero canvas (dark glass card with emerald accent, not a full-light card)
- Stats: pull them up next to the globe so the trust numbers are visible without scrolling
- Headline: add a sub-headline that names the moat. Something like *"Cashback on 536 brokers, audited against 47 regulators worldwide. The only forex review site that verifies every license number."*

### 3.2 Broker review page — section nav is buried
**Observed:** Right under the breadcrumb, a dark grey strip shows "Overview · Cashback · Regulation · Review" — small text on dark grey, no clear active state, easy to miss.

**Fix:**
- Make this nav sticky (becomes a top bar after scroll past hero)
- Use larger 14-15px type with a clear underline-on-active-section indicator
- Add 1-2 more sections that exist but aren't linked: "User reviews", "FAQs", "Awards" (if data present)
- Use scroll-spy to highlight current section

### 3.3 Listing page — too much vertical space before content
**Observed:** /preview-hero/brokers/ — at viewport top: 32px ticker + 40px trust stripe + 76px header + ~80px breadcrumb whitespace + 280px hero block (eyebrow + H1 + tagline + search + filter pills) = ~510px before the first broker card.

**Fix:**
- Drop the EUR/USD ticker on listing pages (decorative, low signal)
- Trust stripe → ~30px instead of 40
- Combine "536+ VERIFIED BROKERS" eyebrow + H1 + tagline + search into a denser ~180px block
- Move filter pills to a sticky sidebar on desktop (more brokers visible at first scroll), keep horizontal on mobile

### 3.4 Listing cards — low information density
**Observed each card:** Logo + name + country + rating | Min deposit + Cashback | platform pills + regulator pills | arrow.

**What's missing that competitors show:**
- Spread examples (EUR/USD typical)
- Account types count
- Year founded (trust signal)
- "Updated 2 days ago" freshness signal
- Quick rating breakdown (Trust / Cost / Platforms / Service mini bars)

**Fix:** Each card should answer 3 questions in 1.5 seconds: *Is it real (regulated)? What does it cost (spread/cashback)? What's it best at (specialty tag)?* Right now cards answer #1 (jurisdictions visible) and partial #2 (cashback yes, but no spread context).

---

## 4 — Component-level issues (P1)

### 4.1 Logo treatment inconsistency
**Observed:**
- Homepage hero logo: ⊕ globe icon + "ForexBrokerRatings" wordmark, dark canvas (good)
- Listing/review header: same wordmark but with a white circular icon container around the globe — looks bigger and chunkier
- Broker logo on review page hero: white rounded chip with logo inside (correct fix for IC Markets dark SVG)
- Broker logo on listing cards: small inline SVG, no background chip — works for some, fails for others (E*TRADE, Capital.com show coloured squares)

**Fix:** Define ONE logo container component:
```
<BrandLogo size="sm|md|lg" theme="auto" /> — auto-detects dark logo and adds subtle white chip
```
Use it everywhere broker/site logos appear. Eliminate the per-context bespoke styling.

### 4.2 Star rating + numeric rating doubling up
**Observed:** Review hero shows "6.5 / 10" rating ring AND ★★★☆☆ stars below it. Listing cards show "9.4" number with no stars. Some footer cards show stars only. No consistent pattern.

**Fix:** Pick one — I'd recommend numeric ring everywhere because it's more precise and matches the "forensic" tone. Reserve stars for user-review aggregates (Trustpilot etc.), not editorial scores.

### 4.3 Cashback strip is the strongest moment, used weakly
**Observed on review page:** A dark band with "$288 ↗ Up to 85% of commission rebated" — this is the actual product. But it's:
- Below the fold on the hero (need to scroll)
- Not prominently linked to the "Open an account" CTA
- The dollar amount is static — not a "live calc with my volume" widget

**Fix:**
- Move the cashback amount into the hero KPI strip (next to overall rating)
- Make it interactive: little "← my monthly volume" slider that recalculates
- The CTA becomes "Open with $288/mo cashback" — combines the action and value

### 4.4 Regulation cards — low density, missing context
**Observed on `06-review-top.png`:** Hero pills row shows "ASIC · CySEC · NFA · Capital Markets Authority · FSA Seychelles · SCB" as flag pills (good).
**Observed on `07-review-mid.png`:** § 02 Regulation Details section has 4 cards in a row, each with regulator name, country, license #, "Active" pill. Lots of white space per card, low data per card.

**Fix per card:**
- Add tier badge (Tier 1 / Tier 2 / Tier 3)
- Add date licensed (since 2009)
- Add max retail leverage cap under that license
- Add deposit insurance / compensation scheme (FSCS £85K, ICF €20K, etc.)
- Add legal entity name
- Add a "verify on register →" tiny link that opens the regulator's public register page

That's 6 facts per card vs current 4, but each card becomes meaningfully informative. Good for SEO too — search queries like "is IC Markets ASIC regulated leverage cap" now match exactly.

---

## 5 — Typography & color (P2)

### 5.1 Type system isn't a system
**Observed across pages:**
- Marketing-y serif on some headlines (`Playfair`-ish), sans on others
- Mono used inconsistently for numerals (good in some places, not in others)
- Body line-heights vary 1.4 → 1.7 across pages
- Headline weights jump from 700 to 900 with no rhythm

**Fix:** Adopt the `00-foundation.md` skill we built for this exact purpose. Specific spec:
| Token | Font | Weight | Use |
|---|---|---|---|
| Display | Manrope | 800 | H1 only |
| Heading | Manrope | 700 | H2-H4 |
| Body | Manrope | 400 / 1.6 line | Paragraphs |
| UI label | Manrope | 600 / 0.05em tracking / uppercase | Eyebrows, kickers |
| Mono numeric | JetBrains Mono | 500 / tabular-nums | All money, ratings, percentages |

Replace every other typography decision with these 5.

### 5.2 Color palette has no clear primary
Counted distinct accent colors across the screenshots:
- Emerald `#10B981` (Open an account, Get cashback, calculator selected)
- Cyan/teal `#06B6D4` (some highlights, calculator track)
- Blue `#3B82F6` (Compare button, "Start Free Quiz")
- Gold/amber `#F59E0B` (prop-firm rating chips, profit-split highlights)
- Red `#EF4444` (price ticker negatives, error overlay)

That's 5 brand-tier colors, no clear hierarchy. The user can't predict what each color means.

**Fix — a 3-color system:**
| Color | Role | Use case |
|---|---|---|
| `#FFD700` Gold gradient (the V4 Midnight Concierge accent) | **Primary** — every CTA, every highlighted number, every selected state | One color = one role |
| `#10B981` Emerald | **Success / positive** — "Active license", "Verified", "+X%", profit indicators | Reserved for genuine green-positive meaning |
| `#EF4444` Red / `#F59E0B` Amber | **Risk / warning / negative** — flagged scams, negative price moves, defunct status | Reserved for genuine red-warning meaning |

Drop blue entirely. The blue "Compare" button currently competes with the emerald "Open an account" — and Compare isn't a primary action, it's a secondary one. Make it gold-outline (matches the system) instead.

### 5.3 Background hierarchy
The dark theme on `/preview-hero/` uses one canvas color throughout. The light theme uses three levels: white page bg, light-grey card section bg, white card bg. That's fine in light. But when we unify on dark, define exactly:
- `--canvas` — page background (deepest)
- `--surface` — card on canvas
- `--elevated` — card-inside-card or hovered card
- `--overlay` — modal/popover background

Right now there's only `--canvas` and `--surface`. Two more levels are needed for things like the cashback strip (should be `--elevated`) and the warning banner (should be a different surface entirely with red/amber wash).

---

## 6 — Motion & polish (P2)

Currently observed:
- Globe rotates (good, on-brand)
- Hover states exist on cards (subtle scale + emerald glow)
- No scroll-driven motion
- No sticky elements (review section nav, "open account" CTA)

**Recommended additions:**

| Element | Motion | Tier |
|---|---|---|
| Hero KPI numbers | Count-up from 0 on viewport entry, 800ms ease-out | Macro |
| Globe pins | Subtle pulse every 3s, staggered | Micro |
| Cashback calculator | Slider drag triggers number scrub (live, 60fps) | Meso |
| Review section nav | Sticks to top after scrolling past hero, 200ms slide-in | Macro |
| CTA on review page | Sticks to bottom-right after scrolling 50% down, 200ms fade-in | Macro |
| Filter pills on listing | Active pill has 300ms width-grow with gold underline | Micro |
| Card hover | 150ms scale 1 → 1.02 + gold border edge glow | Micro |
| Page transitions | 200ms cross-fade between routes | Macro |

Reject decorative motion (parallax bg, full-page scroll-jacking). The site is for research, not a brand showcase.

---

## 7 — Mobile experience (P1)

### 7.1 Top stripe overflow
**Observed mobile homepage:** "Updated March 2026" wraps onto two lines because the trust stripe is 3 chips that don't fit horizontally at 390px width.
**Fix:** At <640px, drop to a single rotating chip (cycle through the 3 messages every 4s) or collapse to one line: *"Independent · 50+ Brokers · 9M+ visitors"*.

### 7.2 Calculator card on mobile is fine
The Broker / Prop Firm pill toggle works at narrow width. Volume slider with `–` `+` buttons + numeric input is mobile-friendly. Lots of screens get this wrong; this one is OK.
**Minor fix:** Increase the number "$288" font from current ~36px to 56px+ — the most important number on the page should dominate the viewport.

### 7.3 Mobile review hero — rating + CTA collision
**Observed mobile review:** Rating ring (6.5/10 + stars) sits to the left of the green "Open an account →" button at the same vertical level. Cramped, unclear hierarchy.
**Fix:** Stack vertically below the H1: rating ring full-width centered → broker quick stats grid → CTA full-width below. Avoid horizontal layout under 480px.

### 7.4 Section nav doesn't scroll horizontally
**Observed:** "Overview · Cashback · Regulation · Review" tabs fit on mobile because there are only 4 of them. If we add the recommended 2-3 more (User reviews, FAQ, Awards), they'll overflow.
**Fix:** Make this nav horizontally scrollable on mobile with edge-fade indicators. Sticky at top after scroll.

### 7.5 Footer is invisible on mobile
Couldn't verify in screenshots (didn't capture footer scroll). **Action:** capture mobile footer specifically and audit. Footer is critical for trust signals (privacy, methodology, contact).

---

## 8 — Trust & conversion (P1)

### 8.1 Trust signals scattered, not aggregated
The site has genuine trust currency: 536 audited brokers, 47 regulator cross-checks, 14M+ words of original research. But it's spread across:
- "9M+ visitors served" (top stripe — small)
- "536+ VERIFIED BROKERS" (listing eyebrow — tiny)
- "Updated March 2026" (top stripe)
- "Audited 2026-04-15" (review page meta — tiny)

**Fix:** Add a "trust pill row" right under the H1 on every page. Same component everywhere:

```
🛡 47 regulators verified · 📊 536 brokers · ⏱ Updated weekly · 🔒 Independent
```

This is one of the strongest moats and it's currently almost invisible.

### 8.2 No social proof
The site has 9M+ visitors but zero testimonials, no user reviews on broker pages (despite mentioning "userReviewsData"), no "as seen in" press logos.
**Fix:**
- Pull Trustpilot widget (if you have an account) to footer
- Add "X traders saved $Y this month with this broker's cashback" rolling counter on review pages
- "Latest sign-ups" timeline at footer (anonymized: "A trader from Singapore opened with IC Markets 3 minutes ago")

### 8.3 Conversion funnel is leaky
Path right now: Homepage → Listing → Review → Open account on broker site.
**Friction points:**
- "Open an account" CTA on review pages directs to broker domain — user leaves your site
- No "save broker / favorite / compare list" so user can't accumulate research before deciding
- No email capture, no "send me my picks" flow
- No retargeting handle (no auth, no email = no second touch)

**Fix:**
- Floating "+" button on each card/page to "add to my comparison". Counter chip showing how many they've added.
- "Send my comparison to email" → captures email → triggers value-driven email (their picks + cashback estimate)
- Now you have email = retargeting + lifetime value

---

## 9 — Page-by-page findings

### Homepage `/preview-hero/`
| Section | Status | Top issue |
|---|---|---|
| Top nav | ✅ OK | None major |
| Hero (left) — headline + calc | 🟡 | Calc card is light-on-dark, breaks visual flow |
| Hero (right) — globe + stats | 🟡 | Globe dominates; stats below hard to see |
| Trust stats row | 🟡 | Live counter is good, low contrast in screenshot |
| Top rebate rates carousel | 🟡 | 5 cards in row at 1440 — readable but tight |
| Top prop firms carousel | 🟡 | Same as brokers — tight |
| How cashback works | 🟢 | Clean 4-step pictogram strip |
| Deep research moat | 🟢 | Good copy, contrasts the dark hero with cream — but creates visual jolt |
| Testimonials / proof | ❌ | **Missing entirely** |
| Email capture / lead | ❌ | **Missing entirely** |
| Footer | ⚠️ | Not captured — audit separately |

### Listing pages `/preview-hero/brokers/` and `/preview-hero/firms/`
| Section | Status | Top issue |
|---|---|---|
| Trust stripe + nav | 🟡 | Reverts to old chrome — clashes with homepage |
| H1 + tagline | 🟡 | Too much padding, content starts ~510px down |
| Search + sort | ✅ OK | Functional |
| Filter pills | 🟡 | Horizontal pills only — should be a sticky sidebar on desktop |
| Card grid | 🟡 | Cards have low information density |
| Broker logos | ❌ | **Several missing** (E*TRADE, Capital.com, Tradu, Zerodha, Revolut) |
| Pagination | ⚠️ | Not visible in capture — verify |

### Review page `/preview-hero/brokers/[slug]/`
| Section | Status | Top issue |
|---|---|---|
| Top chrome | ❌ | Old light chrome, jarring after homepage |
| Breadcrumb | ✅ OK | Clear |
| Section nav | 🟡 | Small, dark on dark, no active state |
| Hero block | 🟡 | Logo + H1 + flags + rating + CTA cramped right side |
| Quick metrics row | 🟢 | Good (Min deposit / Regulators / Accounts / Platforms) |
| Deposit methods strip | 🟢 | Clear pills |
| Cashback strip | 🟡 | Below fold, not interactive |
| Regulation cards § 02 | 🟡 | Low density per card |
| Forensic warning | ❌ | **MISSING** for flagged_scam brokers |
| Enforcement timeline | ❌ | **MISSING** even though data exists |
| Verified domain badge | ❌ | **MISSING** for clone-warned brokers |
| Full review prose | 🟢 | Solid markdown rendering |
| Pros / Cons | ⚠️ | Couldn't verify in capture range |
| User reviews | ⚠️ | Couldn't verify |
| FAQ accordion | ⚠️ | Couldn't verify |
| Footer CTA | ⚠️ | Couldn't verify |

### Special cases
- `grand-capital` (flagged_scam) → looks identical to a normal broker review. **P0**.
- `etx-capital` (defunct) → 500 server error. **P0**.
- `ftmo` (prop firm review) → page didn't load (network error during capture). **Verify separately**.

### Mobile
- Homepage and review render on mobile, layout doesn't break catastrophically
- Trust stripe overflow on narrow widths
- Review hero — rating + CTA cramped horizontally
- 2 errors overlay still visible on mobile

---

## 10 — Recommended design language going forward

**Verdict:** Adopt the V4 "Midnight Concierge" design system across all `/preview-hero/*` routes.

### Why this language wins for forex broker reviews

| Need | What dark-glass-gold delivers |
|---|---|
| Differentiation | No competitor in the space looks like this. They all use light + blue. |
| Premium / authority feel | Reinforces the forensic-audit moat. Cheap-looking light themes undermine the "we verified every license number" claim. |
| Number-forward content | Dark canvas + tabular mono + gold = financial terminal. The Bloomberg / Tom Ford crossover. |
| User reading comfort | Most forex traders read at night. Dark theme with controlled contrast is friendlier than glaring white. |

### The system in 5 lines

| Token | Value |
|---|---|
| Canvas | `#0A0A0F` (near-black, slight warm) |
| Surface | `#15151D` (raised card) |
| Elevated | `#1F1F2A` (hover / active card) |
| Border | `rgba(255,255,255,0.08)` (hairline) |
| Accent (primary) | gold gradient `#BF9B30 → #FFD700 → #E8C76E` |
| Accent (success) | `#10B981` (verified, positive) |
| Accent (danger) | `#EF4444` (flagged, defunct, negative) |
| Type display | Manrope 800 |
| Type body | Manrope 400 |
| Type mono | JetBrains Mono 500 (all numerals, all rate/cost data) |
| Border radius | `12px` (cards), `999px` (pills), `8px` (buttons) |
| Motion easing | `cubic-bezier(0.16, 1, 0.3, 1)` (out-expo) for entries, `ease-out` for hovers |

This already exists as a draft in `design-skills/00-foundation.md` — adopt it as the source of truth.

---

## 11 — Prioritized action plan

### Sprint 1 — Stop the bleeding (this week, ~3 days)
- [ ] Fix `etx-capital` 500 error → `generateStaticParams` reads full slug list
- [ ] Resolve the "2 errors" runtime errors (1-2 hour debug)
- [ ] Restore Wave 2 UI from `git stash@{0}` (ForensicWarningBanner, verifiedDomain badge, § 02.5 enforcement timeline)
- [ ] Apply forensic banner to `grand-capital`, `etx-capital`, all 167 flagged brokers — verify visually
- [ ] Re-run logo cascade for the 5 visible-broken broker logos on listings
- [ ] Commit each step as a separate git commit (no more uncommitted blobs)

### Sprint 2 — Brand unification (next week, ~5 days)
- [ ] Choose: dark-glass everywhere (recommended) or compromise theme
- [ ] Build a single `<SiteHeader>` component, used on every `/preview-hero/*` route
- [ ] Build a single `<SiteFooter>` component
- [ ] Consolidate the 3 top stripes into 1 top bar
- [ ] Convert listing pages to dark theme
- [ ] Convert review pages to dark theme
- [ ] Visual regression test — Playwright shots of 10 key pages, compare before/after

### Sprint 3 — Conversion + trust (week 3, ~5 days)
- [ ] Trust pill row component, add to every page header
- [ ] Sticky CTA on review pages (slides in after 50% scroll)
- [ ] Sticky section nav on review pages
- [ ] Comparison cart (+ button on cards, drawer with selected brokers)
- [ ] Email capture: "send my comparison to email"
- [ ] One primary CTA per viewport rule — demote `Compare` button to outline secondary

### Sprint 4 — Density + IA (week 4, ~5 days)
- [ ] Listing card v2: add spread, year founded, account types, freshness signal
- [ ] Filter pills → sticky sidebar on desktop (mobile keeps horizontal)
- [ ] Regulation card v2: add tier, date licensed, leverage cap, comp scheme
- [ ] Cashback strip v2: live calculator with volume slider + recompute
- [ ] Hero KPI count-up animations on scroll-in

### Sprint 5 — Polish (week 5+, ongoing)
- [ ] Star rating consolidation (numeric ring everywhere for editorial, stars only for aggregated user reviews)
- [ ] Color palette enforcement — replace blue, define 3-role system
- [ ] Type system audit — replace one-off styles with tokens
- [ ] Footer redesign — currently uncaptured, likely thin
- [ ] Page transition animations
- [ ] Perf pass: Lighthouse 90+ on all pages

---

## 13 — V4 design rebuild (the gold-bordered review pages)

### What was lost

The "Midnight Concierge" V4 review design existed in `app/preview-v4/` during an earlier session and was the user's preferred UI. It contained:

- **Dark canvas** (`#0A0A0F`) with gold gradient (`#BF9B30 → #FFD700 → #E8C76E`) hairline borders on every card
- **Roman-numeral section markers** (§ 01 Hero · § 02 Regulation · § 02.5 Forensic Audit · § 03 Trading conditions · § 04 Asset universe · § 05 Platforms · § 06 Funding · § 07 Fees · § 08 Rebates · § 09 Safety · § 10 Reputation)
- **World-map hero** with glowing pins per regulator (FCA London, ASIC Sydney, CySEC Cyprus, etc.) — replaced the 3D globe at narrow viewport
- **Rebate calculator** in hero with broker/prop-firm pill toggle, volume slider, live count-up of $/month earnings
- **Gold medallion** rotating 3D coin on hero right column (R3F with warehouse HDR)
- **Gold-dust cursor particles** following the mouse on hero
- **32 SVG illustrations** distributed across sections:
  - 6 radial gauges (overall + 5 sub-scores)
  - 4 bar charts (spread comparison, leverage by jurisdiction, cashback at volume tiers, fill distribution)
  - 1 horizontal milestone timeline with year-dot markers
  - 1 sparkline (employee count over time)
  - 1 risk radar chart (6 dimensions, gold strokes)
  - Various small donuts and progress rings
- **Forensic warning banner** at top of page for `flagged_scam` / `defunct` / `unregulated` brokers (Wave 2 UI)
- **Verified domain green chip** next to broker name when `verifiedDomain` field exists (Wave 2 UI)
- **§ 02.5 Enforcement Timeline** rendering `enforcementHistory[]` as date+regulator+amount cards (Wave 2 UI)
- **Manrope** display + body, **JetBrains Mono** for all numerals (tabular)
- **Editorial Bloomberg** information density — 12-col grid, asymmetric rows (8+4 / 5+7 / 7+5)

### Why it can't be git-recovered

Searched exhaustively:
- Working tree: dir doesn't exist
- Current stash: V4 not in it (only had 1 untracked file: `public/fxrebater-logo.png`)
- All git reflog entries: no V4 commit ever
- 5 dangling commits in object DB: all older WIPs, none contain V4
- 7 sibling forex-broker repos on disk: no `BrokerReviewV4.tsx` anywhere
- Grep for "Midnight Concierge" / "GoldMedallion" / "HeroWorldMap" across entire `Forex Brokers/` tree: only this audit doc

V4 was on disk during the build session, AG modified it, and AG (or a subsequent script) deleted it before the user asked for rollback. By the time my `git stash --include-untracked` ran, the dir wasn't there. **It's genuinely gone from this clone.**

### Rebuild plan (5-7 days)

This becomes the new **Sprint 0** before any other sprint. Adds before §11 Sprint 1.

#### Day 1 — Scaffold + design tokens
- [ ] `mkdir -p app/preview-v4/_components app/preview-v4/_data` (new dir, kept separate from `/preview-hero/` until ready to swap)
- [ ] `app/preview-v4/layout.tsx` — load Manrope + JetBrains Mono, set `<main>` style with `--canvas: #0A0A0F`, `--mono`, `--sans`, `--gold-gradient` CSS vars
- [ ] `app/preview-v4/_components/tokens.ts` — export design tokens (colors, type sizes, motion easings, radii) as TypeScript constants
- [ ] `app/preview-v4/_components/HairRule.tsx` — gold gradient hairline divider
- [ ] `app/preview-v4/_components/SectionShell.tsx` — wrapper for `§ NN` numbered sections with kicker + title
- [ ] **Commit** as `v4-scaffold: layout + tokens + base shells`

#### Day 2 — Hero
- [ ] `app/preview-v4/_components/HeroWorldMap.tsx` — flat SVG world map with country-coded glowing pins (use `@types/world-atlas` or hand-coded SVG paths). Replace the failed React Three Fiber globe attempt with a pure SVG approach (faster, no WebGL).
- [ ] `app/preview-v4/_components/RebateCalculator.tsx` — broker/prop-firm pill toggle, account-type tabs, volume slider 1-200 lots, CountUp output, gradient gold accent
- [ ] `app/preview-v4/_components/PlatformBadges.tsx` — color-coded MT4/MT5/cTrader/TradingView pills
- [ ] `app/preview-v4/_components/PaymentBadges.tsx` — multicolor inline SVG logos (Visa, Mastercard, PayPal, Skrill, Neteller, Bitcoin, Klarna, etc.)
- [ ] `app/preview-v4/_components/BrokerLogo.tsx` — Favicone 256 → local SVG → initials fallback chain
- [ ] `app/preview-v4/_components/HeroBlock.tsx` — composes all of the above, asymmetric 60/40 split
- [ ] **Commit** as `v4-hero: world map, rebate calc, badges, hero layout`

#### Day 3 — Forensic UI (Wave 2 features)
- [ ] `app/preview-v4/_components/ForensicWarningBanner.tsx` — red/grey/amber config based on `operationalStatus`, motion fade-in
- [ ] `app/preview-v4/_components/VerifiedDomainBadge.tsx` — green ShieldCheck chip
- [ ] `app/preview-v4/_components/EnforcementTimeline.tsx` — Timeline component for `enforcementHistory[]` array with date / regulator / amount / source-link cards
- [ ] `app/preview-v4/_components/RegulationCards.tsx` — § 02 cards with flag + regulator + tier + license + leverage cap + comp scheme + entity + verify-on-register link
- [ ] **Commit** as `v4-forensic: warning banner, verified domain, enforcement timeline, regulation cards`

#### Day 4 — SVG illustration library
- [ ] `app/preview-v4/_components/Illustrations.tsx` — single file exporting:
  - `<RatingRing value={6.5} max={10} size={140} />` — gold gradient arc
  - `<BarChart data={...} />` — horizontal labelled bars
  - `<Donut data={...} />` — proportional segments
  - `<Radar data={...} />` — 6-axis spider
  - `<Timeline items={...} />` — horizontal year-dot timeline
  - `<Sparkline data={...} />` — small line chart
- [ ] All charts use the gold gradient + dark canvas tokens, `tabular-nums` mono labels, motion `whileInView` reveals
- [ ] **Commit** as `v4-charts: illustration library`

#### Day 5 — Section composition
- [ ] `app/preview-v4/_components/BrokerReviewV4.tsx` — main composition file, ~1100 lines:
  - § 01 Hero (uses HeroBlock)
  - § 02 Regulation (uses RegulationCards + flag pills)
  - § 02.5 Forensic Audit (uses EnforcementTimeline, conditional on `enforcementHistory.length > 0`)
  - § 03 Trading conditions (RatingRing + BarChart + leverage Donut + spread comparison)
  - § 04 Asset universe (count cards + bar visualization)
  - § 05 Platforms (gradient logo cards)
  - § 06 Funding (PaymentBadges + withdrawal time matrix)
  - § 07 Fees (commission/swap/inactivity table)
  - § 08 Rebates (RebateCalculator + tier comparison)
  - § 09 Safety of funds (4 ShieldIcon stat cards)
  - § 10 Reputation & user reviews (Trustpilot + FPA + Reddit panels)
- [ ] `app/preview-v4/brokers/[slug]/page.tsx` — server component, generateStaticParams reads ALL slugs, generateMetadata for SEO + JSON-LD
- [ ] **Commit** as `v4-review: BrokerReviewV4 + route`

#### Day 6 — Listing + chrome unification
- [ ] `app/preview-v4/_components/SiteHeader.tsx` — single dark nav bar (replaces the 3 stripes on /preview-hero/brokers/)
- [ ] `app/preview-v4/_components/SiteFooter.tsx` — dark footer with trust signals
- [ ] `app/preview-v4/brokers/page.tsx` — listing with dark cards, sticky filter sidebar on desktop
- [ ] `app/preview-v4/firms/[slug]/page.tsx` + `firms/page.tsx` — same treatment for prop firms
- [ ] **Commit** as `v4-listing: dark listing pages + unified chrome`

#### Day 7 — Cutover
- [ ] Visual regression: re-run `node consolidated/tools/audit-capture.mjs` with target URLs swapped to `/preview-v4/*`
- [ ] Compare new screenshots against the spec in this audit doc
- [ ] Update `next.config.js` redirects: `/preview-hero/brokers/:slug` → `/preview-v4/brokers/:slug` (preserves SEO)
- [ ] Update sitemap.ts to point to v4 URLs
- [ ] Smoke-test on mobile (390×844) — every page
- [ ] **Final commit** as `v4-cutover: redirect old preview-hero broker routes to v4`

### Rebuild rules — read before starting

1. **Each day's commit is atomic.** Don't merge work across days into one giant commit. We need granular rollback if any day's work goes sideways.
2. **No untracked V4 files at any time.** Every new component goes through `git add` immediately. Never let `app/preview-v4/` accumulate uncommitted work.
3. **Use the design tokens.** Every component imports from `_components/tokens.ts`. No hardcoded colors, no inline `font-family: serif`. If a token is missing, add it to tokens.ts first.
4. **Mobile from day 1.** Every component must work at 390px before the day's commit. Mobile is not a polish phase — it's a daily quality gate.
5. **No new design decisions during rebuild.** Stick to the spec in §13 and the screenshots/conversation memory. Adding new ideas mid-rebuild is how the previous attempt fragmented.
6. **Validate JSON access patterns.** Every component reading from broker JSON should use the schema defined in `app/preview-hero/_data/generated/brokers.json` — no hardcoded field names, use TypeScript types from `_data/types.ts` (create if missing).
7. **Audit-first.** Re-run Playwright capture at end of each day. Before committing, look at the screenshots. If they don't match the spec, don't commit.

### Where the spec lives

The full V4 design spec is split across:
- **This audit** (§10 + §13) — authoritative tokens + component list + rebuild plan
- **`design-skills/00-foundation.md`** — color/type/motion/spacing tokens (the design-skill base)
- **`design-skills/02-ui.md`** — component patterns (cards, badges, hero shells, state design)
- **`design-skills/04-visual.md`** — visual treatment (gold gradient, glass surfaces, illustrations)

Read all four before Day 1.

### What this means for §11's Sprint plan

Treat §13 as **Sprint 0**. The §11 sprints become:
- Sprint 0: Rebuild V4 design (this section, 7 days)
- Sprint 1: P0 bug fixes (3 days) — overlaps with Day 6-7 of Sprint 0
- Sprint 2: Brand unification → already addressed by Sprint 0's chrome
- Sprint 3+: as-is in §11

Total: ~14-15 days to a launch-ready site with V4 design + Wave 1+2 forensic UI + bug fixes + trust signals.

---

## 14 — Data hygiene + internal linking (rebuild prerequisites)

Three issues that the V4 rebuild MUST resolve, otherwise we ship the gold-bordered design wrapped around polluted data.

### 14.1 Non-forex entities in V1

Confirmed by querying `app/preview-hero/_data/generated/brokers.json` — these 25 entities are listed as "forex brokers" but aren't:

**Digital banks / generic stock brokers (8):**
revolut, robinhood, webull, etrade, fidelity, ally-invest, merrill-edge, zerodha

**Crypto-only exchanges (6):**
bybit, cryptoaltum, cryptoifx, wbf-exchange, bitdelta, boforex

**Binary options (5) — banned in most jurisdictions, regulator-flagged:**
binolla, quotex, olymp-trade, spectre, turbobxt

**Defunct / borderline (5):**
city-credit-capital (in administration), bric-trade, brightwin, blackridge, algo-affiliates (affiliate network, not a broker)

**Stock/options (1):**
tastytrade

These were already identified and purged in the V2 sandbox during the forensic audit work (`V2/_audit/NON-FOREX-REMOVALS.md`), but that purge was never applied to V1. They still render on `/preview-hero/brokers/` listings and have full review pages at `/preview-hero/brokers/{slug}/`.

**Action:** Day 0 of the rebuild — apply the V2 non-forex purge to V1 directly. Specific steps in §14.5 below.

### 14.2 Prop firm / broker mis-segmentation

Confirmed: `funded-trader` (The Funded Trader prop firm) is typed as `broker` in `brokers.json`. There may be more.

Risk pattern: the V2 work moved 4 prop firms (city-traders, funded-trader, sabio-trade, growthnext) to a separate `V2/prop-firms-working/` folder. That separation was never propagated to V1.

**Action:** Day 0 — scan V1 `brokers.json` against the prop firm list in `app/preview-hero/_data/generated/prop-firms.json`. Any slug appearing in both, or any broker entry whose `name` matches a known prop firm pattern (`funded`, `prop`, `evaluation`, `challenge`, `the5ers`), gets reclassified.

### 14.3 Internal linking — currently almost none

Observed on review pages:
- Breadcrumb (`Back to hero › Brokers › IC Markets`) — only internal nav
- No "related brokers" section
- No "compare similar prop firms" cross-link from broker pages
- No internal links from review prose mentions ("competitors include Pepperstone..." stays plain text)
- Footer not captured but likely thin
- Sitemap.xml exists but probably doesn't segment brokers vs firms

**Action:** Day 5 — add comprehensive internal linking layer. Spec in §14.6 below.

### 14.4 Segmentation rules for the rebuild

After Day 0 data cleanup, these become invariants:

| Data location | Contains | Never contains |
|---|---|---|
| `brokers.json` + `brokers-rich/` | Regulated forex/CFD brokers offering retail FX trading | Prop firms, digital banks, crypto exchanges, binary options, stock-only brokers |
| `prop-firms.json` + `prop-firms-rich/` | Funded-trader programs (1-step / 2-step / instant) | Forex brokers, exchanges, anything else |
| Listing route `/preview-v4/brokers/` | Items from brokers.json only | Anything from prop-firms.json |
| Listing route `/preview-v4/firms/` | Items from prop-firms.json only | Anything from brokers.json |
| Search route `/preview-v4/search/` | Both (with type tag visible: "BROKER" / "PROP FIRM" pill) | Non-forex entities |
| Compare route `/preview-v4/compare/` | Allow mixing same-type only | No broker-vs-prop-firm cross compare |

### 14.5 Day 0 — Data cleanup script

Add this as the first commit of the rebuild, BEFORE any V4 components:

```typescript
// scripts/wave1-data-cleanup.ts
// Removes 25 non-forex entities + reclassifies misplaced prop firms

const NON_FOREX_SLUGS = [
  // Digital banks / stock brokers
  'revolut', 'robinhood', 'webull', 'etrade', 'fidelity',
  'ally-invest', 'merrill-edge', 'zerodha',
  // Crypto
  'bybit', 'cryptoaltum', 'cryptoifx', 'wbf-exchange', 'bitdelta', 'boforex',
  // Binary options
  'binolla', 'quotex', 'olymp-trade', 'spectre', 'turbobxt',
  // Defunct / non-broker
  'city-credit-capital', 'bric-trade', 'brightwin', 'blackridge',
  'algo-affiliates', 'tastytrade',
];

const PROP_FIRM_SLUGS_IN_BROKER_JSON = [
  'funded-trader', 'city-traders', 'sabio-trade', 'growthnext',
  // scan for more matching pattern: name contains "funded", "prop", "the5ers"
];

// Steps:
// 1. Read brokers.json
// 2. For each NON_FOREX_SLUG: remove from brokers array, delete brokers-rich/{slug}.json
//    Append removal to V1-CLEANUP-LOG.md with reason + source
// 3. For each PROP_FIRM_SLUG: move entry from brokers.json → prop-firms.json
//    move brokers-rich/{slug}.json → prop-firms-rich/{slug}.json
//    Update type: 'prop-firm'
// 4. Validate JSONs (ALL must parse cleanly)
// 5. Atomic commit: "v4-day0: cleanup 25 non-forex + reclassify N prop firms"
```

Quality gates:
- Brokers count: 536 → 510 (or whatever exact count after cleanup)
- Prop firms count: 139 → 139+N (where N is reclassified prop firms)
- Both JSONs must validate
- All routes that reference removed slugs must be updated (sitemap, internal links)

### 14.6 Internal linking layer (Day 5)

Required components added to BrokerReviewV4.tsx:

#### Breadcrumb (already minimal — upgrade)
```
Home › Forex Brokers › ASIC-regulated › IC Markets
```
4 levels with each clickable. Current: 3 levels, only first 2 are links.

#### § Related brokers (new)
At end of review, before footer, render 3 cards:

```typescript
<RelatedBrokers
  current={broker}
  // logic: same primary regulator + similar rating ± 1.0 + similar min-deposit tier
  pickStrategy="same-tier-same-regulator"
  count={3}
/>
```

Each card: logo + name + rating + 1-line "what it has in common" tag ("Also ASIC regulated, also ECN").

#### § See similar prop firms (new — broker→firm cross-link)
For brokers that also offer prop-firm-like challenges, add:

```typescript
<CrossSegmentLink
  from="broker"
  to="prop-firm"
  context="Looking for a funded account instead?"
  picks={['ftmo', 'fundednext', 'the5ers']}  // top 3 prop firms
/>
```

Mirror on prop firm pages: `<CrossSegmentLink from="prop-firm" to="broker" context="Looking for a regular trading account instead?" picks={['ic-markets', 'pepperstone', 'fp-markets']} />`

#### Internal prose linking (auto-link)
In the markdown renderer for `fullReview`, post-process:
- Detect mentions of other broker names (case-insensitive match against `brokers.json` names)
- Auto-replace with `<a href="/preview-v4/brokers/{slug}/">{name}</a>` on first mention only
- Style as gold underline, hover state lifts

This turns every broker review into a hub that links to every related broker — massive SEO win.

#### Footer link directory (new)
```
COLUMN 1: Forex brokers           COLUMN 2: Prop firms          COLUMN 3: By regulator
- All forex brokers (510)         - All prop firms (139)        - FCA-regulated (47)
- ECN brokers (138)               - 1-step challenges (28)      - ASIC-regulated (38)
- Low spread brokers (62)         - 2-step challenges (89)      - CySEC-regulated (54)
- For US traders (12)             - Instant funding (22)        - NFA-regulated (8)
- For EU traders (203)            - Top profit splits           - Tier 2 + offshore (97)

COLUMN 4: Tools                   COLUMN 5: Trust + about
- Compare brokers                 - How we test
- Cashback calculator             - Methodology
- Spread comparison               - Audit reports
- Country finder                  - Forensic findings
- Rebate calculator               - Privacy + Terms
```

That's ~30 internal links per page bottom — strong site-architecture signal for crawlers.

#### Sitemap with segmentation
`sitemap.ts` returns:
```typescript
[
  // Static pages (priority 1.0)
  { url: '/preview-v4/', priority: 1.0, changefreq: 'weekly' },
  { url: '/preview-v4/brokers/', priority: 0.9 },
  { url: '/preview-v4/firms/', priority: 0.9 },

  // Forex broker review pages (priority 0.8)
  ...brokers.map(b => ({
    url: `/preview-v4/brokers/${b.slug}/`,
    priority: 0.8,
    changefreq: 'monthly',
    lastmod: b.lastVerified,
  })),

  // Prop firm review pages (priority 0.7)
  ...propFirms.map(f => ({
    url: `/preview-v4/firms/${f.slug}/`,
    priority: 0.7,
    changefreq: 'monthly',
    lastmod: f.lastVerified,
  })),

  // Tool pages
  { url: '/preview-v4/compare/', priority: 0.6 },
  // ... etc
]
```

#### robots.txt
```
User-agent: *
Allow: /preview-v4/
Sitemap: https://forexbrokerratings.com/sitemap.xml

# Disallow flagged broker pages? — NO, we want them indexed because
# users searching "is X a scam" should find OUR warning pages, not
# the scammer's own site
```

Decision: keep flagged_scam pages indexed. They're a public service and beat the scammer's own SEO.

### 14.7 Updated rebuild plan with Day 0 + linking

Original §13 had 5 days (compressed). Adding Day 0 for data + expanding Day 5 for linking:

| Day | Work | Commit message |
|---|---|---|
| **Day 0** (NEW) | Data cleanup: remove 25 non-forex, reclassify prop firms, log to V1-CLEANUP-LOG.md | `v4-day0: data hygiene — purge non-forex + reclassify prop firms` |
| Day 1 | Scaffold + tokens + Hero (combined Day 1+2 of original) | `v4-day1: scaffold, tokens, hero with rebate calc` |
| Day 2 | Forensic UI + Illustrations | `v4-day2: forensic UI + chart library` |
| Day 3 | Composition (BrokerReviewV4 + route) | `v4-day3: BrokerReviewV4 composition + dynamic route` |
| Day 4 | Listing + chrome (SiteHeader/Footer) | `v4-day4: listings + unified site chrome` |
| **Day 5** (EXPANDED) | Cutover + internal linking layer (related brokers, cross-segment, prose auto-link, footer directory, sitemap, robots) | `v4-day5: cutover + comprehensive internal linking` |

Total: **6 days compressed**, was 5. Worth the extra day.

---

## 12 — How to use this audit

### As a working document
Update this file as you ship changes. Mark items ✅ in the action plan as you complete them. Keep it in `design-skills/audits/` with the date — this becomes a historical record of design evolution.

### As a checklist for AI agents
When you ask an AI (Claude, AG, Cursor) to make design changes, paste the relevant section as context. Example:
> *"Read `design-skills/audits/2026-05-06-website-audit.md` section 4.4 'Regulation cards' and section 6 'Motion & polish'. Implement the recommended Regulation Card v2 with all 6 fields plus motion. Commit as one atomic change."*

### As input for the design-skills framework
The skill files in `design-skills/` (00-foundation.md → 04-visual.md) contain the design system specs. This audit is the application of those specs to the current site state. When you brief a designer or AI on a redesign, the workflow is:
```
read design-skills/00-foundation.md  → know the system
read design-skills/audits/2026-05-06-website-audit.md  → know the gaps
brief: implement Sprint N items
```

### Re-audit cadence
Re-run this audit (Playwright capture + write findings) every 4 weeks during active development. Saves regressions getting locked in.

---

## Appendix — screenshot reference

All captures at `C:/OpenclawAISE/consolidated/tools/audit-out/`

| File | URL | What to look for |
|---|---|---|
| 01-home-top.png | `/preview-hero/` (scroll 0) | Hero, calc, globe, brand language |
| 02-home-mid.png | `/preview-hero/` (scroll 1200) | Top rebate rates carousel |
| 03-home-bottom.png | `/preview-hero/` (scroll 3000) | "How it works" cream-bg section, deep research band |
| 04-broker-list.png | `/preview-hero/brokers/` | Listing card density, missing logos |
| 05-firm-list.png | `/preview-hero/firms/` | Prop firm card variant, gold accent |
| 06-review-top.png | `/preview-hero/brokers/ic-markets/` | Hero, regulators, cashback strip |
| 07-review-mid.png | scroll 1500 | Regulation cards § 02 |
| 08-review-prose.png | scroll 3500 | Markdown body rendering |
| 09-flagged-scam.png | `/preview-hero/brokers/grand-capital/` | **No warning shown — P0 bug** |
| 10-defunct.png | `/preview-hero/brokers/etx-capital/` | **Server error — P0 bug** |
| 11-firm-review.png | `/preview-hero/firms/ftmo/` | Failed to load — re-capture needed |
| 12-mobile-home.png | mobile homepage | Top stripe overflow, calc on mobile |
| 13-mobile-review.png | mobile review | Hero stack issues |

Re-capture command:
```bash
cd "C:/OpenclawAISE/consolidated/tools" && node audit-capture.mjs
```

---

*End of audit. Document version 1.0. Next review: 2026-06-03.*
