#!/usr/bin/env python3
"""Xuất nhật ký từng tương tác AI của HW06 từ log .jsonl của các phiên Claude Code thành ai/prompt_log.md.

Dựa trên scripts/xuat_prompt_log.py của HW05. Khác biệt:
- năm phiên của HW06 (hỏi đề, lập kế hoạch và soát kết quả, ba phiên thực thi), cùng một thư mục log;
- ghi model theo từng lượt, vì phiên thực thi API-2 đổi model giữa chừng;
- công cụ của phiên lập kế hoạch là Claude Code chạy qua ứng dụng T3 Code.

Giữ nguyên như HW05:
- mỗi lượt chỉ giữ câu trả lời văn bản CUỐI CÙNG của AI, cắt ở 1500 ký tự;
- bỏ system-reminder, kết quả công cụ, ảnh, thông báo tác vụ nền, bản tóm tắt hội thoại do công cụ tự chèn;
- bỏ mọi dòng chứa địa chỉ email (ở cả prompt lẫn câu trả lời), thay bằng một dòng đánh dấu.

Dùng:
    python3 scripts/xuat_prompt_log.py            # ghi ai/prompt_log.md và in số lượt từng phiên
"""
import argparse
import json
import re
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

TZ = ZoneInfo("Asia/Ho_Chi_Minh")
LOG_DIR = Path.home() / ".claude/projects/-home-npdinh-study-Homeworks"
# (mã phiên, nhãn, mô tả vai trò)
SOURCES = [
    ("eb23a119-6e72-4a24-9c54-1f008a9cfd3c", "Hỏi đề",
     "trước khi bắt đầu: hỏi yêu cầu HW05 và HW06, tạo file phân công nhóm, hỏi nên chọn bộ API nào"),
    ("a5c51ae4-e980-46cd-9e8c-2e68ae69fc5b", "Kế hoạch",
     "phiên lập kế hoạch và soát kết quả: đọc đề, lập file kế hoạch (ngoài repo), soạn prompt cho phiên thực thi, "
     "soát kết quả từng bước (có đọc mã nguồn backend)"),
    ("bee105b9-a3c2-4c63-bde2-85b449466c1a", "Thực thi API-1",
     "phiên thực thi 1: dựng repo, bảng oracle, OpenAPI, API-1 từ Generate tới Bugs"),
    ("6533eb2a-de6c-4876-af3e-ed379042c4c8", "Thực thi API-2",
     "phiên thực thi 2 (phiên mới): API-2 từ Generate tới Bugs"),
    ("07fb2b38-34bc-4aed-8b2d-60c75f58cbc2", "Thực thi API-3",
     "phiên thực thi 3 (phiên mới): API-3, tạo issue, CI/CD, Agent Skill, Postman, hồ sơ nộp bài"),
]
DEFAULT_OUT = Path(__file__).resolve().parent.parent / "ai" / "prompt_log.md"
MAX_ANSWER = 1500
CUT_NOTE = "(đã cắt, xem log gốc)"
EMAIL_NOTE = "[đã bỏ một dòng chứa địa chỉ email]"

# Nội dung do công cụ tự chèn vào tin nhắn, không phải chữ sinh viên gõ hoặc dán
HIDDEN_TAGS = re.compile(
    r"<(system-reminder|ide_selection|ide_opened_file|local-command-stdout|local-command-stderr|"
    r"local-command-caveat|task-notification|user-prompt-submit-hook)>.*?</\1>",
    re.S,
)
PASTED = re.compile(r"<pasted_content[^>]*>\s*(.*?)\s*</pasted_content[^>]*>", re.S)
SLASH_CMD = re.compile(r"<command-name>(.*?)</command-name>.*?<command-args>(.*?)</command-args>", re.S)
EMAIL = re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+|@gmail", re.I)
SKIP_PREFIXES = ("[Request interrupted by user", "This session is being continued from a previous conversation")
MODEL_NAMES = {
    "claude-fable-5-2": "claude-fable-5-2 (Claude Fable 5.2)",
    "claude-opus-5-5": "claude-opus-5-5 (Claude Opus 5.5)",
}
ENTRYPOINTS = {
    "claude-vscode": "Claude Code (VS Code extension)",
    "cli": "Claude Code (CLI)",
    "t3-code": "Claude Code (qua ứng dụng T3 Code)",
}


