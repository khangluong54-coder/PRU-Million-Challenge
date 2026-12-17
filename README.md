# Cho mỗi cuộc sống, cho mỗi tương lai — V1.5 — Toàn bộ 51 câu

Phiên bản thử nghiệm trò chơi onboarding Prudential.

## Tài nguyên hình ảnh V1.5

- Desktop: `assets/images/kv-desktop-v141.png` — ảnh gia đình trên tàu đã bổ sung dải lụa đỏ toàn chiều ngang, theo hình người dùng chọn. Nền bao phủ màn hình; có thể cắt ở cạnh theo tỷ lệ trình duyệt.
- Mobile dọc: `assets/images/kv-mobile.png` — ảnh cabin tàu dọc do người dùng gửi, nguyên file.
- `assets/images/red-ribbon.png` — dải lụa từ tài nguyên người dùng cung cấp, dùng ở trang chủ trên mobile dọc; ẩn trên desktop để không lặp dải lụa trong KV mới.
- `assets/badges/` — 5 huy hiệu PNG nền trong suốt. Mốc huy hiệu ở luật chơi, huy hiệu của điểm hiện tại khi chơi, mốc hiện tại/mốc kế tiếp trong Risk & Reward, huy hiệu thực nhận ở trang kết quả khi bảo toàn điểm.
- `assets/fonts/` — FS Albert Pro Regular, Bold, ExtraBold từ file gửi kèm. Dùng font chữ viết thường theo yêu cầu. Các file có đủ ký tự tiếng Việt trong ngân hàng. Arial là font dự phòng.
- Màu đỏ, navy, trắng ngà; ảnh giữ nguyên, thêm overlay CSS tạo độ tương phản. Hiệu ứng chuyển cảnh và xuất hiện huy hiệu có hỗ trợ giảm chuyển động.

**Quyền sử dụng:** Gói nguồn và preview được bàn giao riêng cho người cung cấp tài nguyên để kiểm tra. Font OTF là font thương mại với thông tin giấy phép/embedding giới hạn; chưa xác minh quyền webfont hoặc quyền đăng công khai. Không đưa các file font OTF, ảnh thương hiệu hoặc ngân hàng câu hỏi lên repository công khai nếu chưa có quyền tương ứng. Nếu không có quyền dùng font web, bỏ ba khai báo `@font-face` đầu `style.css` và không tải thư mục `assets/fonts/`; website dùng Arial. Không cần thay đổi logic. File preview chứa ảnh, font và câu hỏi nhúng, chỉ sử dụng nội bộ trước khi được duyệt.

Giữ nguyên Risk & Reward, luật 30 giây/câu, các mức điểm/huy hiệu và dữ liệu; mở toàn bộ ngân hàng trong một lượt. Ngân hàng 51 câu Insurance Acumen L1 lấy từ ba tài liệu Word do người dùng cung cấp, giữ nguyên nội dung, thứ tự A–D và đáp án in đậm. Chưa thẩm định độc lập các số liệu, nội dung pháp luật hoặc đáp án.

## Cập nhật từ repo V1.4.2 hiện tại

Giải nén ZIP V1.5 và tải các file/thư mục bên trong vào gốc repo. Các file index.html, style.css, engine.js và game.js được cập nhật; thư mục assets/lifelines chứa đúng 5 icon người dùng cung cấp. Không cần upload lại questions.json, music.js, nhạc MP3, ảnh nền, fonts hoặc huy hiệu. Giữ nguyên URL và cấu hình GitHub Pages. Commit trực tiếp vào main.

**Đã tích hợp MP3**: bản nhạc “Corporate Motivational Inspiring Pop (Full)” do bạn gửi, giữ toàn bộ thời lượng ~2 phút 25 giây, nén MP3 128 kbps để tải nhanh trên mobile. File nhạc nằm ở `assets/audio/welcome.mp3`. Vui lòng kiểm tra giấy phép cho phép xuất bản file âm thanh trên repository GitHub công khai trước khi upload nếu cần cập nhật âm thanh. 

## 1. Chơi thử trên máy tính

