---
title: "ECN Commission Share vs Spread Rebate: How Broker IB Cashback Works (2026)"
description: "How forex brokers fund Master IB cashback via ECN commission splits vs Standard spread revenue shares—with net EUR/USD and Gold rebate math across top brokers."
slug: "ib-commission-share-vs-spread-rebate-ecn-standard-forex-brokers-2026"
date: "2026-11-14"
author: "Forex Broker Ratings Macro & Execution Desk"
category: "Trading Strategy"
tags: ["cashback", "rebates", "ib-programme", "ecn", "pepperstone", "ic-markets", "xm", "threetrader"]
draft: false
---

> **Key Takeaways**
> - **Two Distinct IB Revenue Engines**: Forex brokers fund Master Introducing Broker (IB) cashback from two completely different fee pools—**ECN Commission Share** (a percentage of the fixed `$4.00–$7.00/lot` round-turn commission on Razor/Raw/Zero accounts) versus **IB Spread Revenue Share** (a `$3.50–$9.00/lot` rebate paid out of the `1.0–1.6` pip all-in spread on Standard/Ultra-Low accounts).
> - **Zero Spread Markup Guarantee**: Legitimate Tier-1 regulated brokers (`FCA`, `ASIC`, `MAS`, `CySEC`) prohibit Master IBs from widening raw liquidity feeds without explicit client disclosure; your execution stream under Partner Code `FBR-<BROKER>-2026` is identical to opening direct.
> - **Why Raw + Commission Rebate Almost Always Wins**: Even when a Standard account advertises a higher headline dollar rebate (e.g., `$8.00/lot` on a `$15.00` spread vs `$5.50/lot` on an `$8.50` ECN all-in cost), the **net effective cost after cashback** is typically **35%–55% cheaper** on the Raw/Razor ECN tier.

When traders first discover forex cashback rebates, the most common—and healthiest—skepticism is: *"Where does the money actually come from? If a rebate portal pays me `$5.50` to `$7.80` every time I close a standard lot, is the broker quietly adding half a pip to my spread?"*

Understanding how **Introducing Broker (IB) compensation structures** work behind the scenes removes the guesswork and prevents traders from choosing the wrong account tier. Every broker reviewed on Forex Broker Ratings now includes a **broker-specific IB Commission & Cashback Calculator** (`#cashback` on any `/brokers/[slug]/` dossier) modeled on that broker's actual compensation schedule. Below is the complete audit of how those schedules work in 2026.

---

## 1. ECN Commission Share vs. IB Spread Revenue Share

Every retail or institutional forex broker earns gross transaction revenue in one of two ways—and its Master IB agreement mirrors that exact structure:

| IB Compensation Model | Typical Account Names | How the Broker Collects Fee | How Master IB Pool Is Calculated | Typical FBR Pass-Through (`75%–85%`) |
| :--- | :--- | :--- | :--- | :--- |
| **ECN / STP Commission Share** | `Razor`, `Raw Spread`, `Zero`, `Pure Raw`, `cTrader Raw` | Raw interbank spread (`0.0–0.2` pips) + fixed `$4.00–$7.00` round-turn commission | Broker allocates `25%–45%` of the round-turn commission (`$1.75–$3.15` base, or higher on VIP multi-tier master books) | **`$1.80 – $6.90 / lot`** depending on broker commission & volume tier |
| **IB Spread Revenue Share** | `Standard`, `Classic`, `Ultra Low`, `Micro`, `Pro` | Zero separate commission; `0.8–1.6` pips (`$8.00–$16.00/lot`) built into bid/ask spread | Broker rebates `0.4–1.0` pips (`$4.00–$10.00/lot`) of internal marketing margin to the Master IB | **`$3.20 – $8.50 / lot`** paid per closed standard lot |
| **DMA / Volume Turnover Rebate** | `Forex Direct`, `Institutional DMA`, `IBKR Pro` | Tiered per-million notional commission (`$20–$40` per `$1M` traded) | Exchange/LP maker-taker + volume tier credits | **`$1.20 – $5.80 / lot`** equivalent |

### Why Headline Rebate Size Alone Can Trick New Traders
Suppose Broker A offers:
- **Standard Account**: `1.4` pips average `EUR/USD` spread (`$14.00/lot` gross cost) with an **`$6.00/lot`** spread rebate → **Net cost = `$8.00/lot`**.
- **Razor ECN Account**: `0.19` pips average `EUR/USD` spread (`$1.90`) + `$7.00` commission (`$8.90/lot` gross cost) with a **`$6.90/lot`** Master IB rebate (or even a `$2.50/lot` standard ECN rebate) → **Net cost = `$2.00 – $6.40/lot`**.

Always optimize for **Net All-In Cost After Rebate** (`Spread × $10 + Commission − Cashback`), never the gross rebate number in isolation.

---

