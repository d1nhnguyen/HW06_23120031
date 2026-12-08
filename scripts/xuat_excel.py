#!/usr/bin/env python3
"""Sinh report/23120031_HW06_testcases.xlsx từ ba file CSV và kết quả chạy chính thức.

- Ba sheet test case, mỗi API một sheet: 19 cột của CSV, thêm cột "Kết quả" (trạng thái ở lần chạy chính thức,
  từ reports/apiN_tong_hop.md) và "Bug/Issue" (từ postman/data/known_bugs.json; BUG-NN là bug mới của bài,
  #N là issue có từ trước trên d1nhnguyen/eshop-sut).
- Sheet Summary: số test theo API × lượt × trạng thái, số test AI sinh và sinh viên thêm, nhãn audit theo lượt,
  assertion theo mức, bug mới và issue có từ trước được gặp lại.
- Sheet Bug report: 12 bug mới, theo các cột của sheet "Bug report" trong template Test report của môn
  (ID, Function name, Problem summary, How to reproduce it, Reported by, Date, Assigned to, Status, Comment),
  thêm Issue, mức nghiêm trọng, test phát hiện. Bước tái hiện lấy từ nháp bugs/issues/BUG-NN.md; trạng thái issue
  đọc bằng `gh issue list` lúc xuất file (cần gh đã đăng nhập).

Mọi số liệu lấy qua scripts/so_lieu.py, cùng nguồn với các bảng trong README.md và report/BAO_CAO.md.

Cần openpyxl (pip install openpyxl). Dùng:
    python3 scripts/xuat_excel.py
"""
import datetime
import json
import re
import subprocess
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

sys.path.insert(0, str(Path(__file__).resolve().parent))
import so_lieu as sl  # noqa: E402

OUT = sl.ROOT / "report" / "23120031_HW06_testcases.xlsx"
COT_CSV = ["#", "TC ID", "Mã tạm", "TC Title", "Purpose / Objective", "TC Area", "Platform / Configuration",
           "Precondition", "Procedure / Step", "Data", "Expected Result", "Test Type", "Kỹ thuật", "Nguồn oracle",
           "Mức căn cứ", "Remarks", "Người thêm", "Nhãn audit", "Lý do audit"]
COT = COT_CSV + ["Kết quả", "Bug/Issue"]
RONG = {"#": 5, "TC ID": 16, "Mã tạm": 18, "TC Title": 40, "Purpose / Objective": 40, "TC Area": 20,
        "Platform / Configuration": 12, "Precondition": 45, "Procedure / Step": 60, "Data": 40,
        "Expected Result": 60, "Test Type": 13, "Kỹ thuật": 12, "Nguồn oracle": 22, "Mức căn cứ": 11,
        "Remarks": 50, "Người thêm": 9, "Nhãn audit": 12, "Lý do audit": 45, "Kết quả": 14, "Bug/Issue": 20}
MAU_TT = {"Passed": "C6EFCE", "Passed, có đề xuất": "FFEB9C", "Failed": "FFC7CE", "Blocked": "D9D9D9"}
NEN_HEAD = PatternFill("solid", fgColor="1F3864")
NEN_TONG = PatternFill("solid", fgColor="E7E6E6")
CHU_HEAD = Font(bold=True, color="FFFFFF")
KE = Border(*(Side(style="thin", color="A6A6A6"),) * 4)
GOI = Alignment(wrap_text=True, vertical="top")
MAX_CELL = 32767


