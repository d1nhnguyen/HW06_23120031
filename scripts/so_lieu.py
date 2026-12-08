#!/usr/bin/env python3
"""Số liệu của hồ sơ nộp bài HW06, tính bằng script từ file trong repo, không gõ tay.

Nguồn:
- testcases/api{1,2,3}_*.csv            test case (19 cột), lượt sinh lấy từ cột "Mã tạm", nhãn audit, người thêm
- testcases/raw/*_G{1..4}_v1.md          số test AI sinh ở bản thô (trước khi loại trùng)
- reports/apiN_tong_hop.md               trạng thái từng test của lần chạy chính thức (do scripts/tong_hop.js sinh
                                         từ file JSON của Newman); danh sách file JSON ở dòng "Nguồn:"
- reports/apiN_*.json                    thống kê request và assertion của Newman
- postman/data/known_bugs.json           test Failed → số issue (do scripts/sinh_known_bugs.js sinh)
- bugs/00_danh_sach.md                   bảng bug mới và bảng issue đã có được gặp lại
- spec/00_oracle.md                      bảng quyết định oracle (mục 5)

Dùng:
    python3 scripts/so_lieu.py            # điền lại mọi khối <!-- so_lieu:TÊN --> … <!-- /so_lieu:TÊN -->
    python3 scripts/so_lieu.py --kiem     # chỉ kiểm, thoát 1 nếu có khối chưa khớp số liệu hiện tại

Khối được điền nằm trong README.md, report/BAO_CAO.md, bugs/README.md. Văn bản ngoài khối không bị đụng tới.
Số liệu nằm giữa câu dùng dạng <!--n:KHÓA-->giá trị<!--/n-->.
"""
import argparse
import csv
import json
import re
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from chup_bang_chung import BANG as BANG_CHUNG  # bug -> (báo cáo Newman, test tiêu biểu)

ROOT = Path(__file__).resolve().parent.parent
REPO_ISSUE = "https://github.com/d1nhnguyen/eshop-sut/issues"

APIS = [
    {"key": "api1", "ma": "API-1", "endpoint": "POST /api/login", "fr": "FR-02", "prefix": "TC-LOGIN",
     "csv": "testcases/api1_login.csv", "raw": "testcases/raw/api1_login_G{}_v1.md",
     "tong_hop": "reports/api1_tong_hop.md", "sheet": "API-1 Login"},
    {"key": "api2", "ma": "API-2", "endpoint": "POST /api/checkout", "fr": "FR-08", "prefix": "TC-CHECKOUT",
     "csv": "testcases/api2_checkout.csv", "raw": "testcases/raw/api2_checkout_G{}_v1.md",
     "tong_hop": "reports/api2_tong_hop.md", "sheet": "API-2 Checkout"},
    {"key": "api3", "ma": "API-3", "endpoint": "PUT /api/admin/orders/:id/status", "fr": "FR-18, FR-10",
     "prefix": "TC-STATUS", "csv": "testcases/api3_status.csv", "raw": "testcases/raw/api3_status_G{}_v1.md",
     "tong_hop": "reports/api3_tong_hop.md", "sheet": "API-3 Status"},
]
LUOT = ["G1", "G2", "G3", "G4", "SV"]
TEN_LUOT = {"G1": "G1 phân hoạch, giá trị biên", "G2": "G2 chuyển trạng thái", "G3": "G3 bảo mật",
            "G4": "G4 schema, xử lý lỗi", "SV": "SV sinh viên thêm"}
TRANG_THAI = ["Passed", "Passed, có đề xuất", "Failed", "Blocked"]
NHAN = ["VALID", "INCOMPLETE", "INVALID"]
MUC = ["SETUP", "TL", "CC", "SL", "INFO"]
FILES = ["README.md", "report/BAO_CAO.md", "bugs/README.md", "ai/AI_Audit_Report.md"]


def _read(rel):
    return (ROOT / rel).read_text(encoding="utf-8")


# ---------------------------------------------------------------- đọc nguồn

def doc_csv(api):
    rows = list(csv.DictReader((ROOT / api["csv"]).open(encoding="utf-8")))
    for r in rows:
        m = re.match(r"TC-[A-Z]+-(G\d|SV)-\d+$", r["Mã tạm"])
        if not m:
            raise SystemExit(f"{api['csv']}: không đọc được lượt từ Mã tạm {r['Mã tạm']!r} ({r['TC ID']})")
        r["Lượt"] = m.group(1)
    return rows


