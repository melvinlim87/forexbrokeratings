import shutil
import os

ARTIFACT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"

logos_to_deploy = [
    ("babmarkets_v3_stacked_white.png", "babmarkets.png"),
    ("rs_finance_v3_stacked_white.png", "rs-finance.png"),
    ("richsmart_v3_stacked_white.png", "richsmart.png"),
    ("axel_pm_v3_stacked_white.png", "axel-private-markets.png"),
]

dest_dirs = [
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos",
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\dist\logos",
    r"C:\Users\melvi\Downloads\AI Saas CRM\project\public\logos",
    r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\public\logos",
]

for src_name, dest_name in logos_to_deploy:
    src_path = os.path.join(ARTIFACT_DIR, src_name)
    if not os.path.exists(src_path):
        print(f"Error: {src_path} does not exist!")
        continue
    for dest_dir in dest_dirs:
        os.makedirs(dest_dir, exist_ok=True)
        target = os.path.join(dest_dir, dest_name)
        shutil.copy2(src_path, target)
        print(f"Copied {src_name} -> {target} ({os.path.getsize(target)} bytes)")

print("All 4 promoted broker logos deployed successfully!")