def sheet_test(wb, a):
    ws = wb.create_sheet(a["sheet"])
    ws.append(COT)
    for c in ws[1]:
        c.font, c.fill, c.alignment, c.border = CHU_HEAD, NEN_HEAD, Alignment(wrap_text=True, vertical="center"), KE
    for r in a["rows"]:
        vals = []
        for k in COT:
            v = r[k]
            if k == "#":
                v = int(v)
            elif isinstance(v, str) and len(v) > MAX_CELL:
                raise SystemExit(f"{r['TC ID']}: ô {k} dài {len(v)} ký tự, vượt giới hạn của Excel")
            vals.append(v)
        ws.append(vals)
        row = ws.max_row
        for c in ws[row]:
            c.alignment, c.border = GOI, KE
        kq = ws.cell(row=row, column=COT.index("Kết quả") + 1)
        kq.fill = PatternFill("solid", fgColor=MAU_TT[kq.value])
        kq.font = Font(bold=True)
        if r["Người thêm"] == "SV":
            ws.cell(row=row, column=COT.index("Người thêm") + 1).font = Font(bold=True)
    for i, k in enumerate(COT, 1):
        ws.column_dimensions[get_column_letter(i)].width = RONG[k]
    ws.freeze_panes = "C2"
    ws.auto_filter.ref = ws.dimensions
    ws.row_dimensions[1].height = 32


def ghi_bang(ws, row, tieu_de, header, rows, ghi_chu=None):
    ws.cell(row=row, column=1, value=tieu_de).font = Font(bold=True, size=12, color="1F3864")
    row += 1
    if ghi_chu:
        ws.cell(row=row, column=1, value=ghi_chu).font = Font(italic=True, color="595959")
        row += 1
    for j, h in enumerate(header, 1):
        c = ws.cell(row=row, column=j, value=h)
        c.font, c.fill, c.border = CHU_HEAD, NEN_HEAD, KE
        c.alignment = Alignment(wrap_text=True, vertical="center")
    for r in rows:
        row += 1
        tong = str(r[0]).startswith("Tổng")
        for j, v in enumerate(r, 1):
            c = ws.cell(row=row, column=j, value=v)
            c.border, c.alignment = KE, Alignment(wrap_text=True, vertical="top")
            if tong:
                c.font, c.fill = Font(bold=True), NEN_TONG
    return row + 2