def dem_ban_tho(api):
    """Số test ở bản thô của từng lượt G1..G4 (dòng bảng bắt đầu bằng số thứ tự rồi mã tạm)."""
    out = {}
    for g in range(1, 5):
        t = _read(api["raw"].format(g))
        out[f"G{g}"] = len(set(re.findall(r"^\|\s*\d+\s*\|\s*(TC-[A-Z]+-G\d-\d+)", t, re.M)))
    return out


def doc_trang_thai(api):
    """Trạng thái từng test và danh sách file JSON, từ bảng "Trạng thái | Số test | Test" của apiN_tong_hop.md."""
    t = _read(api["tong_hop"])
    nguon = re.search(r"^Nguồn: (.+)$", t, re.M).group(1).split(", ")
    st = {}
    for name in TRANG_THAI:
        m = re.search(rf"^\| {re.escape(name)} \| (\d+) \| ([^|]*)\|", t, re.M)
        so = [s.strip() for s in m.group(2).split(",") if s.strip()]
        if len(so) != int(m.group(1)):
            raise SystemExit(f"{api['tong_hop']}: dòng {name} ghi {m.group(1)} test nhưng liệt kê {len(so)}")
        for s in so:
            st[f"{api['prefix']}-{s}"] = name
    return st, nguon


TEN_ASSERTION = re.compile(r"^TC-[A-Z]+-\d+ B\d+ \[(SETUP|TL|CC|SL|INFO)\] ")


def doc_chay_lap(api):
    """Test chạy lặp: mã TC → (số lần Failed, số lần chạy), từ bảng "Lần | Trạng thái" của apiN_tong_hop.md."""
    t = _read(api["tong_hop"])
    if "## Test chạy lặp" not in t:
        return {}
    phan = t.split("## Test chạy lặp")[1].split("\n## ")[0]
    out = {}
    for khoi_tc in re.split(r"^### ", phan, flags=re.M)[1:]:
        tc = khoi_tc.split()[0]
        lan = re.findall(r"^\| \d+ \| ([^|]+?) \|", khoi_tc, re.M)
        out[tc] = (sum(x == "Failed" for x in lan), len(lan))
    return out


def thong_ke_newman(nguon):
    """Thống kê của Newman cộng qua các file, và số assertion theo mức đọc từ tên assertion.
    Như scripts/ket_qua.js: execution bị reporter ghi lặp (request có pm.sendRequest) chỉ tính một lần."""
    tong, muc, muc_fail = Counter(), Counter(), Counter()
    for f in nguon:
        run = json.loads(_read(f))["run"]
        s = run["stats"]
        tong["request"] += s["requests"]["total"]
        tong["assertion"] += s["assertions"]["total"]
        tong["assertion_fail"] += s["assertions"]["failed"]
        seen = set()
        for ex in run["executions"]:
            cur = ex.get("cursor") or {}
            key = (cur.get("ref"), cur.get("position"), cur.get("iteration"), cur.get("httpRequestId"))
            if ex.get("cursor") and key in seen:
                continue
            seen.add(key)
            for a in ex.get("assertions") or []:
                m = TEN_ASSERTION.match(a["assertion"])
                lv = m.group(1) if m else "khác"
                muc[lv] += 1
                if a.get("error"):
                    muc_fail[lv] += 1
    return tong, muc, muc_fail


def doc_known_bugs():
    return json.loads(_read("postman/data/known_bugs.json"))["tests"]


def doc_bug_moi():
    """Các dòng của bảng "1. Bug mới" trong bugs/00_danh_sach.md, theo thứ tự, kèm API của mục chứa nó."""
    t = _read("bugs/00_danh_sach.md")
    out = []
    for phan in re.split(r"^# Danh sách bug của ", t, flags=re.M)[1:]:
        ma_api = phan.split()[0]
        bang = phan.split("## 1. Bug mới")[1].split("\n## ")[0]
        for line in bang.splitlines():
            if not line.startswith("| BUG-"):
                continue
            c = [x.strip() for x in line.strip().strip("|").split("|")]
            so = int(re.search(r"\[#(\d+)\]", c[6]).group(1))
            out.append({"ma": c[0], "tieu_de": c[1].strip("`"), "muc_can_cu": c[3], "nghiem_trong": c[4],
                        "issue": so, "api": ma_api, "nhap": f"issues/{c[0]}.md"})
    return out


