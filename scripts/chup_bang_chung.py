#!/usr/bin/env python3
"""Chụp ảnh bằng chứng cho từng bug từ báo cáo Newman HTML của lần chạy chính thức
→ evidence/bugs/23120031_BUG-NN_bang_chung_<ngày>.png.

Với mỗi bug lấy một test tiêu biểu. Script mở file reports/apiN_*.html bằng Chrome headless, tìm folder của test đó
(lần lặp đầu tiên có assertion [TL] hoặc [CC] của test đó fail), mở card của request đó rồi chỉ giữ lại tiêu đề folder và card đó:
Request Information (method, URL), Response Information (mã trạng thái), Request Headers, Request Body,
Response Headers, Response Body (cắt ở 900 px, ví dụ trang HTML stack trace dài) và bảng Test Information (assertion fail tô đỏ). Dòng chú thích ở đầu ảnh do
script thêm, ghi mã bug, test và file báo cáo nguồn. Nội dung báo cáo không bị sửa.

Dùng:  <python có selenium> scripts/chup_bang_chung.py 20261208 [BUG-NN ...]
"""
import base64, os, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'evidence', 'bugs')

# bug: (file báo cáo của lần chạy chính thức, test tiêu biểu)
BANG = {
    74: ('reports/api1_g1.html', 'TC-LOGIN-011'),
    75: ('reports/api1_g4.html', 'TC-LOGIN-097'),
    76: ('reports/api1_g4.html', 'TC-LOGIN-105'),
    77: ('reports/api1_g4.html', 'TC-LOGIN-109'),
    78: ('reports/api1_race.html', 'TC-LOGIN-116'),
    79: ('reports/api2_g1.html', 'TC-CHECKOUT-038'),
    80: ('reports/api2_g1.html', 'TC-CHECKOUT-028'),
    81: ('reports/api2_g4.html', 'TC-CHECKOUT-094'),
    82: ('reports/api2_sv.html', 'TC-CHECKOUT-096'),
    83: ('reports/api2_sv.html', 'TC-CHECKOUT-098'),
    84: ('reports/api3_g3.html', 'TC-STATUS-065'),
    85: ('reports/api3_race.html', 'TC-STATUS-103'),
}

ISOLATE = r"""
const [tid, caption] = arguments;
// card request fail đầu tiên (theo thứ tự lần lặp) của test tid
for (const head of document.querySelectorAll('[id^="folder-collapse-"] .card-header.bg-danger')) {
  const card = head.parentElement;
  // chỉ lấy card có assertion mức [TL] hoặc [CC] của test tid bị fail (assertion [SL] fail không phải bug)
  const failTLCC = [...card.querySelectorAll('tr')].some(tr => {
    const name = (tr.querySelector('td') || {}).textContent || '';
    return name.trim().startsWith(tid + ' B') && /\[(TL|CC)\]/.test(name)
      && [...tr.querySelectorAll('td.bg-danger')].some(td => td.textContent.trim() !== '0');
  });
  if (!failTLCC) continue;
  const folder = card.closest('[id^="folder-collapse-"]');
  const a = document.querySelector('[data-target="#' + folder.id + '"]').closest('.alert');
  card.querySelectorAll('.collapse').forEach(c => c.classList.add('show'));
  card.querySelectorAll('.dyn-height').forEach(d => { d.style.maxHeight = '900px'; d.style.overflow = 'hidden'; });
  const wrap = document.createElement('div');
  wrap.className = 'container-fluid pt-3';
  const cap = document.createElement('div');
  cap.className = 'alert alert-secondary';
  cap.style.fontSize = '15px';
  cap.textContent = caption + ' · ' + head.textContent.trim();
  wrap.append(cap, a.cloneNode(true), card);
  // báo cáo ẩn các lần lặp khác lần đang chọn (class iteration-N, style display:none); bỏ cả hai để card hiện ra
  [wrap, ...wrap.querySelectorAll('*')].forEach(el => [...el.classList]
    .filter(c => /^iteration-\d+$/.test(c)).forEach(c => el.classList.remove(c)));
  [wrap, ...wrap.querySelectorAll('*')].forEach(el => { if (el.style.display === 'none') el.style.display = ''; });
  // bảng Test Information dùng text-nowrap nên tràn ngang; cho chữ xuống dòng để thấy đủ cột Passed/Failed và lỗi
  const st = document.createElement('style');
  st.textContent = 'td, th { white-space: normal !important; word-break: break-word; } '
    + 'table, .dataTables_wrapper table { width: 100% !important; table-layout: auto; } '
    + '.card { min-width: 0; } .w-45 { width: 45% !important; } .w-55 { width: 55% !important; } '
    + 'pre, pre code { white-space: pre-wrap !important; word-break: break-word; max-width: 100%; }';
  document.head.append(st);
  wrap.querySelectorAll('.text-nowrap').forEach(el => el.classList.remove('text-nowrap'));
  document.body.innerHTML = '';
  document.body.append(wrap);
  return head.textContent.trim();
}
return null;
"""


def shot(d, bug, ngay):
    html, tid = BANG[bug]
    d.get('file://' + os.path.join(ROOT, html))
    for _ in range(40):
        if d.execute_script("return document.readyState === 'complete' && !!window.jQuery"):
            break
        time.sleep(0.5)
    time.sleep(1.5)
    caption = f'Bằng chứng BUG-{bug} · {tid} · {html} (lần chạy chính thức)'
    req = d.execute_script(ISOLATE, tid, caption)
    if not req:
        sys.exit(f'BUG-{bug}: không tìm thấy request fail của {tid} trong {html}')
    time.sleep(1)
    h = d.execute_script('return Math.min(document.documentElement.scrollHeight, 12000)')
    d.execute_cdp_cmd('Emulation.setDeviceMetricsOverride', {'width': 1280, 'height': h, 'deviceScaleFactor': 1, 'mobile': False})
    time.sleep(1)
    png = d.execute_cdp_cmd('Page.captureScreenshot', {'format': 'png', 'captureBeyondViewport': True})['data']
    d.execute_cdp_cmd('Emulation.clearDeviceMetricsOverride', {})
    path = os.path.join(OUT, f'23120031_BUG-{bug}_bang_chung_{ngay}.png')
    open(path, 'wb').write(base64.b64decode(png))
    print(f'{os.path.basename(path)}  {h}px  {tid}  {req}', flush=True)


def main():
    ngay = sys.argv[1]
    bugs = [int(a.replace('BUG-', '')) for a in sys.argv[2:]] or sorted(BANG)
    from selenium import webdriver   # import ở đây để scripts/so_lieu.py đọc được BANG mà không cần selenium
    os.makedirs(OUT, exist_ok=True)
    o = webdriver.ChromeOptions()
    o.add_argument('--headless=new'); o.add_argument('--window-size=1280,900'); o.add_argument('--lang=en-US')
    o.add_argument('--allow-file-access-from-files')
    d = webdriver.Chrome(options=o)
    try:
        for b in bugs:
            shot(d, b, ngay)
    finally:
        d.quit()


if __name__ == '__main__':
    main()
