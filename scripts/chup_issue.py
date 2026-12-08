#!/usr/bin/env python3
"""Chụp toàn trang từng issue (repo công khai, không đăng nhập) → evidence/issues/23120031_BUG-NN_issue_<ngày>.png.
Cách làm giống scripts/bugs/chup_issue.py của HW05 (Selenium + Chrome headless, phóng khung nhìn bằng CDP).

Dùng:  <python có selenium> scripts/chup_issue.py 20261208 74:120 75:121 ...   (mã BUG:số issue)
"""
import base64, os, sys, time
from selenium import webdriver

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'evidence', 'issues')
REPO = 'https://github.com/d1nhnguyen/eshop-sut/issues'
READY = "return !!document.querySelector('[data-testid=\"issue-body\"], .js-comment-body')"


def shot(d, url, path):
    d.get(url)
    for _ in range(40):
        if d.execute_script(READY):
            break
        time.sleep(0.5)
    time.sleep(2.5)
    h = d.execute_script('return Math.min(document.documentElement.scrollHeight, 30000)')
    d.execute_cdp_cmd('Emulation.setDeviceMetricsOverride', {'width': 1280, 'height': h, 'deviceScaleFactor': 1, 'mobile': False})
    time.sleep(1.5)
    png = d.execute_cdp_cmd('Page.captureScreenshot', {'format': 'png', 'captureBeyondViewport': True})['data']
    d.execute_cdp_cmd('Emulation.clearDeviceMetricsOverride', {})
    open(path, 'wb').write(base64.b64decode(png))
    print(os.path.basename(path), h, flush=True)


def main():
    ngay, pairs = sys.argv[1], [a.split(':') for a in sys.argv[2:]]
    os.makedirs(OUT, exist_ok=True)
    o = webdriver.ChromeOptions()
    o.add_argument('--headless=new'); o.add_argument('--window-size=1280,900'); o.add_argument('--lang=en-US')
    d = webdriver.Chrome(options=o)
    try:
        for bug, so in pairs:
            shot(d, f'{REPO}/{so}', os.path.join(OUT, f'23120031_BUG-{bug}_issue_{ngay}.png'))
    finally:
        d.quit()


if __name__ == '__main__':
    main()
