# Ai là PRU Biết Tuốt — V1.6

Bản cập nhật từ V1.5. Giữ nguyên giao diện, hình nền, QR, 5 huy hiệu và 5 quyền trợ giúp (dùng 1 lần/lượt).

## Cập nhật
- 30 câu hỏi lấy từ ngân hàng 51 câu gốc; giữ nguyên câu hỏi, các phương án và đáp án. Xáo trộn trong từng cấp độ, không xáo trộn giữa các cấp.
- Câu 1–5: Dễ; 6–25: Trung bình; 26–30: Khó.
- Thang điểm cơ bản: 500 sau 5 câu, 8.000 sau 25 câu, 15.000 sau 30 câu. Nhân đôi một câu có thể đạt tối đa 16.400 điểm. Mốc đổi quà giữ nguyên: 500 / 1.500 / 3.000 / 8.000 / 15.000.
- Nhạc nền cũ phát lặp liên tục trong lúc chơi; âm thanh correct.mp3 phát khi chốt đúng. victory.mp3 thay nhạc nền khi hoàn thành hoặc dừng nhận điểm; lose.mp3 thay nhạc nền khi thua, hết giờ hoặc bỏ cuộc. Không phát âm thanh thua nếu quyền trả lời lại còn hiệu lực. Các nhạc sự kiện kết thúc thì nhạc nền tiếp tục. Chơi lại hoặc về trang chủ dừng nhạc kết quả.
- Nếu trình duyệt chặn autoplay, nhạc bắt đầu khi người chơi tương tác.

## Upload GitHub
Giải nén ZIP, upload toàn bộ nội dung trong thư mục cập nhật vào thư mục gốc repo đang chạy V1.5. Không xoá tài nguyên cũ, vì gói cập nhật yêu cầu ảnh, font, icon, QR.js và welcome.mp3 đã có sẵn. Giữ đường dẫn GitHub Pages cũ.
Chỉ đăng tài nguyên nếu có quyền công bố.

## Kiểm thử
Chạy node tests/engine.test.js, node tests/lifelines.test.cjs, node tests/ui.test.cjs, node tests/music.test.cjs trong repository hoàn chỉnh.
