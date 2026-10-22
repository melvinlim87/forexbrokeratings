import os
import json

data = json.load(open('C:/Users/melvi/Downloads/Prop Firm CRM/project/src/data/auditedPartners.json', encoding='utf-8'))
logos_dir = 'C:/Users/melvi/Downloads/Prop Firm CRM/project/public/logos'

props = data.get('propFirms', [])
brokers = data.get('brokers', [])

prop_monograms = [p for p in props if os.path.getsize(os.path.join(logos_dir, p['slug'] + '.png')) == 5688]
broker_monograms = [b for b in brokers if os.path.getsize(os.path.join(logos_dir, b['slug'] + '.png')) == 5688]

print(f"Prop firms with monogram fallback: {len(prop_monograms)}")
for p in prop_monograms:
    print(f"  Prop: {p.get('name')} ({p.get('slug')}) -> website: {p.get('website')}")

print(f"\nBrokers with monogram fallback count: {len(broker_monograms)}")
for b in broker_monograms[:30]:
    print(f"  Broker: {b.get('name')} ({b.get('slug')}) -> website: {b.get('website')}")
