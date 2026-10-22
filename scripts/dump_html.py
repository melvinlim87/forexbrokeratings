import urllib.request
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}

req = urllib.request.Request('https://axelprivatemarket.com', headers=headers)
with urllib.request.urlopen(req, context=ctx, timeout=12) as resp:
    html = resp.read().decode('utf-8', errors='ignore')
    with open('axel_html.txt', 'w', encoding='utf-8') as f:
        f.write(html)
    print('Axel HTML saved, length:', len(html))

req2 = urllib.request.Request('https://rs-fin.com', headers=headers)
with urllib.request.urlopen(req2, context=ctx, timeout=12) as resp:
    html2 = resp.read().decode('utf-8', errors='ignore')
    with open('rs_html.txt', 'w', encoding='utf-8') as f:
        f.write(html2)
    print('RS HTML saved, length:', len(html2))