- Có thể tạo file **PRU_Visual_Preview_v1.5.html** bằng lệnh `python3 scripts/build_preview.py` từ bản nguồn đầy đủ (không cần Internet để chơi preview).
- Hoặc giải nén source code, mở Terminal trong thư mục chứa `index.html`, chạy `python3 -m http.server 8000`, rồi mở `http://localhost:8000/`.
- `index.html` cần HTTP để tải `questions.json`; không mở bằng cách nhấp đúp trực tiếp vào file này.

## 2. Luật chơi

Home → (Instructions) → Gameplay → Result.
Mỗi lượt dùng **toàn bộ 51 câu** không trùng: Siêu dễ (1–5), Dễ (6–20), Trung bình (21–35), Khó (36–43), Siêu khó (44–51). Câu hỏi xáo trộn trong từng cấp độ, giữ nguyên thứ tự đáp án A–D. Mỗi câu có 30 giây. Tổng điểm cơ bản nếu trả lời đúng toàn bộ là 15.000; khi dùng nhân đôi đúng câu có điểm cơ bản lớn nhất, tổng có thể đạt 15.900. Mốc huy hiệu vẫn giữ nguyên. Sau mỗi câu đúng từ 1 đến 50, người chơi được chọn Risk & Reward, không giới hạn thời gian quyết định. Sai, hết giờ hoặc thoát khi đang trả lời: mất toàn bộ điểm, trừ lần sai đầu khi đã kích hoạt quyền trả lời lại và vẫn còn thời gian. Câu cuối trả lời đúng hoặc bỏ qua sẽ tự động bảo toàn điểm thực tế; không có mốc bảo hiểm tự động. Nếu dừng ở lựa chọn Risk & Reward, điểm được giữ nguyên.

### 5 quyền trợ giúp (mỗi quyền một lần mỗi lượt)

| Quyền | Cách hoạt động |
|---|---|
| Nhân đôi điểm | Kích hoạt trước khi chốt; nếu câu hiện tại đúng thì cộng 2 lần điểm cơ bản của câu đó, không nhân điểm đã tích lũy. |
| Thêm 10 giây | Cộng đúng 10 giây vào thời gian còn lại. Vòng đếm hiển thị thời lượng đã mở rộng. |
| Loại bỏ 2 đáp án sai | Để lại 2 lựa chọn, trong đó có đáp án đúng; đáp án đã loại không thể chọn bằng chuột hay bàn phím. Nếu đã thử lại và một đáp án sai được loại, quyền này loại thêm đủ để còn 2 lựa chọn. |
| Cơ hội trả lời lại | Kích hoạt trước khi chốt. Nếu sai lần đầu, loại đáp án vừa chọn, không hiện đáp án đúng, giữ điểm và cho chọn lại trong thời gian còn lại. Sai lần hai hoặc hết giờ vẫn mất điểm. |
| Bỏ qua câu hỏi | Giữ nguyên điểm, không cộng điểm, không tính là trả lời đúng; chuyển thẳng sang câu tiếp theo. Dùng ở câu cuối sẽ kết thúc và bảo toàn điểm hiện có. |

Các quyền được đánh dấu đã dùng ngay khi kích hoạt, kể cả khi không tận dụng quyền nhân đôi hoặc quyền trả lời lại. Có thể kết hợp quyền trên cùng câu; các hiệu ứng riêng từng câu không chuyển sang câu sau. Không thể dùng quyền khi đang quyết định Risk & Reward, đã hết giờ hoặc đã kết thúc. Chơi lại cấp lại đủ 5 quyền. Điểm dự kiến ở Risk & Reward dựa trên điểm thực tế đang tích lũy, không phải điểm cơ bản giả định. 


Thang điểm được tính theo số câu ngân hàng và 5 cấp độ hiện có. Nếu cập nhật dữ liệu, giao diện tự hiển thị số câu mới.


| Điểm bảo toàn (từ) | Hạng quà | Quà minh họa |
|---:|---|---|
| 500 | Bronze | Sticker Prudential |
| 1.500 | Silver | Bút và sổ tay |
| 3.000 | Gold | Túi Tote |
| 8.000 | Platinum | Bình giữ nhiệt |
| 15.000 | Diamond | Bộ quà tặng cao cấp |

