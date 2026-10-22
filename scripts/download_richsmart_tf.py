import urllib.request
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

headers = {'User-Agent': 'Mozilla/5.0'}
urls = [
    ('richsmart_tf1.png', 'https://ik.imagekit.io/trustfinance/company/logo/ricsmagroup.com.png'),
    ('richsmart_tf2.jpg', 'https://ik.imagekit.io/trustfinance/production/company/metatags/rich-smart.jpg'),
    ('richsmart_tf3.png', 'https://ik.imagekit.io/trustfinance/company/logo/company-1705997582941.png')
]

for filename, url in urls:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
            data = resp.read()
            with open(filename, 'wb') as f:
                f.write(data)
            print(f'Downloaded {filename}, size: {len(data)}')
    except Exception as e:
        print(f'Error {filename}: {e}')
