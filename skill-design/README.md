# Thiết kế bộ sinh test API

Bộ sinh nhận đặc tả API và tên một endpoint, sinh bộ test case theo bốn lượt (phân hoạch và giá trị biên, chuyển trạng thái, bảo mật, schema và xử lý lỗi), có bảng oracle ghi mức căn cứ và điểm dừng chờ người duyệt. Nó không gọi SUT và không đọc mã nguồn backend.

| File | Nội dung | Nguồn |
|---|---|---|
| [`so_do.png`](so_do.png), [`so_do.drawio`](so_do.drawio) | Sơ đồ luồng của bộ sinh; `.drawio` là file gốc, mở bằng draw.io | Sinh viên vẽ bằng draw.io |
| [`pseudocode.md`](pseudocode.md) | Đầu vào và đầu ra, luồng chính, các hàm con, quy tắc bắt buộc (mỗi quy tắc ứng với một lỗi đã gặp), giới hạn của thiết kế | AI soạn theo quy trình đã chạy ba lần trong bài, sinh viên rà soát và duyệt |
| [`../.claude/skills/eshop-api-testgen/SKILL.md`](../.claude/skills/eshop-api-testgen/SKILL.md) | Agent Skill cài đặt thiết kế này cho Claude Code: đầu vào, các bước, định dạng test, quy tắc, danh sách soát chéo | AI soạn theo quy trình đã chạy ba lần trong bài, sinh viên rà soát và duyệt |

![Sơ đồ bộ sinh test API](so_do.png)
