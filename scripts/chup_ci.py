#!/usr/bin/env python3
"""Chụp toàn trang tổng quan của một lần chạy GitHub Actions (repo công khai, không đăng nhập)
→ evidence/ci/<tên file>. Cách làm giống scripts/chup_issue.py (Selenium + Chrome headless).
Dừng với mã 3 nếu GitHub chuyển sang trang đăng nhập.

Dùng:  <python có selenium> scripts/chup_ci.py <run id>:<tên file .png> ...
"""
import base64, os, sys, time
from selenium import webdriver

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'evidence', 'ci')
REPO = 'https://github.com/d1nhnguyen/HW06_23120031/actions/runs'


def shot(d, url, path):
    d.get(url)
    for _ in range(40):
        if '/login' in d.current_url or d.execute_script("return !!document.querySelector('.js-updatable-content, [data-test-selector], main')"):
            break
        time.sleep(0.5)
    if '/login' in d.current_url:
        print('DỪNG: GitHub đòi đăng nhập để xem ' + url, flush=True)
        sys.exit(3)
    time.sleep(3)
    h = d.execute_script('return Math.min(document.documentElement.scrollHeight, 30000)')
    d.execute_cdp_cmd('Emulation.setDeviceMetricsOverride', {'width': 1400, 'height': h, 'deviceScaleFactor': 1, 'mobile': False})
    time.sleep(1.5)
    png = d.execute_cdp_cmd('Page.captureScreenshot', {'format': 'png', 'captureBeyondViewport': True})['data']
    d.execute_cdp_cmd('Emulation.clearDeviceMetricsOverride', {})
    open(path, 'wb').write(base64.b64decode(png))
    print(os.path.basename(path), h, flush=True)


def main():
    pairs = [a.split(':', 1) for a in sys.argv[1:]]
    os.makedirs(OUT, exist_ok=True)
    o = webdriver.ChromeOptions()
    o.add_argument('--headless=new'); o.add_argument('--window-size=1400,900'); o.add_argument('--lang=en-US')
    d = webdriver.Chrome(options=o)
    try:
        for run, name in pairs:
            shot(d, f'{REPO}/{run}', os.path.join(OUT, name))
    finally:
        d.quit()


if __name__ == '__main__':
    main()