def sheet_summary(wb, d):
    A = d["apis"]
    ws = wb.create_sheet("Summary", 0)
    ws["A1"] = "HW06 – API Testing – 23120031: tổng hợp test case và kết quả"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"] = ("Sinh bởi scripts/xuat_excel.py từ testcases/*.csv, reports/apiN_tong_hop.md, file JSON của Newman, "
                "postman/data/known_bugs.json và bugs/00_danh_sach.md. Không sửa tay.")
    ws["A2"].font = Font(italic=True, color="595959")
    row = 4

    rows = []
    for a in A:
        for g in sl.LUOT:
            c = a["tt_luot"][g]
            rows.append([a["ma"], sl.TEN_LUOT[g], sum(c.values())] + [c[s] for s in sl.TRANG_THAI])
        rows.append([f"Tổng {a['ma']}", "", a["tong"]] + [a["tt"][s] for s in sl.TRANG_THAI])
    rows.append(["Tổng 3 API", "", sum(a["tong"] for a in A)]
                + [sum(a["tt"][s] for a in A) for s in sl.TRANG_THAI])
    row = ghi_bang(ws, row, "1. Số test theo API × lượt × trạng thái (lần chạy chính thức)",
                   ["API", "Lượt", "Số test"] + sl.TRANG_THAI, rows,
                   "Blocked: assertion [SETUP] fail. Failed: assertion [TL] hoặc [CC] fail. "
                   "Passed, có đề xuất: chỉ assertion [SL] fail (không log bug).")

    rows = [[a["ma"], a["endpoint"]] + [a["ban_tho"][f"G{g}"] for g in range(1, 5)]
            + [a["ai_tho"], a["loai_trung"], a["ai"], a["sv"], a["tong"]] for a in A]
    rows.append(["Tổng 3 API", ""] + [sum(a["ban_tho"][f"G{g}"] for a in A) for g in range(1, 5)]
                + [sum(a[x] for a in A) for x in ("ai_tho", "loai_trung", "ai", "sv", "tong")])
    row = ghi_bang(ws, row, "2. Test do AI sinh và do sinh viên thêm",
                   ["API", "Endpoint", "AI G1", "AI G2", "AI G3", "AI G4", "AI sinh (bản thô)", "Loại vì trùng",
                    "AI còn lại", "Sinh viên thêm", "Tổng"], rows,
                   "Bản thô: testcases/raw/*_G{1..4}_v1.md. Loại vì trùng: bảng trong testcases/apiN_*_gop.md.")

    rows = []
    for a in A:
        for g in sl.LUOT[:4]:
            c = a["nhan_luot"][g]
            rows.append([a["ma"], sl.TEN_LUOT[g]] + [c[n] for n in sl.NHAN] + [sum(c.values())])
        rows.append([f"Tổng {a['ma']}", ""] + [a["nhan"][n] for n in sl.NHAN] + [a["ai"]])
    rows.append(["Tổng 3 API", ""] + [sum(a["nhan"][n] for a in A) for n in sl.NHAN] + [sum(a["ai"] for a in A)])
    row = ghi_bang(ws, row, "3. Nhãn audit của test do AI sinh",
                   ["API", "Lượt", "VALID", "INCOMPLETE", "INVALID", "Số test"], rows,
                   "Test do sinh viên thêm (lượt SV) không audit, hai cột audit để trống.")

    rows = []
    for a in A:
        rows.append([a["ma"]] + [a["muc"][m] for m in sl.MUC] + [a["muc_fail"][m] for m in sl.MUC]
                    + [a["newman"]["request"]])
    rows.append(["Tổng 3 API"] + [sum(a["muc"][m] for a in A) for m in sl.MUC]
                + [sum(a["muc_fail"][m] for a in A) for m in sl.MUC] + [sum(a["newman"]["request"] for a in A)])
    row = ghi_bang(ws, row, "4. Assertion theo mức căn cứ (lần chạy chính thức, đọc từ JSON của Newman)",
                   ["API"] + [f"[{m}]" for m in sl.MUC] + [f"[{m}] fail" for m in sl.MUC] + ["Request"], rows,
                   "Test chạy lặp (race) tính mọi lần lặp.")

    rows = [[a["ma"], len(a["bug_moi"]), ", ".join(b["ma"] for b in a["bug_moi"]), len(a["issue_cu"]),
             ", ".join(f"#{i}" for i in a["issue_cu"]),
             ", ".join(sl.nhan_issue(i, d["bug_theo_issue"]) for i in a["bug_moi_khac_api"])] for a in A]
    rows.append(["Tổng 3 API", len(d["bugs"]), "", len(d["issue_cu"]), ", ".join(f"#{i}" for i in d["issue_cu"]), ""])
    row = ghi_bang(ws, row, "5. Bug mới và issue có từ trước được gặp lại",
                   ["API", "Bug mới", "Mã bug mới", "Số issue có từ trước", "Issue có từ trước",
                    "Bug mới của API khác gặp lại"], rows,
                   "Bug mới: issue #120 → #131 trên d1nhnguyen/eshop-sut. Issue có từ trước: issue gắn với ít nhất "
                   "một test Failed trong known_bugs.json.")

    rows = [[b["ma"], f"#{b['issue']}", b["api"], b["nghiem_trong"], b["muc_can_cu"], len(b["tests"]),
             ", ".join(b["test_sv"]) or "Không", b["tieu_de"]] for b in d["bugs"]]
    ghi_bang(ws, row, "6. Danh sách bug mới",
             ["Mã", "Issue", "Soạn ở mục", "Mức nghiêm trọng", "Mức căn cứ", "Số test Failed", "Test của sinh viên",
              "Tiêu đề issue"], rows)

    for col, w in zip("ABCDEFGHIJKL", (16, 28, 12, 14, 14, 12, 14, 14, 14, 14, 14, 10)):
        ws.column_dimensions[col].width = w
    ws.column_dimensions["H"].width = 30


def trang_thai_issue():
    """Trạng thái hiện tại của các issue nhãn HW06 trên d1nhnguyen/eshop-sut."""
    try:
        out = subprocess.run(["gh", "issue", "list", "--repo", "d1nhnguyen/eshop-sut", "--label", "HW06",
                              "--state", "all", "--limit", "100", "--json", "number,state"],
                             capture_output=True, text=True, check=True).stdout
    except (OSError, subprocess.CalledProcessError) as e:
        raise SystemExit(f"không đọc được trạng thái issue bằng gh: {e}")
    return {i["number"]: i["state"].capitalize() for i in json.loads(out)}


def doc_nhap(b):
    """Người báo, ngày và các bước tái hiện (bỏ dấu rào code) từ nháp bugs/issues/BUG-NN.md."""
    t = (sl.ROOT / "bugs" / b["nhap"]).read_text(encoding="utf-8")
    nguoi = re.search(r"\*\*Người báo:\*\* ([^·\n]+)", t).group(1).strip()
    ngay = re.search(r"\*\*Ngày:\*\* ([\d-]+)", t).group(1)
    buoc = t.split("## Các bước tái hiện", 1)[1].split("\n## ", 1)[0].strip()
    buoc = "\n".join(l for l in buoc.splitlines() if not l.strip().startswith("```"))
    return nguoi, ngay, buoc


def sheet_bug(wb, d):
    ws = wb.create_sheet("Bug report")
    tt = trang_thai_issue()
    ngay_kiem = datetime.date.today().strftime("%d/%m/%Y")
    header = ["ID", "Issue", "Function name", "Problem summary", "Mức nghiêm trọng", "Test phát hiện",
              "Test của sinh viên", "How to reproduce it", "Reported by", "Date", "Assigned to", "Status", "Comment"]
    rows = []
    for b in d["bugs"]:
        nguoi, ngay, buoc = doc_nhap(b)
        if b["issue"] not in tt:
            raise SystemExit(f"{b['ma']}: không thấy issue #{b['issue']} nhãn HW06")
        api = next(a for a in d["apis"] if a["ma"] == b["api"])
        rows.append([b["ma"], f"#{b['issue']} https://github.com/d1nhnguyen/eshop-sut/issues/{b['issue']}",
                     f"{api['ma']} {api['endpoint']} ({api['fr']})", b["tieu_de"], b["nghiem_trong"],
                     f"{sl.test_theo_api(b['tests'])} ({len(b['tests'])} test)",
                     ", ".join(b["test_sv"]) or "—", buoc[:MAX_CELL], nguoi, ngay, "",
                     tt[b["issue"]],
                     f"Mức căn cứ: {b['muc_can_cu']}. Nháp: bugs/{b['nhap']}. "
                     f"Ảnh bằng chứng: evidence/bugs/23120031_{b['ma']}_bang_chung_20261208.png"])
    row = ghi_bang(ws, 1, "Bug report – 12 bug mới của HW06", header, rows,
                   f"Theo sheet \"Bug report\" của template Test report. Status đọc từ GitHub ngày {ngay_kiem}; "
                   "Assigned to để trống vì issue chưa được giao cho ai.")
    for col, w in zip("ABCDEFGHIJKLM", (9, 22, 24, 50, 14, 30, 18, 70, 11, 11, 11, 9, 40)):
        ws.column_dimensions[col].width = w
    ws.freeze_panes = "B4"


def main():
    d = sl.tong_hop()
    wb = Workbook()
    wb.remove(wb.active)
    for a in d["apis"]:
        sheet_test(wb, a)
    sheet_summary(wb, d)
    sheet_bug(wb, d)
    wb.properties.creator = "23120031"
    wb.properties.title = "HW06 API Testing – test cases"
    OUT.parent.mkdir(parents=True, exist_ok=True)
    wb.save(OUT)
    print(f"{OUT.relative_to(sl.ROOT)}: " + ", ".join(f"{a['sheet']} {a['tong']} dòng" for a in d["apis"])
          + ", Summary, Bug report")


if __name__ == "__main__":
    main()
