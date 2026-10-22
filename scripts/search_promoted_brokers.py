import json
import os

audited_file = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\src\data\auditedPartners.json"
data = json.load(open(audited_file, encoding='utf-8'))
brokers = data.get('brokers', [])

print(f"Total brokers in catalog: {len(brokers)}")

queries = ['bab', 'rs', 'rich', 'smart', 'axel']
for q in queries:
    matched = [f"{b.get('name')} ({b.get('slug')})" for b in brokers if q in b.get('slug', '').lower() or q in b.get('name', '').lower()]
    print(f"Query '{q}' matched {len(matched)}: {matched[:10]}")
