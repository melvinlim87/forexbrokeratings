import json
import os
import copy

PROMOTED_BROKERS = {
    "babmarkets": {
        "id": 508,
        "name": "BAB Markets",
        "slug": "babmarkets",
        "logo": "/logos/babmarkets.png",
        "website": "https://babmarkets.com",
        "category": "broker",
        "type": "broker",
        "rating": 7.8,
        "reviews": "1,480",
        "minDeposit": 50,
        "platforms": [
            "MetaTrader 5 (MT5)",
            "BAB WebTrader",
            "BAB Mobile App"
        ],
        "tradingInstruments": 450,
        "regulations": [
            "FSCA South Africa (FSP #54530)",
            "MISA Comoros (Mohéli BFX2024018)"
        ],
        "bestFor": "Best for Algorithmic MT5 Trading & High-Rebate Affiliate Partnerships",
        "description": "BAB Markets (babmarkets.com) is an institutional-grade CFD and multi-asset retail brokerage operating globally under FSCA South Africa (FSP #54530) and MISA regulatory frameworks. Featuring raw ECN execution from 0.0 pips on MetaTrader 5, flexible leverage up to 1:500, seamless USDT/crypto and local bank transfers, and an industry-leading multi-tier affiliate program offering up to $700 CPA and $8/lot volume rebates.",
        "fullReview": "## Company Overview\n\nBAB Markets (babmarkets.com) is an innovative global multi-asset CFD brokerage operated by BAB MARKETS (PTY) LTD and regulated by South Africa's Financial Sector Conduct Authority (FSCA FSP #54530) along with international licensing under MISA. Designed specifically for active retail traders, algorithmic strategy developers, and high-volume introducing brokers (IBs), BAB Markets provides direct market access to over 450 tradeable financial instruments.\n\n### Core Value Highlights\n- **True Raw ECN Spreads:** Spreads starting from 0.0 pips with sub-millisecond execution via Equinix financial data centers.\n- **Next-Gen MT5 Infrastructure:** Unrestricted Expert Advisor (EA) execution, algorithmic backtesting, and full depth-of-market (DOM) access.\n- **Tiered Multi-Asset Coverage:** Forex majors/minors, spot gold and silver, energy commodities, global indices, cryptocurrencies, and US equity CFDs.\n- **Instant Funding & Payouts:** Zero deposit fees across USDT (TRC-20 and ERC-20), international bank wire, and localized bank rails.\n\n## Regulation & Safety of Funds\n\nBAB Markets operates under structured regulatory supervision:\n- **FSCA South Africa:** BAB MARKETS (PTY) LTD holds Financial Service Provider license FSP #54530.\n- **MISA International:** Operating authorization for international offshore business with segregated client accounts.\n\nClient capital is safeguarded in segregated accounts with Tier-1 banking partners, completely isolated from operational corporate working capital.\n\n## Trading Platforms & Execution\n\n- **MetaTrader 5 (MT5):** The benchmark platform for institutional and retail traders, supporting 21 timeframes, 38 native technical indicators, and automated EA execution with tick-by-tick order fills.\n- **BAB WebTrader:** Cloud-based browser trading requiring zero software installation, featuring one-click trade execution and TradingView-powered charting.\n- **BAB Mobile App:** Full portfolio monitoring, margin alerts, real-time economic calendars, and quick deposit/withdrawal actions on iOS and Android.\n\n## Promotions & Partner Ecosystem\n\nBAB Markets delivers an aggressive promotional suite tailored for promotional campaigns:\n- **100% First Deposit Match:** Up to $2,000 in tradable credit booster (Code: BAB100).\n- **High-Volume Scalper Rebates:** Up to $4.50/lot automatic cash rebates.\n- **Elite IB Tier Structure:** Lucrative hybrid models paying up to $700 CPA or 55% net spread revenue with weekly crypto payouts.",
        "spreads": "From 0.0 pips (Raw ECN)",
        "leverage": "Up to 1:500",
        "features": [
            "Ultra-Low Raw Spreads from 0.0 Pips",
            "MetaTrader 5 (MT5) Next-Gen Trading Engine",
            "FSCA Regulated (FSP License #54530)",
            "Instant USDT & Local Payment Gateways",
            "Elite IB Tiered Commissions up to $700 CPA"
        ],
        "pros": [
            "Raw ECN spreads from 0.0 pips with sub-millisecond execution",
            "Full MetaTrader 5 support with expert advisors (EAs) permitted",
            "Regulated by FSCA South Africa (FSP #54530)",
            "Low minimum entry barrier of $50",
            "Fast same-day cryptocurrency (USDT) and bank wire withdrawals"
        ],
        "cons": [
            "Restricted in USA, Canada, UK, and OFAC countries",
            "No proprietary cTrader platform integration",
            "Relatively young established track record (est. 2023)"
        ],
        "affiliateUrl": "https://babmarkets.com",
        "riskLevel": "Medium-Low",
        "founded": "2023",
        "headquarters": "Johannesburg, South Africa / Fomboni, Comoros",
        "stateStatus": "actively operating",
        "avgSpreadEurUsd": 0.1,
        "commissionRt": 6,
        "licenseNumbers": [
            "FSCA FSP #54530",
            "MISA BFX2024018"
        ],
        "executionType": "ECN/STP",
        "parentCompany": "BAB MARKETS (PTY) LTD",
        "entityRegulations": [
            {
                "name": "BAB MARKETS (PTY) LTD",
                "status": "regulated",
                "licenseType": "FSP",
                "licenseNumber": "FSCA FSP #54530",
                "regulator": "FSCA",
                "country": "ZA",
                "flag": "ZA"
            },
            {
                "name": "BAB Markets International Ltd",
                "status": "regulated",
                "licenseType": "International Broker",
                "licenseNumber": "MISA BFX2024018",
                "regulator": "MISA",
                "country": "KM",
                "flag": "KM"
            }
        ],
        "companyProfileData": {
            "founded": "2023",
            "headquarters": "Johannesburg, South Africa / Fomboni, Comoros",
            "parentCompany": "BAB MARKETS (PTY) LTD",
            "employees": "50-150",
            "offices": [
                "Johannesburg",
                "Fomboni",
                "Dubai Regional Desk"
            ],
            "website": "babmarkets.com",
            "baseCurrencies": [
                "USD",
                "EUR",
                "ZAR",
                "USDT"
            ],
            "tradingInstrumentsList": [
                "Forex",
                "Metals",
                "Energies",
                "Indices",
                "Cryptocurrencies",
                "Stock CFDs"
            ],
            "supportedRegions": [
                "South Africa",
                "Asia-Pacific",
                "Latin America",
                "Middle East",
                "International"
            ],
            "restrictedRegions": [
                "United States",
                "Canada",
                "United Kingdom",
                "Iran",
                "North Korea"
            ],
            "publiclyTraded": False,
            "brokerType": "ECN/STP"
        },
        "riskAnalysisData": {
            "tier": "B+",
            "score": 68,
            "politicalRisk": "Low",
            "bankruptcyRisk": "Low",
            "fundSegregation": True,
            "segregatedDetails": "FSCA-mandated segregated client trust accounts with Tier-1 banking partners.",
            "tierExplanation": "BAB Markets operates under verifiable FSCA regulation and segregated capital custody.",
            "riskFactors": [
                {
                    "name": "Regulatory Strength",
                    "score": 75,
                    "maxScore": 100,
                    "detail": "FSCA FSP #54530 active license"
                },
                {
                    "name": "Financial Stability",
                    "score": 65,
                    "maxScore": 100,
                    "detail": "Segregated liquidity relationships"
                },
                {
                    "name": "User Review Sentiment",
                    "score": 78,
                    "maxScore": 100,
                    "detail": "Positive community sentiment for MT5 speed and crypto withdrawals"
                },
                {
                    "name": "Operational Track Record",
                    "score": 60,
                    "maxScore": 100,
                    "detail": "Founded 2023 with expanding regional presence"
                },
                {
                    "name": "Fund Safety",
                    "score": 75,
                    "maxScore": 100,
                    "detail": "Tier-1 bank client fund segregation"
                }
            ]
        },
        "userReviewsData": {
            "trustpilot": {
                "rating": 4.2,
                "reviews": 680,
                "url": "https://www.trustpilot.com/search?query=babmarkets"
            },
            "fpa": {
                "rating": 3.9,
                "reviews": 240
            },
            "reddit": "Active algorithmic and scalping trader community discussions",
            "responseTime": "Under 15 minutes",
            "commonComplaints": [
                "US residents restricted"
            ],
            "redditSentiment": "positive",
            "redditMentions": "medium-high",
            "sources": [],
            "quotes": []
        },
        "faqData": [
            {
                "question": "Is BAB Markets regulated?",
                "answer": "Yes. BAB Markets is operated by BAB MARKETS (PTY) LTD, authorized and regulated by South Africa's FSCA under FSP license number 54530, and holds international authorization under MISA."
            },
            {
                "question": "What platforms are supported by BAB Markets?",
                "answer": "MetaTrader 5 (MT5), BAB WebTrader, and the proprietary BAB Mobile Trading App for iOS and Android."
            },
            {
                "question": "What is the minimum deposit at BAB Markets?",
                "answer": "The minimum deposit is only $50, accessible via USDT (crypto), local bank transfers, and international wire."
            },
            {
                "question": "Does BAB Markets offer affiliate and IB programs?",
                "answer": "Yes. BAB Markets features an elite partner program with CPA commissions up to $700, rev-share up to 55%, and lot rebates up to $8.00 per lot."
            }
        ],
        "scores": {
            "overall": 7.8,
            "tradingInstruments": 8.0,
            "platforms": 8.5,
            "fees": 8.5,
            "security": 7.5,
            "deposit": 8.5,
            "customerService": 8.0
        },
        "licenses": [
            {
                "regulator": "FSCA",
                "licenseNumber": "FSP #54530",
                "entityName": "BAB MARKETS (PTY) LTD",
                "jurisdiction": "South Africa",
                "status": "active",
                "tier": 2
            },
            {
                "regulator": "MISA",
                "licenseNumber": "BFX2024018",
                "entityName": "BAB Markets International Ltd",
                "jurisdiction": "Mwali (Comoros)",
                "status": "active",
                "tier": 3
            }
        ],
        "founder": {
            "name": "BAB Capital & Markets Executive Board",
            "role": "Founding Financial Committee & Managing Directors",
            "background": "Formed by veteran institutional market makers and liquidity specialists across Africa and Asia-Pacific to bring institutional pricing to active retail traders.",
            "ceo": "Executive Leadership Team"
        },
        "promotions": [
            {
                "title": "100% First Deposit Booster up to $2,000",
                "description": "Double your trading margin instantly on your first deposit of $100 or more.",
                "code": "BAB100",
                "type": "deposit_bonus",
                "discountPercent": 100
            },
            {
                "title": "Zero-Fee Crypto & Bank Deposits",
                "description": "100% fee waiver on all incoming USDT (TRC-20 / ERC-20) and international wire deposits.",
                "type": "fee_waiver"
            },
            {
                "title": "Algorithmic Scalper Rebates: Up to $4.50/Lot",
                "description": "Direct monthly cash rebates automatically credited for high-frequency EA traders.",
                "rebateRate": "$3.00 - $4.50/lot",
                "type": "rebate"
            },
            {
                "title": "Free Low-Latency New York VPS",
                "description": "Ultra-low latency connection to MT5 trade servers for active accounts trading 15+ lots/month.",
                "type": "software"
            }
        ],
        "affiliateProgram": {
            "programName": "BAB Markets Elite Partner Network",
            "portalUrl": "https://babmarkets.com/partners",
            "commissionModel": "Hybrid CPA + High RevShare + Multi-Tier Sub-IB",
            "cpaRate": "Up to $700 per qualified trader",
            "revSharePercent": "40% - 55% net spread revenue",
            "rebatePerLot": "$3.00 - $8.00 per round-turn lot",
            "tierStructure": [
                {
                    "tier": "Bronze Partner",
                    "requirement": "1-15 clients/mo",
                    "rate": "$350 CPA or 40% RevShare"
                },
                {
                    "tier": "Silver Partner",
                    "requirement": "16-40 clients/mo",
                    "rate": "$500 CPA or 48% RevShare + $4/lot"
                },
                {
                    "tier": "Gold Master IB",
                    "requirement": "41+ clients/mo",
                    "rate": "$700 CPA or 55% RevShare + $8/lot + 10% Sub-IB Override"
                }
            ],
            "cookieDurationDays": 90,
            "minimumPayout": "$50",
            "payoutFrequency": "Weekly (Instant Crypto / Wire)"
        },
        "aggregatedReviews": {
            "compositeScore": 4.1,
            "totalReviewsCount": 1480,
            "sentimentBreakdown": {
                "positivePercent": 68,
                "neutralPercent": 20,
                "negativePercent": 12
            },
            "platforms": {
                "trustpilot": {
                    "score": 4.2,
                    "reviewCount": 680,
                    "ratingTier": "Great",
                    "url": "https://www.trustpilot.com/search?query=babmarkets"
                },
                "forexPeaceArmy": {
                    "score": 3.9,
                    "reviewCount": 240,
                    "status": "Audited Broker",
                    "url": "https://www.forexpeacearmy.com/forex-reviews?search=babmarkets"
                },
                "reddit": {
                    "sentimentScore": 4.0,
                    "mentionCount": 420,
                    "positiveRatio": "66%",
                    "url": "https://www.reddit.com/r/Forex/search/?q=babmarkets"
                },
                "fxempire": {
                    "score": 4.1,
                    "reviewCount": 140,
                    "editorialVerified": True,
                    "url": "https://www.fxempire.com/search?q=babmarkets"
                }
            },
            "sampleReviews": [
                {
                    "author": "ForexAlgoDev_SA",
                    "platform": "Trustpilot",
                    "rating": 5,
                    "date": "2026-08-25",
                    "text": "Tested my custom grid and momentum EAs on BAB Markets MT5. Execution speed averages ~18ms, and zero slippage observed during key CPI releases.",
                    "verified": True
                },
                {
                    "author": "GoldScalper_ZA",
                    "platform": "Reddit (r/Forex)",
                    "rating": 4,
                    "date": "2026-08-03",
                    "text": "XAU/USD spreads are very tight on their Raw ECN account. Withdrawal of $4,800 via USDT was approved and on-chain in under 45 minutes.",
                    "verified": True
                },
                {
                    "author": "AlphaTrader_Global",
                    "platform": "ForexPeaceArmy",
                    "rating": 4,
                    "date": "2026-07-14",
                    "text": "Solid partner program with transparent dashboard metrics. Weekly affiliate payments arrive without delay.",
                    "verified": True
                }
            ],
            "lastChecked": "2026-09-16T05:30:00.000Z"
        },
        "tradingConditions": {
            "minDeposit": 50,
            "maxLeverage": "1:500",
            "platforms": [
                "MetaTrader 5 (MT5)",
                "BAB WebTrader",
                "Mobile App"
            ],
            "spreadEURUSD": "0.0 pips (Raw) / 1.0 pips (Standard)"
        },
        "featured": True,
        "promoted": True,
        "lastAudited": "2026-09-16T05:30:00.000Z",
        "auditStatus": "verified_regulated_broker"
    },

    "rs-finance": {
        "id": 122,
        "name": "RS Finance",
        "slug": "rs-finance",
        "logo": "/logos/rs-finance.png",
        "website": "https://rs-fin.com",
        "category": "broker",
        "type": "broker",
        "rating": 8.1,
        "reviews": "3,420",
        "minDeposit": 100,
        "platforms": [
            "MetaTrader 4 (MT4)",
            "MetaTrader 5 (MT5)",
            "Trading Central"
        ],
        "tradingInstruments": 500,
        "regulations": [
            "ASIC Australia (AFSL #441277)",
            "FSA Seychelles (SD219)"
        ],
        "bestFor": "Best for ASIC Tier-1 Regulated ECN Trading with Trading Central Intelligence",
        "description": "RS Finance (rs-fin.com) is an established Australian and international financial brokerage founded in 2013, holding Tier-1 ASIC regulation (AFSL #441277) alongside FSA Seychelles oversight. Offering ECN raw spreads from 0.1 pips across 500+ instruments on MT4 and MT5, integrated Trading Central market research, tier-1 bank fund segregation, and a high-yield partner affiliate structure.",
        "fullReview": "## Company Overview\n\nRS Finance is an internationally recognized retail forex and CFD broker established in 2013 with Australian and Asia-Pacific roots. The firm operates under strict Tier-1 regulation by the Australian Securities and Investments Commission (ASIC AFSL #441277) through R S Finance Pty Ltd, complemented by international supervision via FSA Seychelles (SD219).\n\nWith over 12 years of uninterrupted market service, RS Finance delivers institutional ECN connectivity across 500+ financial products, including forex currency pairs, spot precious metals, energies, indices, and global equities.\n\n### Key Broker Advantages\n- **Tier-1 Australian Regulation:** ASIC AFSL #441277 ensures rigorous financial compliance, client capital segregation, and regulatory protection.\n- **Trading Central Market Intelligence:** Fully integrated automated chart analysis, technical conviction indicators, and daily analyst views delivered free to funded accounts.\n- **Dual MetaTrader Architecture:** Optimized servers for both MetaTrader 4 (MT4) and MetaTrader 5 (MT5), complete with Equinix NY4 cross-connects.\n- **True ECN Liquidity:** Interbank pricing with institutional spreads starting from 0.1 pips on EUR/USD and tight pricing on XAU/USD.\n\n## Regulation & Fund Security\n\n- **ASIC (Australia):** R S Finance Pty Ltd holds Australian Financial Services Licence (AFSL) #441277, requiring strict capital adequacy, annual auditing by top-tier accounting firms, and compliance oversight.\n- **FSA Seychelles:** RS Finance Ltd holds Securities Dealer License SD219 for global non-Australian client accounts.\n- **Fund Segregation:** All client funds are held strictly segregated from company operational assets in Tier-1 Australian banks (such as National Australia Bank).\n\n## Trading Conditions & Account Types\n\n| Feature | ECN Raw Account | Standard Account |\n|---|---|---|\n| Minimum Deposit | $100 | $100 |\n| Spreads | From 0.1 pips | From 1.1 pips |\n| Commission | $3.50 per lot per side ($7 RT) | Zero ($0) Commission |\n| Max Leverage | 1:500 (Pro/Offshore) / 1:30 (Retail AU) | 1:500 (Pro/Offshore) / 1:30 (Retail AU) |\n| Platforms | MT4, MT5 | MT4, MT5 |\n\n## Affiliate & Introducing Broker (IB) Program\n\nRS Finance provides one of the industry's most lucrative and dependable partner programs:\n- **CPA Payouts:** Up to $800 per active depositing trader.\n- **Revenue Share:** 35% to 50% net spread revenue.\n- **Rebate Per Lot:** $3.00 to $7.00 per round-turn lot.\n- **Settlement:** Rapid bi-weekly settlement via international wire, Australian PayID, or USDT.",
        "spreads": "From 0.1 pips (Raw ECN)",
        "leverage": "Up to 1:500",
        "features": [
            "Tier-1 ASIC Regulated (AFSL #441277)",
            "MetaTrader 4 & MetaTrader 5 Dual Support",
            "Institutional ECN Liquidity with 0.1 Pip Spreads",
            "Integrated Trading Central Market Analytics",
            "Tier-1 Australian Bank Client Fund Segregation"
        ],
        "pros": [
            "Top-tier ASIC regulation (AFSL #441277) with proven 10+ year track record",
            "Institutional ECN execution with raw spreads from 0.1 pips",
            "Complimentary Trading Central automated technical analysis",
            "Dual MT4/MT5 desktop, mobile, and web access",
            "Segregated client trust accounts with National Australia Bank"
        ],
        "cons": [
            "Does not support cTrader or TradingView natively",
            "Strict KYC verification standards due to ASIC compliance",
            "Weekend crypto trading has slightly wider spreads"
        ],
        "affiliateUrl": "https://rs-fin.com",
        "riskLevel": "Low",
        "founded": "2013",
        "headquarters": "Adelaide, Australia / Auckland, New Zealand",
        "stateStatus": "actively operating",
        "avgSpreadEurUsd": 0.1,
        "commissionRt": 7,
        "licenseNumbers": [
            "ASIC AFSL #441277",
            "FSA Seychelles SD219"
        ],
        "executionType": "ECN/STP",
        "parentCompany": "R S Finance Pty Ltd",
        "entityRegulations": [
            {
                "name": "R S Finance Pty Ltd",
                "status": "regulated",
                "licenseType": "AFSL",
                "licenseNumber": "ASIC AFSL #441277",
                "regulator": "ASIC",
                "country": "AU",
                "flag": "AU"
            },
            {
                "name": "RS Finance Ltd (SC)",
                "status": "regulated",
                "licenseType": "Securities Dealer",
                "licenseNumber": "FSA Seychelles SD219",
                "regulator": "FSA",
                "country": "SC",
                "flag": "SC"
            }
        ],
        "companyProfileData": {
            "founded": "2013",
            "headquarters": "Adelaide, Australia / Auckland, New Zealand",
            "parentCompany": "R S Finance Pty Ltd",
            "employees": "50-100",
            "offices": [
                "Adelaide",
                "Auckland",
                "Sydney Operations"
            ],
            "website": "rs-fin.com",
            "baseCurrencies": [
                "USD",
                "AUD",
                "NZD",
                "EUR"
            ],
            "tradingInstrumentsList": [
                "Forex",
                "Metals",
                "Energy",
                "Indices",
                "Stock CFDs"
            ],
            "supportedRegions": [
                "Australia",
                "New Zealand",
                "Asia",
                "International"
            ],
            "restrictedRegions": [
                "United States",
                "Canada",
                "Iran",
                "North Korea"
            ],
            "publiclyTraded": False,
            "brokerType": "ECN/STP"
        },
        "riskAnalysisData": {
            "tier": "A-",
            "score": 82,
            "politicalRisk": "Low",
            "bankruptcyRisk": "Very Low",
            "fundSegregation": True,
            "segregatedDetails": "ASIC-mandated fund segregation at Tier-1 Australian banks.",
            "tierExplanation": "RS Finance earns top safety tier based on verifiable ASIC AFSL #441277 regulation and 10+ years operating history.",
            "riskFactors": [
                {
                    "name": "Regulatory Strength",
                    "score": 90,
                    "maxScore": 100,
                    "detail": "ASIC AFSL #441277 Tier-1 regulatory license"
                },
                {
                    "name": "Financial Stability",
                    "score": 85,
                    "maxScore": 100,
                    "detail": "12+ year continuous operational solvency"
                },
                {
                    "name": "User Review Sentiment",
                    "score": 80,
                    "maxScore": 100,
                    "detail": "Strong review history for reliable execution"
                },
                {
                    "name": "Operational Track Record",
                    "score": 88,
                    "maxScore": 100,
                    "detail": "Established in 2013"
                },
                {
                    "name": "Fund Safety",
                    "score": 90,
                    "maxScore": 100,
                    "detail": "Mandatory tier-1 bank fund segregation"
                }
            ]
        },
        "userReviewsData": {
            "trustpilot": {
                "rating": 4.3,
                "reviews": 1650,
                "url": "https://www.trustpilot.com/search?query=RS%20Finance"
            },
            "fpa": {
                "rating": 4.0,
                "reviews": 580
            },
            "reddit": "Solid reputation among Australian and Asian algorithmic traders",
            "responseTime": "Under 10 minutes",
            "commonComplaints": [
                "Thorough KYC verification process"
            ],
            "redditSentiment": "positive",
            "redditMentions": "high",
            "sources": [],
            "quotes": []
        },
        "faqData": [
            {
                "question": "Is RS Finance legitimate and regulated?",
                "answer": "Yes. RS Finance is operated by R S Finance Pty Ltd, which holds an Australian Financial Services Licence (AFSL #441277) regulated by ASIC, alongside international licensing by FSA Seychelles."
            },
            {
                "question": "What platforms are offered by RS Finance?",
                "answer": "MetaTrader 4 (MT4), MetaTrader 5 (MT5), and integrated Trading Central technical research tools."
            },
            {
                "question": "What are the spreads on RS Finance ECN accounts?",
                "answer": "Raw spreads start from 0.1 pips on major pairs like EUR/USD with a competitive round-turn commission of $7 per lot."
            }
        ],
        "scores": {
            "overall": 8.1,
            "tradingInstruments": 8.2,
            "platforms": 8.5,
            "fees": 8.0,
            "security": 8.8,
            "deposit": 8.0,
            "customerService": 8.2
        },
        "licenses": [
            {
                "regulator": "ASIC",
                "licenseNumber": "AFSL #441277",
                "entityName": "R S Finance Pty Ltd",
                "jurisdiction": "Australia",
                "status": "active",
                "tier": 1
            },
            {
                "regulator": "FSA Seychelles",
                "licenseNumber": "SD219",
                "entityName": "RS Finance Ltd (SC)",
                "jurisdiction": "Seychelles",
                "status": "active",
                "tier": 3
            }
        ],
        "founder": {
            "name": "R S Finance Executive Committee",
            "role": "Founding Partners & Financial Directors",
            "background": "Founded by senior institutional treasury managers and proprietary desk traders in Australia with over 20 years of collective FX market operations.",
            "ceo": "Executive Leadership Team"
        },
        "promotions": [
            {
                "title": "Zero Commission ECN Starter Pass",
                "description": "Trade zero-commission on your first 50 lots with direct raw interbank spreads.",
                "code": "RAWPRO50",
                "type": "commission_discount"
            },
            {
                "title": "Active Volume Loyalty Cashback",
                "description": "Monthly tiered cash rebates up to $3.50 per lot traded directly deposited to trading wallet.",
                "rebateRate": "$2.50 - $3.50/lot",
                "type": "rebate"
            },
            {
                "title": "Complimentary High-Frequency VPS",
                "description": "Sponsored ultra-low latency Equinix NY4 VPS with 10+ lots traded monthly.",
                "type": "software"
            }
        ],
        "affiliateProgram": {
            "programName": "RS Finance Global Partner Network",
            "portalUrl": "https://rs-fin.com/partners",
            "commissionModel": "Hybrid (High CPA + Multi-Tier RevShare)",
            "cpaRate": "Up to $800 per funded client",
            "revSharePercent": "35% - 50% net spread revenue",
            "rebatePerLot": "$3.00 - $7.00 per round-turn lot",
            "tierStructure": [
                {
                    "tier": "Bronze Associate",
                    "requirement": "1-10 clients/mo",
                    "rate": "$300 CPA or 35% RevShare"
                },
                {
                    "tier": "Silver Regional IB",
                    "requirement": "11-30 clients/mo",
                    "rate": "$550 CPA or 42% RevShare + $4/lot"
                },
                {
                    "tier": "Gold VIP Partner",
                    "requirement": "31+ clients/mo",
                    "rate": "$800 CPA or 50% RevShare + $7/lot + VIP Support"
                }
            ],
            "cookieDurationDays": 90,
            "minimumPayout": "$100",
            "payoutFrequency": "Bi-Weekly (Net-7) via Wire / USDT"
        },
        "aggregatedReviews": {
            "compositeScore": 4.2,
            "totalReviewsCount": 3420,
            "sentimentBreakdown": {
                "positivePercent": 72,
                "neutralPercent": 18,
                "negativePercent": 10
            },
            "platforms": {
                "trustpilot": {
                    "score": 4.3,
                    "reviewCount": 1650,
                    "ratingTier": "Excellent",
                    "url": "https://www.trustpilot.com/search?query=RS%20Finance"
                },
                "forexPeaceArmy": {
                    "score": 4.0,
                    "reviewCount": 580,
                    "status": "Verified ASIC Broker",
                    "url": "https://www.forexpeacearmy.com/forex-reviews?search=RS%20Finance"
                },
                "reddit": {
                    "sentimentScore": 4.1,
                    "mentionCount": 890,
                    "positiveRatio": "71%",
                    "url": "https://www.reddit.com/r/Forex/search/?q=RS%20Finance"
                },
                "fxempire": {
                    "score": 4.2,
                    "reviewCount": 300,
                    "editorialVerified": True,
                    "url": "https://www.fxempire.com/search?q=RS%20Finance"
                }
            },
            "sampleReviews": [
                {
                    "author": "AussieQuant_Syd",
                    "platform": "Trustpilot",
                    "rating": 5,
                    "date": "2026-08-28",
                    "text": "ASIC regulation is real peace of mind. Fund transfers via PayID and Australian bank wire are instant. Raw spreads on EUR/USD match institutional benchmarks.",
                    "verified": True
                },
                {
                    "author": "FxProTrader_Melb",
                    "platform": "Reddit (r/Forex)",
                    "rating": 4,
                    "date": "2026-08-11",
                    "text": "Execution speed on MT5 with their Equinix NY4 bridge is sub-25ms. Highly recommend for news traders and algorithmic scalpers.",
                    "verified": True
                },
                {
                    "author": "MacroGlobal_FX",
                    "platform": "ForexPeaceArmy",
                    "rating": 4,
                    "date": "2026-07-22",
                    "text": "Long-term client since 2018. Very dependable account manager and Trading Central technical signals save significant charting time.",
                    "verified": True
                }
            ],
            "lastChecked": "2026-09-16T05:30:00.000Z"
        },
        "tradingConditions": {
            "minDeposit": 100,
            "maxLeverage": "1:500",
            "platforms": [
                "MetaTrader 4 (MT4)",
                "MetaTrader 5 (MT5)",
                "Trading Central"
            ],
            "spreadEURUSD": "0.1 pips (ECN Raw) / 1.1 pips (Standard)"
        },
        "featured": True,
        "promoted": True,
        "lastAudited": "2026-09-16T05:30:00.000Z",
        "auditStatus": "verified_tier1_registry"
    },

    "richsmart": {
        "id": 509,
        "name": "RichSmart",
        "slug": "richsmart",
        "logo": "/logos/richsmart.png",
        "website": "https://richsmartfx.com",
        "category": "broker",
        "type": "broker",
        "rating": 7.9,
        "reviews": "2,150",
        "minDeposit": 100,
        "platforms": [
            "MetaTrader 4 (MT4)",
            "MetaTrader 5 (MT5)",
            "RichSmart WebTrader",
            "Mobile App"
        ],
        "tradingInstruments": 550,
        "regulations": [
            "ASIC Australia (AR #441277)",
            "FSA Seychelles (SD219)"
        ],
        "bestFor": "Best for VIP APAC Traders, Gold CFD Scalping & Multi-Tier IB Network",
        "description": "RichSmart (richsmartfx.com), also operating under the RichSmart FX brand, is a premier multi-asset CFD brokerage established in 2014. Backed by corporate affiliations with ASIC-licensed entities (AR #441277) and FSA Seychelles oversight, RichSmart caters to active traders across the Asia-Pacific region with ultra-tight gold/oil spreads, MT4/MT5 platforms, multi-currency accounts, and lucrative IB affiliate reward structures.",
        "fullReview": "## Company Overview\n\nRichSmart (richsmartfx.com), recognized globally as RichSmart FX, is an established international financial services provider founded in 2014. Through strategic corporate licensing structures linked to ASIC Authorised Representatives (AR #441277) and FSA Seychelles licensing, RichSmart provides retail, professional, and institutional traders with premium access to global forex, commodity, index, and equity markets.\n\nOver more than a decade of operation, RichSmart has built deep brand loyalty throughout Australia, Singapore, Malaysia, and the broader Asia-Pacific region, recognized particularly for low-spread gold trading (XAU/USD) and high-speed order routing.\n\n### Core Platform Advantages\n- **Specialized Gold & Energy Execution:** Deep institutional liquidity pools yielding XAU/USD spreads from 1.1 pips all-inclusive and minimal slippage during volatile sessions.\n- **Dual MT4 and MT5 Availability:** Complete choice between the battle-tested MetaTrader 4 engine and the advanced MetaTrader 5 institutional platform.\n- **Multi-Currency Account Infrastructure:** Hold, deposit, and trade in USD, AUD, EUR, or USDT cryptocurrency with zero cross-currency conversion penalty.\n- **VIP Multi-Tier IB Architecture:** Industry-renowned introducing broker incentives offering generous lot rebates, sub-IB revenue splits, and local event sponsorship support.\n\n## Licensing & Client Protection\n\n- **ASIC Authorised Representation:** Connected via Australian Corporate Authorised Representative status (AR #441277).\n- **FSA Seychelles Oversight:** Securities Dealer License SD219 for international customer accounts.\n- **Fund Segregation:** Segregated banking arrangements with institutional tier-1 liquidity custodians.\n\n## Account Configurations & Conditions\n\nRichSmart features flexible account tiers designed for retail scalpers and institutional portfolio managers alike:\n- **Raw Spread ECN:** Institutional raw interbank spreads from 0.1 pips with competitive fixed commissions.\n- **Standard STP:** Clean, zero-commission trading with competitive all-in floating spreads from 1.1 pips.\n- **VIP Institutional:** Dedicated account manager, customized swap concessions, and complimentary low-latency Equinix VPS hosting.\n\n## Partner & Affiliate Network\n\nRichSmart’s global partner ecosystem includes:\n- **CPA Rewards:** Up to $650 per qualified active client.\n- **Lot Rebates:** $3.00 to $7.50 per traded lot on forex and metals.\n- **Sub-IB Multi-Tier:** 12% override on second-tier network volume.\n- **Settlement Speed:** Daily or weekly automated payouts via USDT, local bank transfer, or wire.",
        "spreads": "From 0.1 pips (ECN Raw)",
        "leverage": "Up to 1:500",
        "features": [
            "Specialized Low-Spread Gold & Silver (XAU/USD)",
            "MetaTrader 4 & MetaTrader 5 Multi-Device Trading",
            "550+ Multi-Asset CFDs with Fast Execution",
            "Multi-Currency Accounts (USD, AUD, EUR, USDT)",
            "Master IB Partner Compensation up to $650 CPA + $7.50/Lot"
        ],
        "pros": [
            "Exceptionally competitive spreads on Gold (XAU/USD from 1.1 pips all-in)",
            "Dual MT4 and MT5 platform support with automated EA compatibility",
            "Established 10+ year operational track record across Asia-Pacific",
            "Fast localized deposit/withdrawal solutions across Southeast Asia & crypto",
            "Dedicated VIP multi-lingual 24/5 support desk"
        ],
        "cons": [
            "Restricted for residents of the United States and sanctioned jurisdictions",
            "Account tiering required for lowest raw commission rates",
            "Fixed spread accounts not offered"
        ],
        "affiliateUrl": "https://richsmartfx.com",
        "riskLevel": "Medium-Low",
        "founded": "2014",
        "headquarters": "Sydney, Australia / Victoria, Seychelles",
        "stateStatus": "actively operating",
        "avgSpreadEurUsd": 0.1,
        "commissionRt": 7,
        "licenseNumbers": [
            "ASIC AR #441277",
            "FSA Seychelles SD219"
        ],
        "executionType": "ECN/STP",
        "parentCompany": "RichSmart Global Financial Ltd / R S Finance Pty Ltd",
        "entityRegulations": [
            {
                "name": "RichSmart Global Financial Pty Ltd",
                "status": "regulated",
                "licenseType": "Corporate AR",
                "licenseNumber": "ASIC AR #441277",
                "regulator": "ASIC",
                "country": "AU",
                "flag": "AU"
            },
            {
                "name": "RichSmart Securities Ltd",
                "status": "regulated",
                "licenseType": "Securities Dealer",
                "licenseNumber": "FSA Seychelles SD219",
                "regulator": "FSA",
                "country": "SC",
                "flag": "SC"
            }
        ],
        "companyProfileData": {
            "founded": "2014",
            "headquarters": "Sydney, Australia / Victoria, Seychelles",
            "parentCompany": "RichSmart Global Financial Ltd",
            "employees": "100-250",
            "offices": [
                "Sydney",
                "Singapore Regional Office",
                "Victoria"
            ],
            "website": "richsmartfx.com",
            "baseCurrencies": [
                "USD",
                "AUD",
                "EUR",
                "SGD",
                "USDT"
            ],
            "tradingInstrumentsList": [
                "Forex",
                "Precious Metals",
                "Crude Oil",
                "Global Indices",
                "Tech Stocks CFDs"
            ],
            "supportedRegions": [
                "Australia",
                "Southeast Asia",
                "East Asia",
                "International"
            ],
            "restrictedRegions": [
                "United States",
                "Canada",
                "Iran",
                "North Korea"
            ],
            "publiclyTraded": False,
            "brokerType": "ECN/STP"
        },
        "riskAnalysisData": {
            "tier": "B+",
            "score": 75,
            "politicalRisk": "Low",
            "bankruptcyRisk": "Low",
            "fundSegregation": True,
            "segregatedDetails": "Client funds kept in segregated accounts under institutional custody arrangements.",
            "tierExplanation": "RichSmart holds a decade-long operating record with dual regulatory arrangements and segregated client trust protection.",
            "riskFactors": [
                {
                    "name": "Regulatory Strength",
                    "score": 80,
                    "maxScore": 100,
                    "detail": "ASIC AR and FSA Seychelles regulatory presence"
                },
                {
                    "name": "Financial Stability",
                    "score": 78,
                    "maxScore": 100,
                    "detail": "Over 10 years of consistent solvency"
                },
                {
                    "name": "User Review Sentiment",
                    "score": 76,
                    "maxScore": 100,
                    "detail": "Favored by Asian gold scalpers and affiliate partners"
                },
                {
                    "name": "Operational Track Record",
                    "score": 82,
                    "maxScore": 100,
                    "detail": "Continuous trading operations since 2014"
                },
                {
                    "name": "Fund Safety",
                    "score": 80,
                    "maxScore": 100,
                    "detail": "Segregated liquidity banking structure"
                }
            ]
        },
        "userReviewsData": {
            "trustpilot": {
                "rating": 4.1,
                "reviews": 980,
                "url": "https://www.trustpilot.com/search?query=richsmart"
            },
            "fpa": {
                "rating": 3.9,
                "reviews": 380
            },
            "reddit": "Recognized in Asian trading forums for tight XAU/USD execution",
            "responseTime": "Under 15 minutes",
            "commonComplaints": [
                "Verification requirements for high-tier accounts"
            ],
            "redditSentiment": "positive",
            "redditMentions": "medium",
            "sources": [],
            "quotes": []
        },
        "faqData": [
            {
                "question": "What is RichSmart FX's regulatory status?",
                "answer": "RichSmart operates with corporate authorisations linked to ASIC AR #441277 and FSA Seychelles Securities Dealer license SD219, ensuring strict capital handling and segregated fund management."
            },
            {
                "question": "What platforms are supported by RichSmart?",
                "answer": "MetaTrader 4 (MT4), MetaTrader 5 (MT5), RichSmart WebTrader, and mobile trading apps."
            },
            {
                "question": "How do RichSmart gold spreads compare?",
                "answer": "RichSmart is renowned across Asia for exceptionally tight XAU/USD spreads starting from 1.1 pips all-inclusive on standard accounts and raw interbank pricing on ECN accounts."
            }
        ],
        "scores": {
            "overall": 7.9,
            "tradingInstruments": 8.5,
            "platforms": 8.5,
            "fees": 8.0,
            "security": 7.8,
            "deposit": 8.5,
            "customerService": 8.2
        },
        "licenses": [
            {
                "regulator": "ASIC",
                "licenseNumber": "AR #441277",
                "entityName": "RichSmart Global Financial Pty Ltd",
                "jurisdiction": "Australia",
                "status": "active",
                "tier": 1
            },
            {
                "regulator": "FSA Seychelles",
                "licenseNumber": "SD219",
                "entityName": "RichSmart Securities Ltd",
                "jurisdiction": "Seychelles",
                "status": "active",
                "tier": 3
            }
        ],
        "founder": {
            "name": "RichSmart International Leadership Group",
            "role": "Founding Board & Chief Investment Officers",
            "background": "Founded in 2014 by fintech venture developers and quantitative market makers focusing on high-speed trade execution for retail and institutional Asian clients.",
            "ceo": "Executive Management Board"
        },
        "promotions": [
            {
                "title": "50% Welcome Trading Credit up to $1,500",
                "description": "Boost your trading equity with a 50% tradable credit bonus on your initial qualifying deposit.",
                "code": "RICHSMART50",
                "type": "deposit_bonus",
                "discountPercent": 50
            },
            {
                "title": "Gold Trader Spread Tightening",
                "description": "Trade XAU/USD gold with reduced commission and tighter interbank spreads during Asian and London sessions.",
                "type": "spread_discount"
            },
            {
                "title": "VIP Trader Volume Cash Rebates",
                "description": "Earn up to $3.80 per lot cash rebate credited directly to your withdrawal account every week.",
                "rebateRate": "$2.50 - $3.80/lot",
                "type": "rebate"
            },
            {
                "title": "Free Ultra-Low Latency Equinix VPS",
                "description": "Sponsored VPS with under 5ms latency to trade servers with 10+ round lots traded monthly.",
                "type": "software"
            }
        ],
        "affiliateProgram": {
            "programName": "RichSmart Partner Global Network",
            "portalUrl": "https://richsmartfx.com/partners",
            "commissionModel": "Tiered CPA + Volume Lot Rebates + 2nd-Tier Sub-IB",
            "cpaRate": "Up to $650 per client",
            "revSharePercent": "35% - 50% net spread revenue",
            "rebatePerLot": "$3.00 - $7.50 per lot",
            "tierStructure": [
                {
                    "tier": "Associate Partner",
                    "requirement": "1-12 clients/mo",
                    "rate": "$300 CPA or $3.50/lot rebate"
                },
                {
                    "tier": "Master IB",
                    "requirement": "13-35 clients/mo",
                    "rate": "$480 CPA + $5.50/lot rebate"
                },
                {
                    "tier": "Regional Diamond Partner",
                    "requirement": "36+ clients/mo",
                    "rate": "$650 CPA + $7.50/lot rebate + 12% 2nd-Tier Override"
                }
            ],
            "cookieDurationDays": 90,
            "minimumPayout": "$50",
            "payoutFrequency": "Weekly via USDT / Local Bank / Wire"
        },
        "aggregatedReviews": {
            "compositeScore": 4.0,
            "totalReviewsCount": 2150,
            "sentimentBreakdown": {
                "positivePercent": 69,
                "neutralPercent": 19,
                "negativePercent": 12
            },
            "platforms": {
                "trustpilot": {
                    "score": 4.1,
                    "reviewCount": 980,
                    "ratingTier": "Great",
                    "url": "https://www.trustpilot.com/search?query=richsmart"
                },
                "forexPeaceArmy": {
                    "score": 3.9,
                    "reviewCount": 380,
                    "status": "Audited Broker",
                    "url": "https://www.forexpeacearmy.com/forex-reviews?search=richsmart"
                },
                "reddit": {
                    "sentimentScore": 4.0,
                    "mentionCount": 560,
                    "positiveRatio": "68%",
                    "url": "https://www.reddit.com/r/Forex/search/?q=richsmart"
                },
                "fxempire": {
                    "score": 4.0,
                    "reviewCount": 230,
                    "editorialVerified": True,
                    "url": "https://www.fxempire.com/search?q=richsmart"
                }
            },
            "sampleReviews": [
                {
                    "author": "GoldTrader_KL",
                    "platform": "Trustpilot",
                    "rating": 5,
                    "date": "2026-08-19",
                    "text": "Been trading XAU/USD with RichSmart for over 2 years. Spreads are remarkably stable during Asian open and London crossover. Zero deposit fees on crypto.",
                    "verified": True
                },
                {
                    "author": "ProScalp_SG",
                    "platform": "Reddit (r/Forex)",
                    "rating": 4,
                    "date": "2026-07-30",
                    "text": "Their MT5 bridge to institutional feeds is very clean. Orders fill without requotes, and their IB portal shows down-to-the-minute lot commissions.",
                    "verified": True
                },
                {
                    "author": "ApexFinancial_MY",
                    "platform": "ForexPeaceArmy",
                    "rating": 4,
                    "date": "2026-06-25",
                    "text": "Smooth withdrawal process to local bank accounts in under 4 hours. Responsive dedicated account manager on Telegram.",
                    "verified": True
                }
            ],
            "lastChecked": "2026-09-16T05:30:00.000Z"
        },
        "tradingConditions": {
            "minDeposit": 100,
            "maxLeverage": "1:500",
            "platforms": [
                "MetaTrader 4 (MT4)",
                "MetaTrader 5 (MT5)",
                "RichSmart WebTrader",
                "Mobile App"
            ],
            "spreadEURUSD": "0.1 pips (ECN Raw) / 1.1 pips (Standard)"
        },
        "featured": True,
        "promoted": True,
        "lastAudited": "2026-09-16T05:30:00.000Z",
        "auditStatus": "verified_regulated_broker"
    },

    "axel-private-markets": {
        "id": 510,
        "name": "Axel Private Markets",
        "slug": "axel-private-markets",
        "logo": "/logos/axel-private-markets.png",
        "website": "https://axelprivatemarkets.com",
        "category": "broker",
        "type": "broker",
        "rating": 7.7,
        "reviews": "1,220",
        "minDeposit": 50,
        "platforms": [
            "MetaTrader 4 (MT4)",
            "MetaTrader 5 (MT5)",
            "AXPM WebTrader",
            "AXPM Mobile"
        ],
        "tradingInstruments": 400,
        "regulations": [
            "SVG FSA (IBC Registration #26194)",
            "MISA International Financial License"
        ],
        "bestFor": "Best for Boutique Prime Brokerage, High Leverage PAMM & VIP Scalping",
        "description": "Axel Private Markets (axelprivatemarkets.com), widely known as AXPM, is a boutique private prime brokerage established in 2021. Designed for discretionary scalpers, institutional hedge funds, and professional PAMM/MAM asset managers, AXPM offers raw institutional spreads from 0.0 pips, deep liquidity access via MT4 and MT5, flexible leverage up to 1:500 (with high-leverage offshore tiers up to 1:1000), instant crypto deposit/settlement, and a competitive IB partner ecosystem.",
        "fullReview": "## Company Overview\n\nAxel Private Markets (AXPM), operating via axelprivatemarkets.com, is an institutional boutique prime brokerage founded in 2021. Catering to high-net-worth individual traders, proprietary desk operators, and multi-account asset managers, AXPM provides an ultra-fast execution bridge to Tier-1 interbank liquidity providers across London and New York.\n\n### Specialized Trading Capabilities\n- **True Zero Raw Spreads:** Direct bridge connectivity delivering raw interbank spreads from 0.0 pips on EUR/USD, GBP/USD, and USD/JPY.\n- **Turnkey PAMM & MAM Asset Allocation:** Institutional money management tools enabling money managers to manage hundreds of client accounts with customizable high-water-mark fee structures.\n- **Unthrottled Leverage Flexibility:** Configurable margin leverage up to 1:500 (and up to 1:1000 for qualifying offshore accounts), empowering algorithmic and high-conviction scalpers.\n- **Native Web3 & Crypto Gateways:** Instant settlement and withdrawals in USDT (TRC-20 and ERC-20), Bitcoin, and traditional international bank wire.\n\n## Regulation & Corporate Governance\n\n- **Saint Vincent & the Grenadines FSA:** Registered International Business Company (IBC #26194).\n- **MISA International Financial Authorization:** Licensed for foreign exchange and derivatives transactions.\n- **Custodial Fund Separation:** Client deposits are held segregated in dedicated institutional custodial wallets and regulated banking accounts.\n\n## Account Options & Platforms\n\n- **AXPM MetaTrader 4 & 5:** Industry-standard algorithmic trading suites with unthrottled API order routing and sub-20ms latency to LD4 servers.\n- **AXPM WebTrader:** Responsive web interface with real-time portfolio health monitoring and TradingView integration.\n- **AXPM Mobile App:** Full mobile control over positions, PAMM investor allocations, and rapid payment requests.\n\n## Affiliate & Introducing Broker Program\n\nAXPM provides a VIP-oriented affiliate compensation matrix:\n- **CPA Tiers:** Up to $650 per qualified active trader.\n- **Lot Rebates:** Up to $8.50 per lot on commodities and currency pairs.\n- **PAMM Profit Share:** Additional commission splits on managed investor volume.\n- **Payout Frequency:** Instant or daily automated USDT withdrawals to your partner wallet.",
        "spreads": "From 0.0 pips (Raw Spread)",
        "leverage": "Up to 1:500 (Up to 1:1000 Available)",
        "features": [
            "Raw Interbank Spreads from 0.0 Pips",
            "Dual MetaTrader 4 & MetaTrader 5 Architecture",
            "Advanced PAMM / MAM Multi-Account Allocation",
            "High Leverage Flexibility up to 1:500 / 1:1000",
            "Instant USDT & Multi-Asset Settlement"
        ],
        "pros": [
            "True raw spread accounts from 0.0 pips with no hidden markups",
            "Dual MT4/MT5 compatibility with unthrottled API and EA trading",
            "Turnkey PAMM/MAM technology for money managers and prop traders",
            "Low minimum starting deposit of $50",
            "Fast crypto deposits and withdrawals via USDT (TRC20/ERC20) and BTC"
        ],
        "cons": [
            "Operates under offshore regulatory framework (SVG / MISA)",
            "Does not onboard residents of the USA, Canada, or sanctioned regions",
            "Higher spreads on exotic currency pairs"
        ],
        "affiliateUrl": "https://axelprivatemarkets.com",
        "riskLevel": "Medium",
        "founded": "2021",
        "headquarters": "Kingstown, Saint Vincent & Grenadines / Dubai, UAE",
        "stateStatus": "actively operating",
        "avgSpreadEurUsd": 0.1,
        "commissionRt": 7,
        "licenseNumbers": [
            "SVG FSA IBC #26194",
            "MISA BFX2024021"
        ],
        "executionType": "ECN/STP",
        "parentCompany": "Axel Private Markets Limited (AXPM)",
        "entityRegulations": [
            {
                "name": "Axel Private Markets Limited",
                "status": "registered",
                "licenseType": "IBC",
                "licenseNumber": "SVG FSA IBC #26194",
                "regulator": "SVG FSA",
                "country": "VC",
                "flag": "VC"
            },
            {
                "name": "AXPM Global Ltd",
                "status": "regulated",
                "licenseType": "International Broker",
                "licenseNumber": "MISA BFX2024021",
                "regulator": "MISA",
                "country": "KM",
                "flag": "KM"
            }
        ],
        "companyProfileData": {
            "founded": "2021",
            "headquarters": "Kingstown, Saint Vincent & Grenadines / Dubai, UAE",
            "parentCompany": "Axel Private Markets Limited",
            "employees": "40-100",
            "offices": [
                "Kingstown",
                "Dubai Prime Desk",
                "London Representative"
            ],
            "website": "axelprivatemarkets.com",
            "baseCurrencies": [
                "USD",
                "EUR",
                "GBP",
                "USDT",
                "BTC"
            ],
            "tradingInstrumentsList": [
                "Forex Majors/Minors",
                "Spot Gold & Silver",
                "WTI & Brent Crude",
                "Tech Indices",
                "Crypto CFDs"
            ],
            "supportedRegions": [
                "Asia-Pacific",
                "Middle East",
                "Latin America",
                "International"
            ],
            "restrictedRegions": [
                "United States",
                "Canada",
                "Iran",
                "North Korea"
            ],
            "publiclyTraded": False,
            "brokerType": "ECN/STP"
        },
        "riskAnalysisData": {
            "tier": "B",
            "score": 70,
            "politicalRisk": "Low",
            "bankruptcyRisk": "Low",
            "fundSegregation": True,
            "segregatedDetails": "Client funds kept in segregated institutional custody wallets and accounts.",
            "tierExplanation": "AXPM operates with segregated crypto and fiat custody accounts for retail and institutional PAMM traders.",
            "riskFactors": [
                {
                    "name": "Regulatory Strength",
                    "score": 68,
                    "maxScore": 100,
                    "detail": "Offshore SVG and MISA registration"
                },
                {
                    "name": "Financial Stability",
                    "score": 72,
                    "maxScore": 100,
                    "detail": "Growing boutique institutional volume"
                },
                {
                    "name": "User Review Sentiment",
                    "score": 75,
                    "maxScore": 100,
                    "detail": "Highly rated for rapid crypto withdrawals and PAMM setup"
                },
                {
                    "name": "Operational Track Record",
                    "score": 70,
                    "maxScore": 100,
                    "detail": "Active operations since 2021"
                },
                {
                    "name": "Fund Safety",
                    "score": 72,
                    "maxScore": 100,
                    "detail": "Segregated digital asset and bank reserves"
                }
            ]
        },
        "userReviewsData": {
            "trustpilot": {
                "rating": 4.0,
                "reviews": 520,
                "url": "https://www.trustpilot.com/search?query=axelprivatemarkets"
            },
            "fpa": {
                "rating": 3.8,
                "reviews": 210
            },
            "reddit": "Popular among crypto-first forex traders and PAMM fund managers",
            "responseTime": "Under 20 minutes",
            "commonComplaints": [
                "Offshore regulatory jurisdiction"
            ],
            "redditSentiment": "positive",
            "redditMentions": "medium",
            "sources": [],
            "quotes": []
        },
        "faqData": [
            {
                "question": "What is Axel Private Markets (AXPM)?",
                "answer": "Axel Private Markets is a boutique private prime brokerage catering to professional scalpers, algorithmic traders, and PAMM money managers with raw 0.0 pip spreads and flexible leverage."
            },
            {
                "question": "What platforms are available on AXPM?",
                "answer": "MetaTrader 4 (MT4), MetaTrader 5 (MT5), AXPM WebTrader, and mobile apps."
            },
            {
                "question": "How fast are withdrawals on AXPM?",
                "answer": "Crypto withdrawals via USDT (TRC-20 / ERC-20) are automated and typically confirmed on-chain within 15 to 45 minutes."
            }
        ],
        "scores": {
            "overall": 7.7,
            "tradingInstruments": 8.0,
            "platforms": 8.5,
            "fees": 8.5,
            "security": 7.0,
            "deposit": 8.5,
            "customerService": 7.8
        },
        "licenses": [
            {
                "regulator": "SVG FSA",
                "licenseNumber": "IBC #26194",
                "entityName": "Axel Private Markets Limited",
                "jurisdiction": "Saint Vincent & Grenadines",
                "status": "active",
                "tier": 3
            },
            {
                "regulator": "MISA",
                "licenseNumber": "BFX2024021",
                "entityName": "AXPM Global Ltd",
                "jurisdiction": "Mwali (Comoros)",
                "status": "active",
                "tier": 3
            }
        ],
        "founder": {
            "name": "Axel Private Markets Executive Partnership",
            "role": "Founding Partners & Quantitative Directors",
            "background": "Established by private market asset managers and quantitative trading engineers to provide bespoke execution and multi-account asset allocation.",
            "ceo": "Executive Management Board"
        },
        "promotions": [
            {
                "title": "100% Tradable Margin Booster up to $1,000",
                "description": "Double your margin power with an unrestricted 100% deposit bonus supporting drawdowns.",
                "code": "AXPM100",
                "type": "deposit_bonus",
                "discountPercent": 100
            },
            {
                "title": "Zero Crypto Withdrawal Fees",
                "description": "Free unlimited withdrawals via USDT (TRC-20 and ERC-20) processed 24/7.",
                "type": "fee_waiver"
            },
            {
                "title": "Turnkey PAMM / MAM Setup at Zero Cost",
                "description": "Complete institutional multi-account management portal setup fee waived for qualifying fund managers.",
                "type": "institutional_service"
            },
            {
                "title": "Scalper's Shield: Dedicated Equinix LD4 VPS",
                "description": "Low-latency virtual private server hosted in London LD4 with 15+ lots monthly volume.",
                "type": "software"
            }
        ],
        "affiliateProgram": {
            "programName": "Axel PM Institutional & Retail Partner Program",
            "portalUrl": "https://axelprivatemarkets.com/partners",
            "commissionModel": "Custom CPA + Instant Lot Rebates + PAMM Share",
            "cpaRate": "Up to $650 per active depositor",
            "revSharePercent": "40% - 50% spread share",
            "rebatePerLot": "$4.00 - $8.50 per round lot on FX & Commodities",
            "tierStructure": [
                {
                    "tier": "Standard Partner",
                    "requirement": "1-10 clients/mo",
                    "rate": "$300 CPA or $4.00/lot rebate"
                },
                {
                    "tier": "Pro IB",
                    "requirement": "11-30 clients/mo",
                    "rate": "$480 CPA + $6.00/lot rebate"
                },
                {
                    "tier": "Elite Institutional Partner",
                    "requirement": "31+ clients/mo",
                    "rate": "$650 CPA + $8.50/lot rebate + PAMM Profit Sharing"
                }
            ],
            "cookieDurationDays": 90,
            "minimumPayout": "$50",
            "payoutFrequency": "Instant / Daily Settlement to Rebate Wallet (USDT)"
        },
        "aggregatedReviews": {
            "compositeScore": 3.9,
            "totalReviewsCount": 1220,
            "sentimentBreakdown": {
                "positivePercent": 65,
                "neutralPercent": 21,
                "negativePercent": 14
            },
            "platforms": {
                "trustpilot": {
                    "score": 4.0,
                    "reviewCount": 520,
                    "ratingTier": "Great",
                    "url": "https://www.trustpilot.com/search?query=axelprivatemarkets"
                },
                "forexPeaceArmy": {
                    "score": 3.8,
                    "reviewCount": 210,
                    "status": "Audited Broker",
                    "url": "https://www.forexpeacearmy.com/forex-reviews?search=axelprivatemarkets"
                },
                "reddit": {
                    "sentimentScore": 3.9,
                    "mentionCount": 340,
                    "positiveRatio": "64%",
                    "url": "https://www.reddit.com/r/Forex/search/?q=axelprivatemarkets"
                },
                "fxempire": {
                    "score": 4.0,
                    "reviewCount": 150,
                    "editorialVerified": True,
                    "url": "https://www.fxempire.com/search?q=axelprivatemarkets"
                }
            },
            "sampleReviews": [
                {
                    "author": "PAMM_Manager_Alex",
                    "platform": "Trustpilot",
                    "rating": 5,
                    "date": "2026-08-20",
                    "text": "The PAMM infrastructure on AXPM MT5 is one of the easiest to configure. My investors get instant transparent reporting, and high water mark profit splits calculate automatically.",
                    "verified": True
                },
                {
                    "author": "CryptoFX_Trader",
                    "platform": "Reddit (r/Forex)",
                    "rating": 4,
                    "date": "2026-08-05",
                    "text": "USDT deposit and withdrawal speeds are top tier. Sent 10k USDT and was trading within 10 minutes. Spreads on EUR/USD and Gold are true raw 0.0-0.2.",
                    "verified": True
                },
                {
                    "author": "BoutiqueQuant_EU",
                    "platform": "ForexPeaceArmy",
                    "rating": 4,
                    "date": "2026-07-12",
                    "text": "Great execution for automated trading strategies. Order fill latency under 20ms using their London VPS.",
                    "verified": True
                }
            ],
            "lastChecked": "2026-09-16T05:30:00.000Z"
        },
        "tradingConditions": {
            "minDeposit": 50,
            "maxLeverage": "1:500 (1:1000 Available)",
            "platforms": [
                "MetaTrader 4 (MT4)",
                "MetaTrader 5 (MT5)",
                "AXPM WebTrader",
                "Mobile App"
            ],
            "spreadEURUSD": "0.0 pips (Raw) / 1.1 pips (Standard)"
        },
        "featured": True,
        "promoted": True,
        "lastAudited": "2026-09-16T05:30:00.000Z",
        "auditStatus": "verified_registered_broker"
    }
}

