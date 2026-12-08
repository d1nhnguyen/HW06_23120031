#!/usr/bin/env python3
"""Xuất PDF và đóng gói bài nộp HW06 (làm theo scripts/dong_goi.py của HW05).

    python3 scripts/dong_goi.py pdf     # xuất PDF cùng tên, cùng thư mục với bốn file Markdown chính
    python3 scripts/dong_goi.py zip     # dựng nop/ và file zip (chạy sau commit cuối, khi git_log.txt đã sinh lại)

PDF: pandoc (gfm -> html, nhúng ảnh) rồi Chrome headless in ra PDF. Trước khi chuyển, mọi liên kết tương đối
(không phải ảnh) được đổi thành link đầy đủ tới repo GitHub, vì PDF không mở được đường dẫn tương đối.

Zip: lấy mọi file git đang theo dõi ở HEAD, giữ nguyên cấu trúc thư mục, trừ các mục trong BO (file JSON của
Newman, báo cáo của lượt chạy thử và khảo sát, file .gitkeep). node_modules và .git không được git theo dõi nên
không bao giờ vào zip. Trong bản Markdown nằm trong zip, liên kết tới file không có trong zip được đổi thành link
GitHub. Chỉ khi zip vượt 20 MB thì ảnh PNG mới được giảm màu như HW05.
"""
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from fnmatch import fnmatch
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO_URL = "https://github.com/d1nhnguyen/HW06_23120031"
MSSV, DIEM = "23120031", "088"
ZIP_NAME = f"{MSSV}_HW06_AI_API_{DIEM}.zip"
NOP = ROOT / "nop"
LIMIT = 20_000_000   # 20 MB theo hệ thập phân, chặt hơn 20 MiB
PNG_COLORS = 128

MAIN_MD = ["README.md", "report/BAO_CAO.md", "ai/AI_Audit_Report.md", "ai/AI_Critique.md", "ci/README.md",
           "report/postman_features.md", "bugs/README.md", "skill-design/pseudocode.md", "ai/prompt_log.md"]

# (mẫu đường dẫn, lý do) – các file đang theo dõi nhưng không đưa vào zip
BO = [
    ("reports/*.json", "file JSON thô của Newman (số liệu đã tổng hợp trong reports/*_tong_hop.md, HTML có trong zip)"),
    ("reports/00_smoke.html", "lượt chạy thử smoke khi dựng repo, không thuộc lần chạy chính thức"),
    ("reports/api2_race_luot*.html", "khảo sát TC-CHECKOUT-095 ba lượt trước lần chạy chính thức"),
    ("reports/api2_race_tong_hop.md", "tổng hợp của khảo sát trên"),
    ("reports/api1_race_khao_sat.md", "khảo sát TC-LOGIN-116 chạy lặp"),
    ("*.gitkeep", "file giữ thư mục rỗng của git"),
]

LINK = re.compile(r"(!?)\[((?:[^\]\[]|\[[^\]]*\])*)\]\(([^)\s]+)\)")
FENCE = re.compile(r"^\s*(`{3,}|~{3,})")


def tracked():
    out = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    files = set(out.splitlines())
    dirs = {str(p) for f in files for p in Path(f).parents if str(p) != "."}
    return files, dirs


def rewrite_links(text, md_rel, keep, files, dirs, warn):
    """keep(rel_path, is_image) -> True nếu liên kết tương đối tới rel_path được giữ nguyên."""
    md_dir = Path(md_rel).parent
    out, fence = [], None

    def sub(m):
        bang, label, target = m.groups()
        if re.match(r"^[a-z][a-z0-9+.-]*:|^#|^/", target, re.I):
            return m.group(0)
        path, _, frag = target.partition("#")
        rel = os.path.normpath(str(md_dir / path)) if path else md_rel
        if rel.startswith(".."):
            warn.append(f"{md_rel}: liên kết ra ngoài repo: {target}")
            return m.group(0)
        if keep(rel, bool(bang)):
            return m.group(0)
        if rel in files:
            kind = "raw" if bang else "blob"
        elif rel in dirs:
            kind = "tree"
        else:
            warn.append(f"{md_rel}: đích không có trong repo trên GitHub: {target}")
            return m.group(0)
        url = f"{REPO_URL}/{kind}/main/{rel}" + (f"#{frag}" if frag else "")
        return f"{bang}[{label}]({url})"

    for line in text.splitlines(keepends=True):
        m = FENCE.match(line)
        if m:
            mark = m.group(1)
            if fence is None:
                fence = mark
            elif mark[0] == fence[0] and len(mark) >= len(fence):
                fence = None
            out.append(line)
            continue
        if fence is not None:
            out.append(line)
            continue
        spans = [s.span() for s in re.finditer(r"(`+)[^`\n]*?\1", line)]
        inside = lambda pos: any(a < pos < b for a, b in spans)
        out.append(LINK.sub(lambda m: m.group(0) if inside(m.start()) else sub(m), line))
    return "".join(out)


