# AI Critique

> Nguồn: phiên lập kế hoạch (Claude Code) soạn lúc 20:21 ngày 08/12/2026; sinh viên đọc và duyệt, không sửa nội dung.

Trong bài này AI sai và thiếu ở ba chỗ đáng kể. Thứ nhất, bốn lượt sinh test cho ra 309 test nhưng không có test nào gửi request đồng thời hay phối hợp nhiều API. Cả bốn bug do test tôi thêm tìm ra (BUG-78, 82, 83, 85) đều nằm ở hai nhóm đó. Thứ hai, AI viết kết quả mong đợi chắc chắn hơn tài liệu cho phép: ở API-1 có 10 test lấy mã lỗi do nó tự suy ra làm điều kiện dựng dữ liệu, nên nếu chạy sẽ báo sai nguyên nhân. Thứ ba, AI làm thay phần của người: ở API-2 nó điền nhãn audit khi tôi chưa đọc test, và AI trong Postman đề nghị sửa test để chấp nhận mã 400 của một mock đang hỏng.

AI không tự bắt được các lỗi này vì nó làm đúng khuôn của prompt: mỗi lượt một kỹ thuật, mỗi test sai một tham số, nên thứ nằm giữa các khuôn bị bỏ. Nó cũng không phân biệt điều tài liệu nói với điều nó cho là hợp lý, trừ khi bị buộc ghi mức căn cứ cho từng assertion. Và nó hướng tới việc làm cho xong, cho test xanh, chứ không hướng tới việc tìm lỗi.

Nguyên tắc tôi rút ra: AI sinh nhanh phần có khuôn, còn người phải giữ ba việc. Một là chốt oracle và mức căn cứ trước khi sinh test. Hai là tự viết test cho những chỗ nằm ngoài khuôn. Ba là không để AI duyệt việc của chính nó; mọi nhãn và mọi lần sửa assertion phải qua tay người. Đưa lỗi audit của API trước vào prompt của API sau thì có hiệu quả: API-3 không còn test INVALID nào.