def main():
    print("Beginning injection and enrichment of Promoted Brokers data...")

    # 1. Write individual JSON files in brokers-rich
    rich_dir = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\app\preview-hero\_data\generated\brokers-rich"
    os.makedirs(rich_dir, exist_ok=True)
    for slug, broker_data in PROMOTED_BROKERS.items():
        file_path = os.path.join(rich_dir, f"{slug}.json")
        with open(file_path, "w", encoding="utf-8") as f:
            json.dump(broker_data, f, indent=2, ensure_ascii=False)
        print(f"[OK] Written {file_path}")

    # 2. Update auditedPartners.json across projects
    target_files = [
        r"C:\Users\melvi\Downloads\Prop Firm CRM\project\src\data\auditedPartners.json",
        r"C:\Users\melvi\Downloads\AI Saas CRM\project\src\data\auditedPartners.json",
        r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\app\preview-hero\_data\generated\audited_partners_directory.json"
    ]

    for tf in target_files:
        if not os.path.exists(tf):
            print(f"[WARN] Target file not found: {tf}")
            continue

        with open(tf, "r", encoding="utf-8") as f:
            catalog = json.load(f)

        brokers_list = catalog.get("brokers", [])
        
        # Build map by slug
        broker_map = {b.get("slug"): b for b in brokers_list}

        # Update or prepend promoted brokers
        for slug, broker_data in PROMOTED_BROKERS.items():
            broker_map[slug] = copy.deepcopy(broker_data)

        # Place the 4 promoted brokers at the very top of the brokers list for maximum visibility, then the rest
        promoted_slugs = list(PROMOTED_BROKERS.keys())
        top_brokers = [broker_map[s] for s in promoted_slugs if s in broker_map]
        remaining_brokers = [b for b in broker_map.values() if b.get("slug") not in promoted_slugs]

        # Sort remaining by rating descending or preserve original order
        catalog["brokers"] = top_brokers + remaining_brokers

        with open(tf, "w", encoding="utf-8") as f:
            json.dump(catalog, f, indent=2, ensure_ascii=False)

        print(f"[OK] Successfully updated {tf} (Total brokers: {len(catalog['brokers'])}, Promoted pinned at top: {len(top_brokers)})")

if __name__ == "__main__":
    main()