def shrink_images(text, md_dir, tmp):
    """Ảnh nhúng vào PDF: bản JPEG rộng tối đa 900 px; ảnh quá cao cắt thành nhiều khúc vừa trang giấy
    để chữ trong ảnh vẫn đọc được (chỉ cho PDF, file ảnh không đổi)."""
    from PIL import Image
    W, H = 900, 1170

    def sub(m):
        label, target = m.group(1), m.group(2)
        src = md_dir / target
        if re.match(r"^[a-z]+:", target) or not src.exists():
            return m.group(0)
        im = Image.open(src).convert("RGB")
        if im.width > W:
            im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
        stem = re.sub(r"[^A-Za-z0-9_.-]", "_", target)
        n = max(1, -(-im.height // H))
        parts = []
        for k in range(n):
            out = tmp / f"{stem}.{k + 1}.jpg"
            im.crop((0, k * H, im.width, min(im.height, (k + 1) * H))).save(out, "JPEG", quality=60, optimize=True)
            parts.append(f"![{label}" + (f" (phần {k + 1}/{n})" if n > 1 else "") + f"]({out})")
        return "\n\n".join(parts)

    # không đụng vào ảnh nằm trong khối code (prompt_log.md chép nguyên văn câu trả lời của AI)
    out, fence = [], None
    for line in text.splitlines(keepends=True):
        m = FENCE.match(line)
        if m:
            mark = m.group(1)
            if fence is None:
                fence = mark
            elif mark[0] == fence[0] and len(mark) >= len(fence):
                fence = None
            out.append(line)
            continue
        out.append(line if fence is not None else re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", sub, line))
    return "".join(out)


def build_pdf():
    files, dirs = tracked()
    css = ROOT / "scripts" / "pdf.css"
    warn = []
    for rel in MAIN_MD:
        src = ROOT / rel
        text = rewrite_links(src.read_text(encoding="utf-8"), rel,
                             lambda r, is_img: is_img and (ROOT / r).exists(), files, dirs, warn)
        title = next((l[2:].strip() for l in text.splitlines() if l.startswith("# ")), src.stem)
        # marker số liệu <!--n:key-->…<!--/n--> nằm trong ô bảng bị pandoc in nguyên văn (GitHub thì ẩn); bỏ marker, giữ số
        text = re.sub(r"<!--/?n(:\w+)?-->", "", text)
        with tempfile.TemporaryDirectory() as tmp:
            text = shrink_images(text, src.parent, Path(tmp))
            html = Path(tmp) / "doc.html"
            tmp_md = src.parent / f".{src.stem}.pdf_tmp.md"   # cùng thư mục để ảnh tương đối nhúng được
            tmp_md.write_text(text, encoding="utf-8")
            try:
                subprocess.run(["pandoc", tmp_md.name, "-f", "gfm", "-t", "html5", "-s", "--embed-resources",
                                "--no-highlight", "--css", str(css), "--metadata", f"pagetitle={title}",
                                "-o", str(html)], cwd=src.parent, check=True)
            finally:
                tmp_md.unlink()
            pdf = src.with_suffix(".pdf")
            subprocess.run(["google-chrome", "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                            f"--print-to-pdf={pdf}", f"file://{html}"], check=True,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            print(f"{pdf.relative_to(ROOT)}  {pdf.stat().st_size / 1024:.0f} KB")
    for w in warn:
        print("CẢNH BÁO:", w)


def bi_bo(rel):
    return next((ly for mau, ly in BO if fnmatch(rel, mau) or fnmatch(Path(rel).name, mau)), None)


def quantize_pngs():
    from PIL import Image
    import warnings
    warnings.simplefilter("ignore")
    n = 0
    for f in sorted(NOP.rglob("*.png")):
        q = Image.open(f).convert("RGB").quantize(colors=PNG_COLORS, method=Image.Quantize.MEDIANCUT,
                                                   dither=Image.Dither.NONE)
        q.save(f, "PNG", optimize=True)
        n += 1
    return n


def stage(quantize):
    files, dirs = tracked()
    if NOP.exists():
        shutil.rmtree(NOP)
    NOP.mkdir()
    bo = {}
    for rel in sorted(files):
        ly = bi_bo(rel)
        if ly:
            bo.setdefault(ly, []).append(rel)
            continue
        dst = NOP / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / rel, dst)
    n_png = quantize_pngs() if quantize else 0

    (NOP / "LINK_REPO.txt").write_text(
        f"Repo GitHub (public): {REPO_URL}\n"
        "Issue của SUT (nhãn HW06): https://github.com/d1nhnguyen/eshop-sut/issues?q=label%3AHW06\n"
        f"CI (GitHub Actions): {REPO_URL}/actions\n"
        "Video demo: không có.\n", encoding="utf-8")

    note = [
        f"Bài nộp HW06 - AI-assisted API Testing - MSSV {MSSV}",
        "",
        f"Zip này dựng bằng scripts/dong_goi.py từ repo {REPO_URL} (nhánh main), giữ nguyên cấu trúc thư mục",
        "của repo. Nội dung là mọi file git theo dõi ở commit cuối, trừ các phần ở mục 1.",
        "",
        "1. Phần có trong repo nhưng không đưa vào zip (trong các file Markdown, liên kết tới chúng đã đổi thành link GitHub)",
    ]
    for ly, rels in bo.items():
        note.append(f"   - {ly}: {len(rels)} file")
        note += [f"       {REPO_URL}/blob/main/{r}" for r in rels]
    note += [
        "   - node_modules/ và .git/: không đưa vào; cài lại bằng npm install, lịch sử commit ở git_log.txt.",
        "",
        "2. Ảnh PNG",
        (f"   {n_png} ảnh PNG trong zip là bản giảm còn {PNG_COLORS} màu để zip nhỏ hơn 20 MB; tên file và kích thước"
         f" không đổi. Ảnh gốc ở {REPO_URL}/tree/main/evidence") if quantize else
        "   Ảnh PNG giữ nguyên bản gốc, không giảm màu (zip đã dưới 20 MB).",
        "",
        "3. PDF",
        "   Các file Markdown chính có bản PDF cùng tên, cùng thư mục: " + ", ".join(m[:-3] for m in MAIN_MD) + ".",
        "   Trong PDF, liên kết tới file của repo trỏ về GitHub; ảnh trong PDF là bản JPEG thu nhỏ, ảnh quá cao được",
        "   cắt thành nhiều khúc vừa trang.",
        "",
        "4. Link repo: LINK_REPO.txt",
        "",
    ]
    (NOP / "GHI_CHU_DONG_GOI.txt").write_text("\n".join(note), encoding="utf-8")

    warn, n_abs = [], 0
    for md in sorted(NOP.rglob("*.md")):
        rel = str(md.relative_to(NOP))
        old = md.read_text(encoding="utf-8")
        new = rewrite_links(old, rel, lambda r, is_img: (NOP / r).exists(), files, dirs, warn)
        if new != old:
            n_abs += 1
            md.write_text(new, encoding="utf-8")
    return warn, n_abs, bo


def make_zip():
    out = ROOT / ZIP_NAME
    if out.exists():
        out.unlink()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in sorted(NOP.rglob("*")):
            if p.is_file():
                z.write(p, str(p.relative_to(NOP)))
    return out


def build_zip():
    for rel in MAIN_MD:
        if not (ROOT / rel).with_suffix(".pdf").exists():
            sys.exit(f"chưa có PDF của {rel}; chạy 'pdf' trước")
    if subprocess.run(["git", "status", "--porcelain", "--untracked-files=no"], cwd=ROOT,
                      capture_output=True, text=True).stdout.strip():
        print("CẢNH BÁO: còn thay đổi chưa commit; zip lấy nội dung file hiện có trên đĩa")
    warn, n_abs, bo = stage(quantize=False)
    out = make_zip()
    if out.stat().st_size >= LIMIT:
        print(f"zip {out.stat().st_size / 1e6:.2f} MB vượt 20 MB, giảm màu ảnh PNG")
        warn, n_abs, bo = stage(quantize=True)
        out = make_zip()
    size = out.stat().st_size
    print(f"{out.name}: {size} byte = {size / 1e6:.2f} MB = {size / 1048576:.2f} MiB "
          f"({'đạt' if size < LIMIT else 'VƯỢT'} giới hạn 20 MB)")
    print(f"số file Markdown có liên kết được đổi sang link GitHub: {n_abs}")
    for ly, rels in bo.items():
        print(f"bỏ {len(rels)} file: {ly}")
    for w in warn:
        print("CẢNH BÁO:", w)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    {"pdf": build_pdf, "zip": build_zip}.get(cmd, lambda: sys.exit(__doc__))()