def doc_issue_da_co():
    """Issue đã có trên GitHub trước HW06 được gặp lại: bảng "2. Bug đã có issue …" của từng API."""
    t = _read("bugs/00_danh_sach.md")
    out = []
    for phan in re.split(r"^# Danh sách bug của ", t, flags=re.M)[1:]:
        ma_api = phan.split()[0]
        bang = re.split(r"^## 2\. ", phan, flags=re.M)[1].split("\n## ")[0]
        for line in bang.splitlines():
            if not re.match(r"^\| #\d+ `", line):
                continue
            c = [x.strip() for x in line.strip().strip("|").split("|")]
            so = [int(x) for x in re.findall(r"#(\d+) `", c[0])]
            out.append({"api": ma_api, "issue": so, "nhan": c[0], "tieu_de": c[1], "gap_lai": c[2]})
    return out


def doc_oracle():
    t = _read("spec/00_oracle.md")
    sec5 = t.split("## 5. ")[1].split("## 6. ")[0]
    rows = re.findall(r"^\| ([CLKS])-(\d\d) +\| *([^|]+?) *\|(.*)$", sec5, re.M)
    out = []
    for nhom, so, loai, rest in rows:
        muc_cell = rest.rstrip().rstrip("|").split("|")[-1]
        muc = [k for k, w in (("TL", "**Tài liệu"), ("CC", "**Chuẩn chung"), ("SL", "**Suy luận"),
                              ("NA", "Không áp dụng")) if w in muc_cell]
        out.append({"ma": f"{nhom}-{so}", "nhom": nhom, "loai": loai, "muc": muc})
    return out


def doc_commit():
    """(hash, ngày, message) của mọi commit, cũ trước."""
    out = subprocess.run(["git", "log", "--reverse", "--format=%h%x09%ad%x09%s", "--date=format:%d/%m/%Y"],
                         cwd=ROOT, capture_output=True, text=True, check=True).stdout
    return [tuple(line.split("\t", 2)) for line in out.splitlines()]


# ---------------------------------------------------------------- tổng hợp

def nhan_issue(so, bug_theo_issue):
    b = bug_theo_issue.get(so)
    return f"{b['ma']} (#{so})" if b else f"#{so}"


def tong_hop():
    kb = doc_known_bugs()
    bugs = doc_bug_moi()
    bug_theo_issue = {b["issue"]: b for b in bugs}
    d = {"apis": [], "bugs": bugs, "bug_theo_issue": bug_theo_issue, "known": kb,
         "issue_da_co": doc_issue_da_co(), "oracle": doc_oracle()}
    tat_ca = {}
    for api in APIS:
        rows = doc_csv(api)
        st, nguon = doc_trang_thai(api)
        ids = [r["TC ID"] for r in rows]
        if set(ids) != set(st):
            raise SystemExit(f"{api['ma']}: CSV và {api['tong_hop']} lệch nhau: "
                             f"{sorted(set(ids) ^ set(st))[:10]}")
        for r in rows:
            r["Kết quả"] = st[r["TC ID"]]
            r["Bug/Issue"] = ", ".join(nhan_issue(i, bug_theo_issue) for i in kb.get(r["TC ID"], []))
            if r["Kết quả"] in ("Failed", "Blocked") and not r["Bug/Issue"]:
                raise SystemExit(f"{r['TC ID']} {r['Kết quả']} nhưng không có trong known_bugs.json")
            tat_ca[r["TC ID"]] = r
        tho = dem_ban_tho(api)
        newman, muc, muc_fail = thong_ke_newman(nguon)
        a = {**api, "rows": rows, "nguon": nguon, "newman": newman, "muc": muc, "muc_fail": muc_fail,
             "ban_tho": tho}
        a["ai_tho"] = sum(tho.values())
        a["ai"] = sum(r["Người thêm"] == "AI" for r in rows)
        a["sv"] = sum(r["Người thêm"] == "SV" for r in rows)
        a["loai_trung"] = a["ai_tho"] - a["ai"]
        a["tong"] = len(rows)
        a["chay_lap"] = doc_chay_lap(api)
        a["tt"] = Counter(r["Kết quả"] for r in rows)
        a["tt_luot"] = {g: Counter(r["Kết quả"] for r in rows if r["Lượt"] == g) for g in LUOT}
        a["nhan"] = Counter(r["Nhãn audit"] for r in rows if r["Người thêm"] == "AI")
        a["nhan_luot"] = {g: Counter(r["Nhãn audit"] for r in rows if r["Lượt"] == g) for g in LUOT}
        a["bug_moi"] = [b for b in bugs if b["api"] == api["ma"]]
        issue_api = Counter(i for tc, iss in kb.items() if tc.startswith(api["prefix"] + "-") for i in iss)
        a["issue_api"] = issue_api
        a["issue_cu"] = sorted(i for i in issue_api if i not in bug_theo_issue)
        a["bug_moi_khac_api"] = sorted(i for i in issue_api if i in bug_theo_issue
                                       and bug_theo_issue[i]["api"] != api["ma"])
        d["apis"].append(a)
    d["tc"] = tat_ca
    for b in bugs:
        tests = sorted(tc for tc, iss in kb.items() if b["issue"] in iss)
        b["tests"] = tests
        b["test_sv"] = [tc for tc in tests if tat_ca[tc]["Người thêm"] == "SV"]
    d["issue_cu"] = sorted({i for a in d["apis"] for i in a["issue_cu"]})
    d["commit"] = doc_commit()
    return d


