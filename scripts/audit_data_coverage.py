import os, json

rich_broker_dir = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\app\preview-hero\_data\generated\brokers-rich"
rich_prop_dir = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\app\preview-hero\_data\generated\prop-firms-rich"

b_files = [f for f in os.listdir(rich_broker_dir) if f.endswith(".json")]
p_files = [f for f in os.listdir(rich_prop_dir) if f.endswith(".json")]

print(f"Total Rich Brokers: {len(b_files)}")
print(f"Total Rich Prop Firms: {len(p_files)}")

# Check brokers
b_coverage = {
    "total": len(b_files),
    "minDeposit": 0,
    "leverage": 0,
    "spreads": 0,
    "platforms": 0,
    "licenses": 0,
    "founder": 0,
    "promotions": 0,
    "affiliateProgram": 0,
    "aggregatedReviews": 0,
    "tradingConditions": 0,
    "riskAnalysisData": 0,
    "faqData": 0,
    "scores": 0,
}

for f in b_files:
    p = os.path.join(rich_broker_dir, f)
    with open(p, "r", encoding="utf-8") as jf:
        d = json.load(jf)
    for k in b_coverage:
        if k == "total": continue
        if d.get(k):
            b_coverage[k] += 1

print("\n--- BROKERS-RICH DATA COVERAGE ---")
for k, v in b_coverage.items():
    pct = round(v / len(b_files) * 100, 1) if k != "total" else 100
    print(f"{k:<20}: {v:>4} / {len(b_files)} ({pct}%)")

# Check prop firms
p_coverage = {
    "total": len(p_files),
    "description": 0,
    "founder": 0,
    "licenses": 0,
    "promotions": 0,
    "affiliateProgram": 0,
    "aggregatedReviews": 0,
    "tradingConditions": 0,
    "rules": 0,
    "riskAnalysisData": 0,
    "faqData": 0,
}

for f in p_files:
    p = os.path.join(rich_prop_dir, f)
    with open(p, "r", encoding="utf-8") as jf:
        d = json.load(jf)
    for k in p_coverage:
        if k == "total": continue
        if d.get(k):
            p_coverage[k] += 1

print("\n--- PROP-FIRMS-RICH DATA COVERAGE ---")
for k, v in p_coverage.items():
    pct = round(v / len(p_files) * 100, 1) if k != "total" else 100
    print(f"{k:<20}: {v:>4} / {len(p_files)} ({pct}%)")