Chưa đạt 500 điểm vẫn có thể bảo toàn điểm nhưng không có hạng quà. Hạng quà là mốc cao nhất đạt được, không cộng dồn quà; khi điểm tăng nhưng chưa đạt mốc mới, hạng quà không đổi. Các quà chỉ là minh họa, chưa có đổi quà thực tế. Điều chỉnh thang điểm và danh sách quà trong `engine.js` (STAGE_TARGETS, REWARDS). Ngân hàng cũ chỉ có ba mức vẫn chạy theo 5 câu Dễ, 5 câu Trung bình, 5 câu Khó.

### Ngân hàng Acumen L1

| Cấp độ | Nguồn | Số câu trong ngân hàng | Câu trong mỗi lượt |
|---|---|---:|---|
| Siêu dễ | Bộ 5 câu khởi động | 5 | 1–5 |
| Dễ | Bộ 30 câu chính thống, nhóm nhận biết | 15 | 6–20 |
| Trung bình | Bộ 30 câu chính thống, nhóm yêu cầu hiểu/nhớ chi tiết | 15 | 21–35 |
| Khó | Bộ 16 câu nâng cao | 8 | 36–43 |
| Siêu khó | Bộ 16 câu nâng cao | 8 | 44–51 |

Cách chia bộ 30 và 16 theo độ khó là phân loại kỹ thuật đề xuất; có thể điều chỉnh sau. Trường sourceGroup và sourceNumber cho phép tìm về đúng câu trong bộ gốc. Giữ nguyên thứ tự đáp án, không xáo A–D (có các lựa chọn như “A, B, C đúng”). Câu 12 trong bộ 30 có phần điền chỗ trống gồm hai đoạn; câu 23 có bốn đáp án trên một đoạn Word; câu 30 có đánh số tự động: đã chuyển đủ vào JSON. Bỏ các nhãn số thứ tự câu và A–D cũ khi chuyển đổi vì game tự hiện các nhãn.

**Cần rà soát nguồn trước khi dùng chính thức:** Câu 03 của bộ 30 (ID 8) về rủi ro loại trừ được đánh dấu C trong tài liệu, mặc dù A và B có diễn đạt trái nhau. Giữ C theo nguồn, chưa tự sửa. Dữ liệu GitHub Pages công khai có thể xem được cả câu hỏi và đáp án; chỉ tải lên nếu được phép công bố.

## 3. Đưa lên GitHub Pages

**Bản cập nhật V1.5 từ V1.4.2:** ZIP gồm index.html, style.css, engine.js, game.js, 5 icon trong assets/lifelines, README, script preview và các bài kiểm thử. Không cần tải lại nhạc, ảnh nền, huy hiệu hoặc ngân hàng câu hỏi.


1. Mở repository `PRU-Million-Challenge` hiện có. GitHub Pages công khai không phải nơi lưu nội dung đào tạo mật; chỉ dùng bộ câu hỏi được phép công khai.
2. Chọn **Add file → Upload files**. Giải nén ZIP. Sau khi xác nhận quyền sử dụng các tài nguyên, kéo **nội dung ZIP đã giải nén** vào repository (không upload nguyên ZIP hay cả thư mục bao ngoài). Đảm bảo `index.html`, `style.css`, `game.js` nằm ở gốc, các thư mục assets giữ đúng cấu trúc. Có thể ghi đè các file cùng tên; không cần xoá repo cũ. Nếu không có quyền webfont, áp dụng phương án dùng Arial ở trên trước khi upload. Giữ nguyên repository `PRU-Million-Challenge` và URL cũ để QR và các link đã chia sẻ vẫn hoạt động.
3. Commit thay đổi vào `main`. Không cần chỉnh Settings → Pages nếu đã bật. Đợi GitHub tự triển khai.
4. Mở lại website, kiểm tra Home, Gameplay và một lượt chơi trên PC và điện thoại. QR tự động vẫn sử dụng URL hiện tại, không chuyển tiếp phiên chơi đang diễn ra.

Ví dụ URL: `https://USERNAME.github.io/pru-quiz/`. Không cố định username trong mã nguồn. Bộ mã QR cục bộ hỗ trợ URL tối đa 106 byte UTF-8. Với URL dài hơn, giao diện vẫn có nút sao chép link.