# ---------------------------------------------------------------- Markdown

def bang(header, rows):
    out = ["| " + " | ".join(header) + " |", "|" + "|".join("---" for _ in header) + "|"]
    out += ["| " + " | ".join(str(c) for c in r) + " |" for r in rows]
    return "\n".join(out)


def rut_gon(ids, prefix):
    """TC-LOGIN-011, 012, 013 → 011–013 (dãy liên tiếp gộp lại)."""
    so = sorted(int(i.rsplit("-", 1)[1]) for i in ids)
    out, i = [], 0
    while i < len(so):
        j = i
        while j + 1 < len(so) and so[j + 1] == so[j] + 1:
            j += 1
        out.append(f"{so[i]:03d}" if i == j else f"{so[i]:03d}–{so[j]:03d}" if j > i + 1
                   else f"{so[i]:03d}, {so[j]:03d}")
        i = j + 1
    return f"{prefix}-" + ", ".join(out)


def test_theo_api(ids):
    nhom = defaultdict(list)
    for t in ids:
        nhom[t.rsplit("-", 1)[0]].append(t)
    return "; ".join(rut_gon(v, k) for k, v in nhom.items())


def khoi(d, link_bug="bugs/issues"):
    """Mọi khối Markdown, theo tên. link_bug: đường dẫn tới thư mục nháp, tính từ file chứa khối."""
    A = d["apis"]
    tong = lambda f: sum(f(a) for a in A)  # noqa: E731
    k = {}

    # Bảng tóm tắt của README
    rows = []
    for a in A:
        rows.append([f"{a['ma']} `{a['endpoint']}`", a["ai_tho"], a["ai"], a["sv"], a["tong"],
                     a["tt"]["Passed"], a["tt"]["Passed, có đề xuất"], a["tt"]["Failed"], a["tt"]["Blocked"],
                     len(a["bug_moi"]), len(a["issue_cu"])])
    rows.append(["**Tổng (3 API)**", f"**{tong(lambda a: a['ai_tho'])}**", f"**{tong(lambda a: a['ai'])}**",
                 f"**{tong(lambda a: a['sv'])}**", f"**{tong(lambda a: a['tong'])}**",
                 f"**{tong(lambda a: a['tt']['Passed'])}**", f"**{tong(lambda a: a['tt']['Passed, có đề xuất'])}**",
                 f"**{tong(lambda a: a['tt']['Failed'])}**", f"**{tong(lambda a: a['tt']['Blocked'])}**",
                 f"**{len(d['bugs'])}**", f"**{len(d['issue_cu'])}**"])
    k["tom_tat"] = bang(["API", "AI sinh (bản thô)", "AI, sau khi loại trùng", "Sinh viên thêm", "Đã chạy",
                         "Passed", "Passed, có đề xuất", "Failed", "Blocked", "Bug mới", "Issue có từ trước gặp lại"],
                        rows)

    # Generate
    rows = []
    for a in A:
        rows.append([a["ma"]] + [a["ban_tho"][f"G{g}"] for g in range(1, 5)]
                    + [a["ai_tho"], a["loai_trung"], a["ai"]])
    k["generate"] = bang(["API", "G1", "G2", "G3", "G4", "Bản thô", "Loại vì trùng", "Còn lại"], rows)

    # Audit
    rows = []
    for a in A:
        rows.append([a["ma"]] + [a["nhan"][n] for n in NHAN] + [a["ai"]])
    rows.append(["**Tổng**"] + [f"**{tong(lambda a, n=n: a['nhan'][n])}**" for n in NHAN]
                + [f"**{tong(lambda a: a['ai'])}**"])
    k["audit"] = bang(["API", "VALID", "INCOMPLETE", "INVALID", "Test của AI"], rows)

    # Execute theo API × lượt
    for a in A:
        rows = []
        for g in LUOT:
            c = a["tt_luot"][g]
            rows.append([TEN_LUOT[g], sum(c.values())] + [c[s] for s in TRANG_THAI])
        rows.append(["**Tổng**", f"**{a['tong']}**"] + [f"**{a['tt'][s]}**" for s in TRANG_THAI])
        k[f"execute_{a['key']}"] = bang(["Lượt", "Số test"] + TRANG_THAI, rows) + (
            f"\n\nNewman ({len(a['nguon'])} file JSON): {a['newman']['request']} request (kể cả request phụ "
            f"của `pm.sendRequest`), {a['newman']['assertion']} assertion, {a['newman']['assertion_fail']} "
            "assertion fail.")
    rows = []
    for a in A:
        rows.append([a["ma"], a["tong"]] + [a["tt"][s] for s in TRANG_THAI]
                    + [a["newman"]["request"], a["newman"]["assertion"], a["newman"]["assertion_fail"]])
    rows.append(["**Tổng**", f"**{tong(lambda a: a['tong'])}**"]
                + [f"**{tong(lambda a, s=s: a['tt'][s])}**" for s in TRANG_THAI]
                + [f"**{tong(lambda a, x=x: a['newman'][x])}**" for x in ("request", "assertion", "assertion_fail")])
    k["execute_tong"] = bang(["API", "Số test"] + TRANG_THAI + ["Request", "Assertion", "Assertion fail"], rows)

    # Test của sinh viên (Extend) và commit theo bước, từng API
    for a in A:
        rows = [[r["TC ID"], r["TC Title"].replace("|", "\\|"), r["Kết quả"], r["Bug/Issue"] or "—"]
                for r in a["rows"] if r["Người thêm"] == "SV"]
        k[f"extend_{a['key']}"] = bang(["Test", "Tiêu đề", "Kết quả", "Bug/Issue"], rows)
        rows = []
        for buoc in ("generate", "audit", "extend", "execute"):
            cs = [c for c in d["commit"] if c[2].startswith(f"[{a['ma']}][{buoc}]")]
            rows.append([buoc.capitalize(), "<br>".join(f"`{h}` {m}" for h, _, m in cs)])
        cs = [c for c in d["commit"] if c[2].startswith("[bugs]") and (a["ma"] in c[2] or c[2].startswith("[bugs] Tạo"))]
        rows.append(["Bugs", "<br>".join(f"`{h}` {m}" for h, _, m in cs)])
        k[f"commit_{a['key']}"] = bang(["Bước", "Commit"], rows)

    # Assertion theo mức trong lần chạy chính thức (đọc từ JSON của Newman)
    rows = []
    for a in A:
        rows.append([a["ma"]] + [f"{a['muc'][m]} / {a['muc_fail'][m]}" for m in MUC]
                    + [f"{sum(a['muc'].values())} / {sum(a['muc_fail'].values())}"])
    rows.append(["**Tổng**"] + [f"**{tong(lambda a, m=m: a['muc'][m])} / {tong(lambda a, m=m: a['muc_fail'][m])}**"
                                for m in MUC]
                + [f"**{tong(lambda a: sum(a['muc'].values()))} / {tong(lambda a: sum(a['muc_fail'].values()))}**"])
    k["muc_assertion"] = bang(["API", "[SETUP]", "[TL]", "[CC]", "[SL]", "[INFO]", "Cộng"], rows)

    # Bảng oracle
    o = d["oracle"]
    ten_nhom = {"C": "Chung (C)", "L": "API-1 Login (L)", "K": "API-2 Checkout (K)", "S": "API-3 Status (S)"}
    rows = []
    for n in "CLKS":
        x = [r for r in o if r["nhom"] == n]
        rows.append([ten_nhom[n], len(x), sum("TL" in r["muc"] for r in x), sum("CC" in r["muc"] for r in x),
                     sum("SL" in r["muc"] for r in x), sum(r["muc"] == ["SL"] for r in x),
                     sum(r["muc"] == ["NA"] for r in x)])
    rows.append(["**Tổng**", f"**{len(o)}**"] + [f"**{v}**" for v in (
        sum("TL" in r["muc"] for r in o), sum("CC" in r["muc"] for r in o), sum("SL" in r["muc"] for r in o),
        sum(r["muc"] == ["SL"] for r in o), sum(r["muc"] == ["NA"] for r in o))])
    k["oracle"] = bang(["Nhóm", "Quyết định", "Có phần Tài liệu", "Có phần Chuẩn chung", "Có phần Suy luận",
                        "Chỉ Suy luận", "Không áp dụng"], rows)

    # Bug mới
    rows = []
    for b in d["bugs"]:
        sv = ", ".join(b["test_sv"]) if b["test_sv"] else "Không"
        rows.append([f"[{b['ma']}]({link_bug}/{b['ma']}.md)", f"[#{b['issue']}]({REPO_ISSUE}/{b['issue']})",
                     b["api"], b["nghiem_trong"], b["muc_can_cu"], f"{test_theo_api(b['tests'])} ({len(b['tests'])})",
                     f"**{sv}**" if b["test_sv"] else sv])
    k["bug_moi"] = bang(["Mã", "Issue", "Soạn ở mục", "Mức nghiêm trọng", "Mức căn cứ", "Test Failed gắn với bug (số test)",
                         "Test của sinh viên"], rows)

    rows = []
    for a in A:
        rows.append([a["ma"], len(a["bug_moi"]), ", ".join(b["ma"] for b in a["bug_moi"]),
                     ", ".join(f"#{i}" for i in a["issue_cu"]),
                     ", ".join(nhan_issue(i, d["bug_theo_issue"]) for i in a["bug_moi_khac_api"]) or "—"])
    k["bug_theo_api"] = bang(["API", "Bug mới", "Mã", "Issue có từ trước gặp lại (qua test Failed)",
                              "Bug mới của API khác gặp lại"], rows)

    # Ảnh bằng chứng (evidence/bugs) và ảnh chụp từng issue (đường dẫn tính từ bugs/README.md)
    phan = []
    for b in d["bugs"]:
        anh = sorted((ROOT / "evidence" / "issues").glob(f"23120031_{b['ma']}_issue_*.png"))
        if len(anh) != 1:
            raise SystemExit(f"{b['ma']}: cần đúng một ảnh trong evidence/issues/, có {len(anh)}")
        so = int(b['ma'].split('-')[1])
        html, tc = BANG_CHUNG[so]
        bc = sorted((ROOT / "evidence" / "bugs").glob(f"23120031_{b['ma']}_bang_chung_*.png"))
        if len(bc) != 1:
            raise SystemExit(f"{b['ma']}: cần đúng một ảnh trong evidence/bugs/, có {len(bc)}")
        phan.append(f"### {b['ma']} · [#{b['issue']}]({REPO_ISSUE}/{b['issue']})\n\n"
                    f"{b['tieu_de'].replace('[', chr(92) + '[').replace('<', '&lt;')}\n\n"
                    f"Ảnh bằng chứng: báo cáo Newman [`{html}`](../{html}) của lần chạy chính thức, test {tc} "
                    f"(request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.\n\n"
                    f"![{b['ma']}, bằng chứng từ báo cáo Newman, {tc}](../evidence/bugs/{bc[0].name})\n\n"
                    f"Ảnh trang issue:\n\n"
                    f"![{b['ma']}, issue #{b['issue']}](../evidence/issues/{anh[0].name})")
    k["anh_issue"] = "\n\n".join(phan)

    # Issue đã có được gặp lại
    rows = []
    for r in d["issue_da_co"]:
        n = sum(1 for tc, iss in d["known"].items() if set(iss) & set(r["issue"]))
        rows.append([r["nhan"], r["api"], r["tieu_de"], n])
    k["issue_da_co"] = bang(["Issue", "API gặp lại", "Tiêu đề (rút gọn)", "Test Failed gắn với issue"], rows)

    # Excel summary: số liệu inline
    n = {}
    n["so_api"] = len(A)
    n["tong_test"] = tong(lambda a: a["tong"])
    n["ai_tho"] = tong(lambda a: a["ai_tho"])
    n["ai"] = tong(lambda a: a["ai"])
    n["sv"] = tong(lambda a: a["sv"])
    n["loai_trung"] = tong(lambda a: a["loai_trung"])
    for s, key in zip(TRANG_THAI, ("passed", "de_xuat", "failed", "blocked")):
        n[key] = tong(lambda a, s=s: a["tt"][s])
    n["bug_moi"] = len(d["bugs"])
    n["issue_cu"] = len(d["issue_cu"])
    n["bug_sv"] = sum(bool(b["test_sv"]) for b in d["bugs"])
    n["oracle"] = len(o)
    n["known_bugs"] = len(d["known"])
    for a in A:
        for x in ("tong", "ai", "ai_tho", "sv", "loai_trung"):
            n[f"{a['key']}_{x}"] = a[x]
        for s, key in zip(TRANG_THAI, ("passed", "de_xuat", "failed", "blocked")):
            n[f"{a['key']}_{key}"] = a["tt"][s]
        for nh in NHAN:
            n[f"{a['key']}_{nh.lower()}"] = a["nhan"][nh]
        n[f"{a['key']}_bug_moi"] = len(a["bug_moi"])
        for x in ("request", "assertion", "assertion_fail"):
            n[f"{a['key']}_{x}"] = a["newman"][x]
        for tc, (f, tot) in a["chay_lap"].items():
            n["lap_" + tc.rsplit("-", 1)[1] + "_" + a["key"]] = f"{f}/{tot}"
    n["assertion"] = tong(lambda a: a["newman"]["assertion"])
    n["assertion_fail"] = tong(lambda a: a["newman"]["assertion_fail"])
    n["request"] = tong(lambda a: a["newman"]["request"])
    n["oracle_sl"] = sum("SL" in r["muc"] for r in o)
    n["oracle_chi_sl"] = sum(r["muc"] == ["SL"] for r in o)
    n["de_xuat_tl_cc_fail"] = tong(lambda a: a["muc_fail"]["TL"] + a["muc_fail"]["CC"])

    # AI Audit Report (template AI-02): nhãn của từng lượt G1..G4 suy từ nhãn các test của lượt đó.
    # Lượt có test INVALID hoặc INCOMPLETE thì cả lượt là INCOMPLETE (dùng được sau khi sửa);
    # INVALID chỉ khi mọi test của lượt bị loại.
    for a in A:
        for g in LUOT[:4]:
            c = a["nhan_luot"][g]
            so = sum(c[x] for x in NHAN)
            nhan = "VALID" if c["VALID"] == so else ("INVALID" if c["INVALID"] == so else "INCOMPLETE")
            n[f"nhan_{a['key']}_{g}"] = nhan
            n[f"dem_{a['key']}_{g}"] = f"{c['VALID']} VALID · {c['INCOMPLETE']} INCOMPLETE · {c['INVALID']} INVALID"
            n[f"tho_{a['key']}_{g}"] = a["ban_tho"][g]
            n[f"sau_gop_{a['key']}_{g}"] = so
    tong_ai = tong(lambda a: a["ai"])
    for nh in NHAN:
        n[f"audit_{nh.lower()}"] = tong(lambda a, nh=nh: a["nhan"][nh])
    n["audit_sua"] = n["audit_incomplete"] + n["audit_invalid"]
    pt = lambda x, t: f"{100 * x / t:.1f}".replace(".", ",") + " %"  # noqa: E731
    k["do_chinh_xac"] = bang(["Chỉ số", "Số test", "Tỉ lệ"], [
        ["Tổng số test do AI sinh đã audit (sau khi loại trùng)", tong_ai, "100 %"],
        ["VALID (đúng, giữ nguyên)", n["audit_valid"], pt(n["audit_valid"], tong_ai)],
        ["INVALID (sai, phải viết lại phần kết quả mong đợi)", n["audit_invalid"], pt(n["audit_invalid"], tong_ai)],
        ["INCOMPLETE (dùng được sau khi sửa)", n["audit_incomplete"], pt(n["audit_incomplete"], tong_ai)],
    ])
    return k, n


