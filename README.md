# Cho mỗi cuộc sống, cho mỗi tương lai — V1.3 Visual

Phiên bản thử nghiệm trò chơi onboarding Prudential.

## Tài nguyên hình ảnh V1.3

- Desktop: `assets/images/kv-desktop.png` — ảnh gia đình trên tàu do người dùng gửi, nguyên file. Nền hình bao phủ màn hình theo tỷ lệ gốc; có thể cắt ở cạnh theo tỷ lệ trình duyệt.
- Mobile dọc: `assets/images/kv-mobile.png` — ảnh cabin tàu dọc do người dùng gửi, nguyên file.
- `assets/images/red-ribbon.png` — dải lụa từ tài nguyên người dùng cung cấp, dùng ở trang chủ.
- `assets/badges/` — 5 huy hiệu PNG nền trong suốt. Mốc huy hiệu ở luật chơi, huy hiệu của điểm hiện tại khi chơi, mốc hiện tại/mốc kế tiếp trong Risk & Reward, huy hiệu thực nhận ở trang kết quả khi bảo toàn điểm.
- `assets/fonts/` — FS Albert Pro Regular, Bold, ExtraBold từ file gửi kèm. Dùng font chữ viết thường theo yêu cầu. Các file có đủ ký tự tiếng Việt trong ngân hàng. Arial là font dự phòng.
- Màu đỏ, navy, trắng ngà; ảnh giữ nguyên, thêm overlay CSS tạo độ tương phản. Hiệu ứng chuyển cảnh và xuất hiện huy hiệu có hỗ trợ giảm chuyển động.

**Quyền sử dụng:** Gói nguồn và preview được bàn giao riêng cho người cung cấp tài nguyên để kiểm tra. Font OTF là font thương mại với thông tin giấy phép/embedding giới hạn; chưa xác minh quyền webfont hoặc quyền đăng công khai. Không đưa các file font OTF, ảnh thương hiệu hoặc ngân hàng câu hỏi lên repository công khai nếu chưa có quyền tương ứng. Nếu không có quyền dùng font web, bỏ ba khai báo `@font-face` đầu `style.css` và không tải thư mục `assets/fonts/`; website dùng Arial. Không cần thay đổi logic. File preview chứa ảnh, font và câu hỏi nhúng, chỉ sử dụng nội bộ trước khi được duyệt.

Giữ nguyên toàn bộ luật chơi V1.2 và dữ liệu. Ngân hàng 51 câu Insurance Acumen L1 lấy từ ba tài liệu Word do người dùng cung cấp, giữ nguyên nội dung, thứ tự A–D và đáp án in đậm. Chưa thẩm định độc lập các số liệu, nội dung pháp luật hoặc đáp án.

## 1. Chơi thử trên máy tính

- Có thể mở **PRU_Visual_Preview_v1.3.html** được bàn giao riêng (không cần Internet).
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

### Ngân hàng Acumen L1

| Cấp độ | Nguồn | Số câu trong ngân hàng | Câu trong mỗi lượt |
|---|---|---:|---|
| Siêu dễ | Bộ 5 câu khởi động | 5 | 1–3 |
| Dễ | Bộ 30 câu chính thống, nhóm nhận biết | 15 | 4–6 |
| Trung bình | Bộ 30 câu chính thống, nhóm yêu cầu hiểu/nhớ chi tiết | 15 | 7–9 |
| Khó | Bộ 16 câu nâng cao | 8 | 10–12 |
| Siêu khó | Bộ 16 câu nâng cao | 8 | 13–15 |

Cách chia bộ 30 và 16 theo độ khó là phân loại kỹ thuật đề xuất; có thể điều chỉnh sau. Trường sourceGroup và sourceNumber cho phép tìm về đúng câu trong bộ gốc. Giữ nguyên thứ tự đáp án, không xáo A–D (có các lựa chọn như “A, B, C đúng”). Câu 12 trong bộ 30 có phần điền chỗ trống gồm hai đoạn; câu 23 có bốn đáp án trên một đoạn Word; câu 30 có đánh số tự động: đã chuyển đủ vào JSON. Bỏ các nhãn số thứ tự câu và A–D cũ khi chuyển đổi vì game tự hiện các nhãn.

**Cần rà soát nguồn trước khi dùng chính thức:** Câu 03 của bộ 30 (ID 8) về rủi ro loại trừ được đánh dấu C trong tài liệu, mặc dù A và B có diễn đạt trái nhau. Giữ C theo nguồn, chưa tự sửa. Dữ liệu GitHub Pages công khai có thể xem được cả câu hỏi và đáp án; chỉ tải lên nếu được phép công bố.

## 3. Đưa lên GitHub Pages

1. Mở repository `PRU-Million-Challenge` hiện có. GitHub Pages công khai không phải nơi lưu nội dung đào tạo mật; chỉ dùng bộ câu hỏi được phép công khai.
2. Chọn **Add file → Upload files**. Giải nén ZIP. Sau khi xác nhận quyền sử dụng các tài nguyên, kéo **nội dung bên trong** thư mục `PRU-Visual` vào repository (không upload nguyên ZIP hay cả thư mục bao ngoài). Đảm bảo `index.html`, `style.css`, `game.js` nằm ở gốc, các thư mục assets giữ đúng cấu trúc. Có thể ghi đè các file cùng tên; không cần xoá repo cũ. Nếu không có quyền webfont, áp dụng phương án dùng Arial ở trên trước khi upload. Giữ nguyên repository `PRU-Million-Challenge` và URL cũ để QR và các link đã chia sẻ vẫn hoạt động.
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
PRU-Visual/
  index.html         4 màn hình + lựa chọn Risk & Reward trong Gameplay
  style.css          Giao diện responsive
  engine.js          Logic chơi và chấm điểm
  game.js            Tương tác trình duyệt
  questions.json     51 câu Acumen L1
  assets/qr.js       Tạo QR cục bộ
  assets/images/     Desktop, Mobile, dải lụa
  assets/badges/     5 huy hiệu
  assets/fonts/      Font cung cấp (kiểm tra quyền web trước khi đăng)
  scripts/build_preview.py  Tạo HTML chơi thử độc lập
  scripts/           Chuyển Excel thành JSON
  tests/             Kiểm tra logic
  README.md          Hướng dẫn này
```

Đáp án đúng nằm trong JavaScript/JSON phía client vì đây là trò chơi tĩnh tự luyện tập, không phải hệ thống thi chính thức có giám sát. Không có tài khoản, không thu dữ liệu cá nhân, không cần backend hoặc cơ sở dữ liệu. Điểm và hạng quà chỉ tồn tại trong lượt chơi phía trình duyệt, không phải bằng chứng nhận quà. Chương trình đổi quà thật cần backend để xác thực người chơi, quản lý lượt và kiểm tra điểm/chống sửa điểm, cùng ngân sách và quy định trao thưởng được duyệt.

Kiểm thử logic: `node tests/engine.test.js`.


## Kiểm tra V1.3

Đã chạy test engine và test mô phỏng DOM, xác nhận ngân hàng và engine trùng byte với V1.2, huy hiệu Bronze/Diamond hiện đúng, mất điểm không có huy hiệu. Chưa kiểm tra render bằng trình duyệt thực tế do môi trường không có trình duyệt cục bộ chạy được. Cần thử bản HTML offline trên desktop và website sau triển khai trên PC/mobile.

Tạo lại preview: `python3 scripts/build_preview.py`.