Hướng dẫn chính thức của GitHub: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 4. Cập nhật câu hỏi

Sheet `Questions` của Excel có header: `ID, Question, A, B, C, D, Correct, Difficulty`.
Đáp án: `A/B/C/D`; độ khó: `VeryEasy/Easy/Medium/Hard/VeryHard`. Mỗi ID là số nguyên dương duy nhất. Không bỏ trống câu hỏi hoặc đáp án. Ngân hàng phải có ít nhất một câu. Toàn bộ câu hợp lệ được đưa vào mỗi lượt, theo thứ tự cấp độ.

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
  music.js           Logic nhạc nền xuyên suốt
  questions.json     51 câu Acumen L1
  assets/qr.js       Tạo QR cục bộ
  assets/images/     Desktop, Mobile, dải lụa
  assets/audio/      Nhạc nền welcome.mp3
  assets/lifelines/  5 icon quyền trợ giúp
  assets/badges/     5 huy hiệu
  assets/fonts/      Font cung cấp (kiểm tra quyền web trước khi đăng)
  scripts/build_preview.py  Tạo HTML chơi thử độc lập
  scripts/           Chuyển Excel thành JSON
  tests/             Kiểm tra logic
  README.md          Hướng dẫn này
```

Đáp án đúng nằm trong JavaScript/JSON phía client vì đây là trò chơi tĩnh tự luyện tập, không phải hệ thống thi chính thức có giám sát. Không có tài khoản, không thu dữ liệu cá nhân, không cần backend hoặc cơ sở dữ liệu. Điểm và hạng quà chỉ tồn tại trong lượt chơi phía trình duyệt, không phải bằng chứng nhận quà. Chương trình đổi quà thật cần backend để xác thực người chơi, quản lý lượt và kiểm tra điểm/chống sửa điểm, cùng ngân sách và quy định trao thưởng được duyệt.

Kiểm thử logic: `node tests/engine.test.js`.


## 6. Nhạc nền xuyên suốt

File `assets/audio/welcome.mp3` được tích hợp sẵn. Game thử tự động phát nhạc có tiếng ngay khi mở; nếu trình duyệt chặn autoplay, nhạc bắt đầu ở lần bấm/chạm/phím đầu tiên, kể cả nút Bắt đầu. Cùng một audio player phát lặp liên tục qua trang chủ, luật chơi, câu hỏi, lựa chọn tiếp tục/dừng, kết quả và chơi lại. Không có nút bật/tắt nhạc trên giao diện, không dừng hoặc reset audio khi đổi màn hình; không dùng lại thiết lập tắt nhạc của bản cũ. Âm lượng là 32% trên trình duyệt hỗ trợ chỉnh âm lượng qua JavaScript. Người dùng vẫn có thể tắt tiếng bằng trình duyệt/thiết bị; hệ điều hành hoặc trình duyệt có thể tạm ngưng nhạc nếu tab chạy nền.

Nếu giấy phép nhạc không cho phép đăng công khai file MP3, không upload file âm thanh và đổi `data-track="assets/audio/welcome.mp3"` thành `data-track=""` trong `index.html`; game vẫn chạy bình thường.


## 7. Kiểm tra V1.5

Kiểm thử: `node tests/engine.test.js`, `node tests/lifelines.test.cjs`, `node tests/ui.test.cjs`, `node tests/music.test.cjs`. Đã kiểm tra cả 5 quyền dùng một lần, phối hợp quyền, giới hạn thời gian, nhánh câu cuối, điểm dự báo và cấp lại quyền khi chơi lại. Đã thử mô phỏng đến câu 51, dừng ở 50 vị trí, sai/hết giờ/thoát tại từng câu, huy hiệu, nhạc có/không có tệp và xử lý autoplay bị chặn. Đã kiểm tra tệp MP3 với FFmpeg, thời lượng được giữ nguyên; điều khiển âm thanh được thử bằng mô phỏng. Chưa kiểm tra phát nhạc hoặc giao diện trực tiếp trên trình duyệt thực do môi trường thiếu Chromium binary. Kiểm tra lại trên PC và điện thoại sau khi triển khai.

Tạo lại preview: `python3 scripts/build_preview.py`.
