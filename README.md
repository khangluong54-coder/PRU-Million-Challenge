# PRU Million Challenge — Single player v1.2

Phiên bản thử nghiệm trò chơi onboarding Prudential. Thiết kế trắng, đỏ `#ED1B2E`, xám. Ngân hàng câu hỏi hiện tại vẫn là bộ mẫu bảo hiểm, chưa phải nội dung onboarding chính thức đã thẩm định.

## 1. Chơi thử trên máy tính

- Có thể mở **PRU_QUIZ_Preview_v1.2.html** được bàn giao riêng (không cần Internet).
- Hoặc giải nén source code, mở Terminal trong thư mục chứa `index.html`, chạy `python3 -m http.server 8000`, rồi mở `http://localhost:8000/`.
- `index.html` cần HTTP để tải `questions.json`; không mở bằng cách nhấp đúp trực tiếp vào file này.

## 2. Luật chơi

Home → (Instructions) → Gameplay → Result.
Mỗi lượt chọn **15 câu ngẫu nhiên không trùng**, theo thứ tự Siêu dễ (1–3), Dễ (4–6), Trung bình (7–9), Khó (10–12), Siêu khó (13–15). Mỗi mức chọn ngẫu nhiên 3 câu. Không có màn hình chọn độ khó. 30 giây/câu. Điểm tích lũy tăng dần theo câu đúng: 100, 300, 500, 700, 1.000, 1.500, 2.000, 2.500, 3.000, 4.000, 6.000, 8.000, 10.000, 12.000, 15.000. Sau mỗi câu đúng từ 1 đến 14, mở lựa chọn Risk & Reward ngay trong Gameplay. Người chơi được quyền dừng và bảo toàn điểm hoặc chấp nhận mạo hiểm, không giới hạn thời gian quyết định. Đồng hồ 30 giây chỉ bắt đầu khi chọn chơi tiếp. Nếu sai, hết giờ hoặc thoát khi đang chơi câu hỏi, mất toàn bộ điểm; số câu đúng vẫn hiển thị. Câu 15 đúng sẽ tự động bảo toàn 15.000 điểm khi kết thúc. Không có mốc bảo hiểm điểm. Nếu chọn dừng/thoát ở trạng thái quyết định, điểm được giữ nguyên.

| Điểm bảo toàn (từ) | Hạng quà | Quà minh họa |
|---:|---|---|
| 500 | Bronze | Sticker Prudential |
| 1.500 | Silver | Bút và sổ tay |
| 3.000 | Gold | Túi Tote |
| 8.000 | Platinum | Bình giữ nhiệt |
| 15.000 | Diamond | Bộ quà tặng cao cấp |

Chưa đạt 500 điểm vẫn có thể bảo toàn điểm nhưng không có hạng quà. Hạng quà là mốc cao nhất đạt được, không cộng dồn quà; khi điểm tăng nhưng chưa đạt mốc mới, hạng quà không đổi. Các quà chỉ là minh họa, chưa có đổi quà thực tế. Điều chỉnh thang điểm và danh sách quà trong `engine.js` (SCORE_LADDER, REWARDS). Ngân hàng cũ chỉ có ba mức vẫn chạy theo 5 câu Dễ, 5 câu Trung bình, 5 câu Khó.

## 3. Đưa lên GitHub Pages

1. Mở repository `PRU-Million-Challenge` hiện có. GitHub Pages công khai không phải nơi lưu nội dung đào tạo mật; chỉ dùng bộ câu hỏi được phép công khai.
2. Chọn **Add file → Upload files**. Giải nén gói v1.2, tải các file và thư mục **bên trong `PRU-QUIZ`** lên thư mục gốc của repository (không tải nguyên ZIP). Nếu đã có bản v1.1, chỉ cần thay thế `index.html`, `style.css`, `engine.js`, `game.js`, `README.md` (và `tests/engine.test.js` nếu muốn cập nhật test); bộ câu hỏi và QR giữ nguyên. Giữ nguyên đường dẫn và ghi đè phiên bản cũ.
3. Commit thay đổi vào `main`. Không cần chỉnh Settings → Pages nếu đã bật. Đợi GitHub tự triển khai.
4. Mở lại website, kiểm tra Home, Gameplay và một lượt chơi trên PC và điện thoại. QR tự động vẫn sử dụng URL hiện tại, không chuyển tiếp phiên chơi đang diễn ra.

Ví dụ URL: `https://USERNAME.github.io/pru-quiz/`. Không cố định username trong mã nguồn. Bộ mã QR cục bộ hỗ trợ URL tối đa 106 byte UTF-8. Với URL dài hơn, giao diện vẫn có nút sao chép link.

Hướng dẫn chính thức của GitHub: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 4. Cập nhật câu hỏi

Sheet `Questions` của Excel có header: `ID, Question, A, B, C, D, Correct, Difficulty`.
Đáp án: `A/B/C/D`; độ khó: `VeryEasy/Easy/Medium/Hard/VeryHard`. Mỗi ID là số nguyên dương duy nhất. Không bỏ trống câu hỏi hoặc đáp án. Mỗi độ khó cần có ít nhất 3 câu. Ngân hàng cũ chỉ có 3 mức cần ít nhất 5 câu mỗi mức.

Cập nhật `questions.json` trực tiếp hoặc chuyển Excel bằng script đã cung cấp (Python và `openpyxl` chỉ cần cho bước chuyển dữ liệu, không cần cho game):

```sh
python3 -m pip install openpyxl
python3 scripts/import_questions.py /duong/dan/PRU_QUIZ_Question_Bank.xlsx
```

Commit lại `questions.json` lên GitHub. Bản Preview HTML độc lập không tự cập nhật theo Excel; sử dụng website chính hoặc tạo lại preview từ source mới.

## 5. Cấu trúc

```text
PRU-QUIZ/
  index.html         4 màn hình + lựa chọn Risk & Reward trong Gameplay
  style.css          Giao diện responsive
  engine.js          Logic chơi và chấm điểm
  game.js            Tương tác trình duyệt
  questions.json     50 câu dữ liệu
  assets/qr.js       Tạo QR cục bộ
  scripts/           Chuyển Excel thành JSON
  tests/             Kiểm tra logic
  README.md          Hướng dẫn này
```

Đáp án đúng nằm trong JavaScript/JSON phía client vì đây là trò chơi tĩnh tự luyện tập, không phải hệ thống thi chính thức có giám sát. Không có tài khoản, không thu dữ liệu cá nhân, không cần backend hoặc cơ sở dữ liệu. Điểm và hạng quà chỉ tồn tại trong lượt chơi phía trình duyệt, không phải bằng chứng nhận quà. Chương trình đổi quà thật cần backend để xác thực người chơi, quản lý lượt và kiểm tra điểm/chống sửa điểm, cùng ngân sách và quy định trao thưởng được duyệt.

Kiểm thử logic: `node tests/engine.test.js`.