def local_time(ts):
    return datetime.fromisoformat(ts.replace("Z", "+00:00")).astimezone(TZ)


def drop_email_lines(text):
    out, dropped = [], 0
    for line in text.splitlines():
        if EMAIL.search(line):
            dropped += 1
            out.append(EMAIL_NOTE)
        else:
            out.append(line)
    return "\n".join(out), dropped


def user_prompt(content):
    if isinstance(content, str):
        blocks, images = [content], 0
    else:
        blocks = [b.get("text", "") for b in content if isinstance(b, dict) and b.get("type") == "text"]
        images = sum(1 for b in content if isinstance(b, dict) and b.get("type") == "image")
    text = "\n".join(HIDDEN_TAGS.sub("", b).strip() for b in blocks).strip()
    text = PASTED.sub(lambda m: m.group(1), text)
    m = SLASH_CMD.search(text)
    if m:
        text = f"{m.group(1)} {m.group(2)}".strip()
    return text.strip(), images


def parse_session(path, label):
    turns, seen, current = [], set(), None
    with path.open(encoding="utf-8") as fh:
        for line in fh:
            try:
                o = json.loads(line)
            except json.JSONDecodeError:
                continue  # dòng cuối có thể đang được ghi dở
            if o.get("type") not in ("user", "assistant") or o.get("isSidechain"):
                continue
            if o.get("uuid") in seen:
                continue
            seen.add(o.get("uuid"))
            msg = o.get("message") or {}
            content = msg.get("content")
            if content is None:
                continue
            if o["type"] == "user":
                if isinstance(content, list) and any(
                        isinstance(b, dict) and b.get("type") == "tool_result" for b in content):
                    continue
                if o.get("isMeta") or o.get("isCompactSummary") or o.get("promptSource") == "system":
                    continue
                prompt, images = user_prompt(content)
                if not prompt and not images:
                    continue
                if prompt.startswith(SKIP_PREFIXES):
                    continue
                current = {
                    "time": local_time(o["timestamp"]),
                    "session": path.stem,
                    "label": label,
                    "tool": ENTRYPOINTS.get(o.get("entrypoint", ""), "Claude Code"),
                    "version": o.get("version", ""),
                    "model": "",
                    "prompt": prompt or "(chỉ gửi ảnh, không có chữ)",
                    "images": images,
                    "answer": "",
                }
                turns.append(current)
            elif current is not None and isinstance(content, list):
                model = msg.get("model", "")
                if model and not model.startswith("<"):
                    current["model"] = current["model"] or model
                for b in content:
                    if isinstance(b, dict) and b.get("type") == "text" and b.get("text", "").strip():
                        current["answer"] = b["text"].strip()  # giữ khối văn bản cuối cùng của lượt
    return turns


def fence(text, lang):
    longest = max((len(m) for m in re.findall(r"`{3,}", text)), default=0)
    ticks = "`" * max(4, longest + 1)
    return f"{ticks}{lang}\n{text}\n{ticks}"