## 2. Multi-Asset IB Rebate Multipliers: Why Gold (`XAU/USD`) Pays More Per Lot

Broker IB schedules rarely pay a flat rate across every CFD symbol because notional contract values and liquidity-provider spreads vary widely by asset class:

1. **Spot Gold (`XAU/USD`, `100 troy oz`)**: Because a `1.00` standard lot of Gold at `$2,750/oz` represents `$275,000` in notional value (`2.75x` a `EUR/USD` lot) and carries wider LP spreads (`$12–$22/lot`), most Master IB agreements pay **`1.12x` to `1.65x`** the standard FX rebate on Gold (`$7.70–$12.87/lot` at top multi-tier venues).
2. **Equity Index CFDs (`US100`, `US500`, `GER40`)**: Priced per index contract or `10`-contract lot, index rebates typically scale at **`0.60x–0.75x`** the FX lot rate due to tighter percentage margins and exchange licensing fees.
3. **Crude Oil (`WTI` / `Brent`, `1,000 bbl`)**: Typically **`0.85x–1.10x`** the standard FX rate on active energy books.
4. **Crypto CFDs (`BTC/USD`)**: High notional value (`1 BTC`) and `0.05%–0.12%` spread/commission pools often yield **`1.10x–1.25x`** per full `1.0` BTC contract.

You can switch between **Single-Asset Mode** and **Multi-Asset Portfolio Mix** directly inside each broker's calculator (for example, [Pepperstone's IB Calculator](/brokers/pepperstone/#cashback), [IC Markets' IB Calculator](/brokers/ic-markets/#cashback), [XM's IB Calculator](/brokers/xm/#cashback), or [ThreeTrader's IB Calculator](/brokers/threetrader/#cashback)).

---

## 3. 2026 Broker-by-Broker IB Rebate & Net Cost Comparison (`40 Lots/Mo`)

All figures below reflect our `80%` Active Pro Master IB pass-through tier (`20–99` standard round-turn lots/month):

| Broker | Confirmed Licences | Best Rebate Account | IB Compensation Basis | Gross `EUR/USD` Cost | FX Rebate / Lot | Net Cost After Rebate |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| **[Pepperstone](/brokers/pepperstone/#cashback)** | `ASIC`, `FCA`, `CySEC`, `DFSA`, `BaFin` | Razor (`MT4`/`MT5`/`cTrader`/`TV`) | ECN Commission Share | `$8.90` | **`$6.90`** | **`$2.00 / lot`** |
| **[IC Markets](/brokers/ic-markets/#cashback)** | `ASIC`, `CySEC` | Raw Spread (`cTrader`/`MT5`) | ECN Commission Share | `$8.20` | **`$2.50`** | **`$5.70 / lot`** |
| **[FP Markets](/brokers/fp-markets/#cashback)** | `ASIC`, `CySEC`, `FSCA` | Raw ECN (`MT4`/`MT5`/`cTrader`) | ECN Commission Share | `$7.70` | **`$2.50`** | **`$5.20 / lot`** |
| **[XM](/brokers/xm/#cashback)** | `ASIC`, `CySEC`, `DFSA`, `FSC` | Zero / Ultra Low | ECN Comm + Spread Share | `$9.50` | **`$7.80`** | **`$1.70 / lot`** |
| **[Exness](/brokers/exness/#cashback)** | `FCA`, `CySEC`, `FSCA`, `CMA` | Raw Spread / Zero | ECN Comm + Spread Share | `$8.00` | **`$6.20`** | **`$1.80 / lot`** |
| **[ThreeTrader](/brokers/threetrader/#cashback)** | `VFSC` (`#40430` Confirmed) | Raw Zero / Pure Raw | `$4` RT ECN IB Points | `$6.80` | **`$2.80`** | **`$4.00 / lot`** |

---

## 4. What If You Already Have an Account at the Broker? (Sub-Account IB Tagging)

Over 60% of active traders linking accounts in our [FX Cashback Portal](/rebates/) already hold a verified profile at their broker. You almost **never** need to re-upload KYC documents or open with a new email:

1. **Pepperstone / IC Markets / FP Markets / Eightcap**: Log into your Secure Client Area, click **"Open Additional Live Account"**, and enter Partner IB Code `FBR-<BROKER>-2026` in the referral/IB field (or submit a 30-second IB transfer note to `partners@`).
2. **XM / Exness / Vantage**: Click **"Open Additional Account"** via our partner link—existing verified clients have the new sub-account auto-tagged under our Master IB code instantly, then transfer equity internally with `$0` fee in 5 seconds.
3. **Link & Choose Your Payout Rail**: Enter the new `MT4`, `MT5`, `cTrader`, or `TradingView` account ID directly on the broker's review page calculator or inside [`/rebates/`](/rebates/) and set automatic payouts via **`USDT (TRC-20)`**, **`Wise`**, **`PayPal`**, or **Bank Wire**.