def dem_artifact(text):
    """Đếm nhãn in đậm ở cột (3) của bảng audit theo artifact (các dòng "| A01 | …") trong AI_Audit_Report.md."""
    c, so = Counter(), 0
    for line in text.splitlines():
        if not re.match(r"^\| A\d\d \|", line):
            continue
        so += 1
        o = INLINE.sub(lambda m: m.group(3), line.split(" | ")[4])
        nh = re.findall(r"\*\*(VALID|INVALID|INCOMPLETE)\*\*", o)   # nhãn in đậm; dòng đếm bên dưới không tính
        if len(set(nh)) != 1:
            raise SystemExit(f"AI_Audit_Report.md: dòng artifact không có đúng một nhãn: {line[:60]}")
        c[nh[0]] += 1
    pt = lambda x: f"{100 * x / so:.1f}".replace(".", ",") + " %"  # noqa: E731
    return bang(["Chỉ số", "Số artifact", "Tỉ lệ"], [
        ["Tổng số artifact do AI sinh đã audit", so, "100 %"],
        ["VALID (đúng, giữ nguyên)", c["VALID"], pt(c["VALID"])],
        ["INVALID (sai, bị loại)", c["INVALID"], pt(c["INVALID"])],
        ["INCOMPLETE (dùng được sau khi sửa)", c["INCOMPLETE"], pt(c["INCOMPLETE"])],
    ])