def render(turns, generated_at, counts):
    models = sorted({t["model"] for t in turns if t["model"]})
    out = [
        "# Nhật ký từng tương tác AI — HW06 (xuất tự động từ log Claude Code)",
        "",
        f"> Sinh bởi `scripts/xuat_prompt_log.py` lúc {generated_at:%Y-%m-%d %H:%M} (giờ Việt Nam, GMT+7). "
        "Công cụ AI của mọi lượt: **Claude Code**; model: "
        + ", ".join(f"**{m}**" for m in models)
        + " (ghi theo từng lượt). Ngoài Claude Code, bài có dùng AI tích hợp trong Postman một lần "
        "(xem [AI_Audit_Report](AI_Audit_Report.md)); lượt đó không có trong log này.",
        ">",
        "> Mỗi lượt gồm: phiên, công cụ, model, ngày giờ, prompt nguyên văn (chữ sinh viên gõ hoặc dán) và câu trả lời "
        f"văn bản cuối cùng của AI trong lượt đó. Câu trả lời dài hơn {MAX_ANSWER} ký tự bị cắt và ghi "
        f"\"{CUT_NOTE}\". Không đưa vào: system-reminder, kết quả công cụ, ảnh, phần suy luận ẩn của model, "
        "bản tóm tắt hội thoại do công cụ tự chèn. Mọi dòng chứa địa chỉ email đã bị bỏ và thay bằng dòng "
        f"\"{EMAIL_NOTE}\".",
        ">",
        "> Phần lớn prompt dán vào các phiên thực thi do phiên lập kế hoạch soạn, sinh viên đọc rồi chuyển sang; "
        "xem bảng \"ai làm gì\" trong [AI_Audit_Report](AI_Audit_Report.md).",
        ">",
        "> Lượt cuối của phiên thực thi 3 là lượt soạn hồ sơ nộp bài, còn đang chạy lúc xuất nhật ký; câu trả lời ghi "
        "ở đó là đoạn văn bản mới nhất tại thời điểm xuất, chưa phải báo cáo cuối của lượt. Phiên lập kế hoạch cũng "
        "còn mở.",
        "",
        "## Các phiên",
        "",
        "| Nhãn | Mã phiên | Vai trò | Số lượt | Lượt đầu | Lượt cuối |",
        "|---|---|---|---|---|---|",
    ]
    for sid, label, desc in SOURCES:
        c = counts[sid]
        out.append(f"| {label} | `{sid}` | {desc} | {c['n']} | {c['first']} | {c['last']} |")
    out += [
        "",
        f"Tổng cộng **{len(turns)} lượt**. Log gốc: `~/.claude/projects/-home-npdinh-study-Homeworks/<mã phiên>.jsonl` "
        "trên máy sinh viên.",
        "",
        "## Mục lục",
        "",
        "| # | Thời gian (GMT+7) | Phiên | Prompt (rút gọn) |",
        "|---|---|---|---|",
    ]
    for i, t in enumerate(turns, 1):
        short = re.sub(r"\s+", " ", t["prompt"])[:90].replace("|", "\\|").replace("<", "&lt;")
        out.append(f"| [{i}](#lượt-{i}) | {t['time']:%Y-%m-%d %H:%M} | {t['label']} | {short} |")
    for i, t in enumerate(turns, 1):
        model = MODEL_NAMES.get(t["model"], t["model"] or "(không ghi)")
        answer = t["answer"] or "(không có văn bản trả lời trong lượt này)"
        if len(answer) > MAX_ANSWER:
            answer = answer[:MAX_ANSWER].rstrip() + f"\n… {CUT_NOTE}"
        out += [
            "",
            f"## Lượt {i}",
            "",
            f"- **Phiên:** `{t['session']}` ({t['label']})",
            f"- **Công cụ AI:** {t['tool']} {t['version']}, model {model}",
            f"- **Ngày giờ (giờ Việt Nam):** {t['time']:%Y-%m-%d %H:%M:%S}",
        ]
        if t["images"]:
            out.append(f"- **Ảnh kèm theo:** {t['images']} ảnh (không đưa vào nhật ký)")
        out += [
            "",
            "**Prompt (nguyên văn):**",
            "",
            fence(t["prompt"], "text"),
            "",
            "**Câu trả lời cuối của AI:**",
            "",
            fence(answer, "markdown"),
        ]
    return "\n".join(out) + "\n"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = ap.parse_args()

    turns, counts, dropped_total = [], {}, 0
    for sid, label, _ in SOURCES:
        ts = parse_session(LOG_DIR / f"{sid}.jsonl", label)
        for t in ts:
            t["prompt"], d1 = drop_email_lines(t["prompt"])
            t["answer"], d2 = drop_email_lines(t["answer"])
            dropped_total += d1 + d2
        counts[sid] = {
            "n": len(ts),
            "first": f"{ts[0]['time']:%Y-%m-%d %H:%M}" if ts else "",
            "last": f"{ts[-1]['time']:%Y-%m-%d %H:%M}" if ts else "",
        }
        turns.extend(ts)
        print(f"{label:15s} {sid}: {len(ts)} lượt ({counts[sid]['first']} → {counts[sid]['last']})")
    turns.sort(key=lambda t: t["time"])
    text = render(turns, datetime.now(TZ), counts)
    assert not EMAIL.search(text), "còn địa chỉ email trong file xuất"
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(text, encoding="utf-8")
    print(f"tổng {len(turns)} lượt, bỏ {dropped_total} dòng chứa email -> {args.out} ({len(text.encode()) / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