BLOCK = re.compile(r"(<!-- so_lieu:(\w+) -->)(.*?)(<!-- /so_lieu:\2 -->)", re.S)
INLINE = re.compile(r"(<!--n:(\w+)-->)(.*?)(<!--/n-->)")


def dien(text, k, n, rel):
    thieu = []

    def sub_block(m):
        if m.group(2) not in k:
            thieu.append(m.group(2))
            return m.group(0)
        return m.group(1) + "\n" + k[m.group(2)] + "\n" + m.group(4)

    def sub_inline(m):
        if m.group(2) not in n:
            thieu.append(m.group(2))
            return m.group(0)
        return m.group(1) + str(n[m.group(2)]) + m.group(4)

    out = INLINE.sub(sub_inline, BLOCK.sub(sub_block, text))
    if thieu:
        raise SystemExit(f"{rel}: không có số liệu cho {sorted(set(thieu))}")
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--kiem", action="store_true", help="chỉ kiểm, không ghi")
    args = ap.parse_args()
    d = tong_hop()
    lech = []
    for rel in FILES:
        p = ROOT / rel
        if not p.exists():
            continue
        link = "issues" if rel.startswith("bugs/") else ("../bugs/issues" if "/" in rel else "bugs/issues")
        k, n = khoi(d, link)
        old = p.read_text(encoding="utf-8")
        if "so_lieu:tong_ket_artifact" in old:
            k["tong_ket_artifact"] = dem_artifact(INLINE.sub(lambda m: m.group(1) + str(n.get(m.group(2), m.group(3))) + m.group(4), old))
        new = dien(old, k, n, rel)
        so_khoi = len(BLOCK.findall(old)) + len(INLINE.findall(old))
        if new != old:
            lech.append(rel)
            if not args.kiem:
                p.write_text(new, encoding="utf-8")
        print(f"{rel}: {so_khoi} khối, {'đã cập nhật' if new != old and not args.kiem else 'lệch' if new != old else 'khớp'}")
    if args.kiem and lech:
        sys.exit(1)


if __name__ == "__main__":
    main()
