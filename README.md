# interview

Website **Mobile Interview**: ôn phỏng vấn mobile theo nền tảng (**Flutter**, **Android** — Kotlin/Java, **iOS** — Swift, **React Native**) và rank (Fresher → Junior → Middle → Senior). Chọn nền tảng ở góc phải menu hoặc trên trang chủ; mỗi nền tảng có ngân hàng câu hỏi, quiz, lịch ôn và tiến độ riêng:

- **Ôn luyện**: câu hỏi phỏng vấn kèm đáp án mẫu, lọc theo chủ đề/trạng thái, tìm kiếm, đánh dấu _Đã thuộc_ / _Cần ôn lại_, chế độ **Flashcard**.
- **Quiz**: trắc nghiệm 4 đáp án theo rank hoặc tổng hợp, chọn chủ đề và số câu. Chế độ _Luyện tập_ (giải thích ngay) và _Thi thử_ (đếm giờ). Có màn xem lại bài và nút làm lại câu sai.
- **Thách đấu bạn bè (1v1)**: làm đề 10 câu _Thi thử_ (nút _Tạo đề thách đấu_ ở trang Quiz, hoặc từ kết quả bất kỳ bài Thi thử 5–30 câu), site tạo một phòng thi có link riêng. Bạn bè mở link làm đúng bộ câu đó (đáp án xáo trộn) rồi so điểm trực tiếp: thẻ so điểm hai bên, đúng/sai từng câu, bảng điểm của phòng. Lưu trên Supabase (xem [Bật thách đấu](#bật-thách-đấu-supabase)).
- **Ảnh chia sẻ**: ảnh 1080×1080 vẽ ngay trên trình duyệt cho kết quả quiz, chuỗi ngày học (tự chúc mừng khi chạm mốc 7, 14, 21, 30... ngày) và thách đấu. Bảng chia sẻ có nút chia sẻ ảnh (điện thoại), tải/copy ảnh, mở Facebook, LinkedIn, Threads, X kèm nội dung soạn sẵn.
- **Bảng xếp hạng**: bài _Thi thử_ đề chuẩn (20 câu, không lọc chủ đề) được xếp hạng theo nền tảng × rank (và Tổng hợp), có bảng _Tuần này_ và _Mọi thời đại_. Người thi tự đặt biệt danh, không cần đăng nhập. Điểm lưu trên Supabase (xem [Bật bảng xếp hạng](#bật-bảng-xếp-hạng-supabase)).
- **Ôn hôm nay**: ôn tập ngắt quãng (hộp Leitner 1 → 3 → 7 → 14 → 30 → 60 ngày). Mỗi ngày gồm các câu đến hạn + vài câu mới; tự chấm _Quên / Khó / Nhớ_. Số câu cần ôn hiện trên menu.
- **Phỏng vấn thử**: bốc câu ngẫu nhiên theo rank (xen kẽ chủ đề), đếm giờ, ghi âm câu trả lời ngay trên trình duyệt để nghe lại, tự chấm; câu chưa tốt tự vào lịch ôn.
- **Ôn theo JD** (`#/<track>/jd`, không có tab riêng: nằm trong mục Phỏng vấn thử, mở từ thẻ ở Trang chủ, ô JD của Phỏng vấn thử, thẻ Quiz theo JD ở trang Quiz và trang Việc làm): dán mô tả công việc hoặc bấm chọn stack (Bloc, Riverpod, Clean Architecture, MethodChannel, CI/CD, Unit Test...). Site nhận ra kỹ năng và rank (theo chức danh hoặc số năm kinh nghiệm), rồi gom câu hỏi phỏng vấn và câu quiz sát nhất thành một danh sách ôn riêng, lưu trên trình duyệt. Câu nhắc trực tiếp kỹ năng của JD đứng đầu, kỹ năng càng đặc thù (Riverpod so với API) càng được ưu tiên; sau đó là câu cùng chủ đề. Mỗi danh sách (`#/<track>/jd/<id>`) có độ sẵn sàng theo từng kỹ năng (cách tính như bản đồ lỗ hổng), ôn từng câu, **Quiz theo JD** 10 câu (`#/<track>/quiz?jd=<id>`) và **Phỏng vấn thử theo JD** (`#/<track>/interview?jd=<id>`), rải đều các kỹ năng và ưu tiên câu đang sai hoặc chưa làm. Kỹ năng không có câu nào hiện nút góp câu hỏi. JD dán nhầm nền tảng thì site gợi ý chuyển sang nền tảng phù hợp.
- **Cấp tốc trước buổi phỏng vấn** (`#/<track>/cram/<rank>`, không có tab riêng: mở từ thẻ ⚡ ở Trang chủ và dòng gợi ý ở Phỏng vấn thử): khi chỉ còn 24–48 giờ. Chọn rank để có 15–20 **câu tủ** (xếp theo mức hay được hỏi), mỗi câu kèm 2–4 **ý chính phải nhắc** khi trả lời trong 30 giây. **Luyện 30 giây**: đọc câu, trả lời thành tiếng khi đồng hồ chạy, rồi tick những ý chính đã nhắc; đủ mọi ý thì câu tính là _nói được_, thiếu thì _chưa chắc_ (có nút luyện lại / thêm vào Ôn hôm nay). Đặt **giờ phỏng vấn** để xem đếm ngược và việc nên làm theo thời gian còn lại; thẻ ở Trang chủ được đưa lên đầu khi buổi phỏng vấn còn dưới 3 ngày. **Checklist trước giờ G**: câu chuyện bản thân, tình huống dễ bị khớp (giải thích trade-off kiến trúc kèm ví dụ theo nền tảng, câu hỏi "mình chưa làm sâu phần này", bí câu hỏi, bị phản biện...) có câu mẫu, và phần hậu cần.
- **Lộ trình 35 ngày** (chỉ Flutter): lộ trình ~5 phút/ngày từ phiên bản đầu tiên. Tiến độ cũ vẫn được giữ.
- **Tiến độ**: chuỗi ngày học, mức độ thuộc bài theo rank, lịch sử quiz, sao lưu/khôi phục JSON.
- **Bản đồ lỗ hổng kiến thức** (trang Tiến độ): mỗi chủ đề một ô màu _Hổng / Chưa vững / Vững_, gộp kết quả quiz và phần tự chấm khi ôn (Ôn luyện, Ôn hôm nay, Phỏng vấn thử), ưu tiên lần làm gần nhất; ô ít dữ liệu có viền nét đứt. Nút **Luyện riêng phần hay sai** (trang Tiến độ, Quiz, Trang chủ, `#/<track>/quiz?drill=1`) tạo bài 10 câu _Luyện tập_ tập trung vào tối đa 3 chủ đề yếu nhất, hỏi lại câu đang sai trước rồi tới câu mới cùng chủ đề; kết quả hiện độ vững từng chủ đề trước → sau bài luyện.
- **Cộng đồng**: người dùng đóng góp câu hỏi, đề xuất tính năng, góp ý nội dung, báo lỗi, hỏi đáp; có Roadmap và trạng thái xử lý từng yêu cầu (dữ liệu lấy từ GitHub Issues). Câu hỏi được duyệt hiển thị tên người đóng góp.
- **Việc làm**: theo từng nền tảng, có lối tắt sang trang tìm kiếm đã lọc sẵn (chọn được Toàn quốc / Hà Nội / TP.HCM / Đà Nẵng) trên ITviec, TopDev, TopCV, VietnamWorks, CareerViet, LinkedIn, kèm tin tuyển dụng do cộng đồng đăng (GitHub Issues).
- **Chia sẻ**: mỗi câu có trang riêng `#/q/<id>` và link chia sẻ `s/<id>.html` với ảnh/tiêu đề preview riêng khi đăng lên Facebook, Zalo. Link thách đấu và link kèm ảnh kết quả đi qua `thach-dau/` (ảnh preview `assets/og-challenge.png`) rồi chuyển vào app.
- **SEO**: site dùng `#hash` nên Google chỉ thấy trang chủ. `scripts/build-pages.mjs` sinh trang HTML tĩnh có sẵn nội dung cho từng câu (`s/<id>.html`), cho từng nền tảng / rank / chủ đề (`phong-van/...`) và `sitemap.xml`. Đáp án nằm trong ô bấm để xem, Google vẫn đọc được.
- **Cài như app (PWA)**: cài lên màn hình chính điện thoại, học được cả khi offline.

Đây là site tĩnh thuần HTML/CSS/JS (ES modules): không cần build, không có dependency. Tiến độ được lưu trong `localStorage` của trình duyệt; riêng bảng xếp hạng gửi biệt danh và điểm thi lên Supabase.

## Chạy local

ES modules không chạy qua `file://`, nên cần một static server:

```bash
python3 -m http.server 8000
# mở http://localhost:8000
```

## Deploy (GitHub Pages)

Repo đang deploy từ nhánh `main`, thư mục gốc. Chỉ cần commit và push, Pages sẽ tự build lại. File `.nojekyll` giúp Pages phục vụ nguyên trạng các file, không qua Jekyll.

## Cấu trúc

```
index.html              khung trang + nav
css/styles.css          giao diện (dark/light)
js/main.js              router dạng hash theo track (#/android/study/junior, #/ios/quiz, ...);
                        link không có track (#/study/junior) tự chuyển sang track đang chọn
js/store.js             lưu tiến độ trong localStorage
js/mastery.js           độ vững theo chủ đề (bản đồ lỗ hổng) + chọn câu cho bài Luyện phần hay sai
js/jd.js                Ôn theo JD: nhận diện kỹ năng / rank / nền tảng trong JD, chấm độ liên quan từng câu, chọn câu cho quiz và phỏng vấn thử
js/utils.js             escape HTML, tô màu code (Dart, Kotlin, Java, Swift, TS/JSX, XML), helpers
js/views/               home, study, review (Ôn hôm nay), quiz (gồm cả phòng thách đấu #/<track>/challenge/<mã>),
                        leaderboard (Bảng xếp hạng), interview (Phỏng vấn thử), jd (Ôn theo JD), cram (Cấp tốc),
                        roadmap, progress, jobs (Việc làm), community, question (#/q/<id>)
js/pwa.js, sw.js        đăng ký service worker, cài app, cache offline (network-first)
manifest.webmanifest    thông tin PWA (tên, icon, shortcut)
assets/                 icon app, og.png (preview trang chủ), og-<track>.png (preview trang chia sẻ)
s/<id>.html             trang tĩnh từng câu: link chia sẻ + trang cho Google (sinh bởi scripts/build-pages.mjs)
phong-van/              trang tổng hợp tĩnh theo nền tảng / rank / chủ đề (SEO)
quyen-rieng-tu/         chính sách quyền riêng tư (sinh bởi scripts/pages.mjs, sửa nội dung ở privacyPage())
sitemap.xml             danh sách trang tĩnh, gửi cho Google Search Console
js/config.js            repo GitHub dùng cho trang Cộng đồng, Supabase cho bảng xếp hạng
js/leaderboard.js       gọi API bảng xếp hạng (Supabase RPC), luật đề chuẩn, kiểm tra biệt danh
js/challenge.js         gọi API phòng thách đấu (ch_create, ch_get, ch_submit), link thach-dau/
js/sharecard.js         vẽ ảnh chia sẻ bằng canvas, bảng chia sẻ (Facebook, LinkedIn, Threads, X), chúc mừng mốc streak
supabase/leaderboard.sql  bảng + hàm SQL của bảng xếp hạng (chạy một lần trong Supabase)
supabase/challenge.sql  bảng + hàm SQL của thách đấu (chạy sau leaderboard.sql)
thach-dau/              trang chuyển hướng cho link thách đấu / thử sức, có thẻ preview (sinh bởi scripts/pages.mjs)
js/community.js         đọc GitHub Issues (cache + ETag), map label → trạng thái
js/jobs.js              trang tuyển dụng ngoài theo track, đọc tin tuyển dụng (label `type: job`)
.github/ISSUE_TEMPLATE/ form đóng góp (6 loại, gồm tin tuyển dụng) trên GitHub
.github/labels.json     label loại + trạng thái, được workflow labels.yml tự tạo
data/meta.js            danh sách rank (dùng chung)
data/tracks.js          danh sách track: tên, tiền tố id, ngôn ngữ code mặc định, mô tả rank, chủ đề,
                        từ khoá nhận diện JD (keywords) và kỹ năng gợi ý của Ôn theo JD (skills)
data/index.js           tải dữ liệu từng track khi cần (dynamic import) + các hàm truy vấn
data/<track>/index.js   gom dữ liệu của track (flutter, android, ios, react-native)
data/<track>/questions/<rank>.js  câu hỏi phỏng vấn theo rank
data/<track>/quiz/<rank>.js       câu quiz trắc nghiệm theo rank
data/<track>/cram.js    câu tủ của chế độ Cấp tốc: 15–20 câu mỗi rank + ý chính (tải riêng khi mở trang Cấp tốc)
data/checklist.js       checklist trước giờ G của chế độ Cấp tốc (dùng chung mọi track, có ví dụ riêng từng track)
data/flutter/roadmap.js lộ trình 35 ngày của Flutter (mỗi câu có rank + topic)
scripts/validate.mjs    kiểm tra schema dữ liệu, danh sách cache offline, trang chia sẻ
scripts/generate.mjs    sinh thêm câu hỏi/quiz bằng Gemini API (workflow generate-questions.yml chạy mỗi thứ Bảy)
scripts/schema.mjs      quy ước dữ liệu dùng chung cho validate.mjs và generate.mjs
scripts/mkt/            script cho agent marketing: chọn câu của ngày, số liệu, đăng X/Threads, dựng video
```

Ngân hàng câu hỏi Flutter của mỗi rank = `data/flutter/questions/<rank>.js` + các câu trong lộ trình có `rank` tương ứng.

Thêm một nền tảng mới: khai báo trong `data/tracks.js`, tạo `data/<track>/` giống các track khác, thêm file vào `PRECACHE` của `sw.js`, tạo ảnh `assets/og-<track>.png`, rồi chạy `node scripts/build-pages.mjs` và `node scripts/validate.mjs`.

## Bật bảng xếp hạng (Supabase)

Bảng xếp hạng cần một nơi lưu điểm chung nên dùng [Supabase](https://supabase.com) (gói miễn phí là đủ). Khi `SUPABASE_URL` / `SUPABASE_KEY` trong `js/config.js` còn trống, menu _Bảng xếp hạng_ và các gợi ý trong Quiz tự ẩn.

1. Tạo project mới trên Supabase (nên chọn region Singapore cho gần Việt Nam).
2. Vào **SQL Editor**, dán toàn bộ `supabase/leaderboard.sql` rồi bấm **Run**. File chạy lại nhiều lần cũng được, không mất dữ liệu.
3. Vào **Project Settings → API Keys**, copy **Project URL** và **publishable key** (hoặc `anon` key kiểu cũ), điền vào `js/config.js`:
   ```js
   export const SUPABASE_URL = "https://<project>.supabase.co";
   export const SUPABASE_KEY = "sb_publishable_...";
   ```
4. Commit và push. Menu _Bảng xếp hạng_ sẽ hiện.

Key này được phép công khai: hai bảng bật RLS và không có policy, trình duyệt chỉ gọi được 3 hàm `lb_set_nickname`, `lb_submit`, `lb_board`. Mỗi máy tự sinh một mã người chơi bí mật (nằm trong file sao lưu ở trang Tiến độ, nên chuyển máy vẫn giữ được biệt danh); bảng xếp hạng không bao giờ trả về mã này.

Luật tính hạng:

- Chỉ tính bài _Thi thử_ đúng 20 câu, không lọc chủ đề, không phải "Làm lại câu sai". Nút _Thi ngay_ trên trang Bảng xếp hạng mở thẳng đề chuẩn (`#/<track>/quiz?rank=<rank>&ranked=1`).
- Xếp theo số câu đúng; bằng điểm thì ai làm nhanh hơn đứng trên, rồi tới ai nộp sớm hơn. Mỗi người chỉ tính bài tốt nhất trên từng bảng.
- Bảng tuần tính từ 0h thứ Hai, giờ Việt Nam.
- Lần đầu thi đề chuẩn, màn kết quả hỏi biệt danh (có thể bỏ qua). Từ lần sau điểm tự gửi lên.

Chống gian lận chỉ ở mức cơ bản: đáp án nằm sẵn trong file JS nên ai cố tình vẫn gian lận được. Máy chủ từ chối kết quả bất thường (khác 20 câu, dưới 2 giây/câu, quá giờ), giới hạn 1 bài/30 giây cho mỗi bảng và 100 bài/ngày cho mỗi người. Biệt danh dài 2–20 ký tự, không trùng (không phân biệt hoa thường), có lọc vài từ tục: muốn thêm từ thì sửa mảng trong `lb_clean_nickname` rồi chạy lại file SQL.

Quản trị trong **SQL Editor** của Supabase:

```sql
-- Xem bài nộp gần đây
select p.nickname, s.* from lb_scores s join lb_players p on p.id = s.player_id order by s.created_at desc limit 50;
-- Xoá một bài bất thường
delete from lb_scores where id = 123;
-- Đổi tên người chơi
update lb_players set nickname = 'Tên mới' where lower(nickname) = lower('tên cũ');
-- Xoá người chơi cùng toàn bộ điểm
delete from lb_players where lower(nickname) = lower('tên');
```

Project miễn phí của Supabase tự tạm dừng nếu cả tuần không có request nào. Khi đó bật lại trong dashboard; trong lúc tạm dừng, trang Bảng xếp hạng chỉ báo không kết nối được, các phần khác của site vẫn chạy bình thường.

## Bật thách đấu (Supabase)

Thách đấu dùng chung project Supabase và mã người chơi với bảng xếp hạng. Sau khi bảng xếp hạng đã chạy:

1. Vào **SQL Editor**, dán toàn bộ `supabase/challenge.sql` rồi bấm **Run** (chạy lại nhiều lần cũng được). File dùng hàm `lb_clean_nickname` của `leaderboard.sql` để lọc tên.
2. Không cần đổi gì trong `js/config.js`. Khi chưa chạy file SQL, nút tạo phòng báo "Tính năng thách đấu chưa được bật trên máy chủ".

Cách hoạt động:

- Người tạo làm bài _Thi thử_ (5–30 câu, nút _Tạo đề thách đấu_ mặc định 10 câu) rồi bấm _Tạo link thách đấu_. Máy chủ tạo phòng có mã 6 ký tự (không có 0/O/1/I/L), lưu danh sách câu và kết quả người tạo.
- Link gửi đi có dạng `thach-dau/?c=<mã>&t=<track>`. Trang này có thẻ preview riêng và không đặt `og:url`, để Facebook không bỏ mất mã phòng khỏi link.
- Người nhận làm cùng bộ câu theo đúng thứ tự (chỉ xáo đáp án), 45 giây/câu. Mỗi người chỉ tính lần nộp đầu tiên; làm lại để luyện thì không gửi điểm. Bảng điểm xếp theo số câu đúng, bằng điểm thì ai nhanh hơn đứng trên.
- Kết quả gửi lên dạng chuỗi đúng/sai từng câu (`1`, `0`, `-` cho câu đã bị xoá khỏi site), máy chủ tự đếm điểm. Luật thời gian giống bảng xếp hạng (2–45 giây/câu). Giới hạn: 1 phòng/15 giây và 30 phòng/ngày cho mỗi người tạo, 100 người/phòng, 200 bài nộp/ngày cho mỗi người.

Quản trị trong **SQL Editor**:

```sql
-- Phòng mới tạo gần đây kèm số người tham gia
select r.code, r.track, r.rank, r.created_at, count(e.*) as players
from ch_rooms r left join ch_entries e on e.room_code = r.code
group by r.code order by r.created_at desc limit 50;
-- Xoá một phòng (xoá luôn bảng điểm)
delete from ch_rooms where code = 'K7M2QX';
-- Xoá một người khỏi phòng
delete from ch_entries where room_code = 'K7M2QX' and lower(name) = lower('tên');
```

Mạng xã hội: Facebook và LinkedIn chỉ nhận link khi chia sẻ từ web (ảnh preview lấy từ trang `thach-dau/`), nên bảng chia sẻ copy sẵn nội dung để dán và gợi ý tải ảnh để đính kèm. Threads và X nhận cả nội dung lẫn link. Trên điện thoại, nút _Chia sẻ ảnh_ gửi thẳng ảnh qua bảng chia sẻ của hệ điều hành (Zalo, Messenger, Instagram...). Lượt bấm chia sẻ được đếm ở mục Events của GoatCounter (`share/<loại>/<kênh>`, `challenge/create`, `challenge/submit`, `streak/<số ngày>`).

## Thống kê truy cập

Site dùng [GoatCounter](https://www.goatcounter.com) (miễn phí, không dùng cookie nên không cần banner xin đồng ý). Xem số liệu tại https://interview.goatcounter.com.

- Site dùng hash route (`#/quiz`, `#/study/junior`) nên `index.html` tắt đếm tự động (`no_onload`), còn `js/analytics.js` đếm mỗi lần đổi trang. Đường dẫn được gửi dạng `/flutter-prep/#/quiz` (bỏ phần `?query`).
- Lượt xem từ `localhost` không được tính.
- Muốn bỏ qua lượt truy cập của chính bạn: vào Settings của GoatCounter và thêm IP của bạn vào mục bỏ qua.

## Marketing tự động

Hai routine của Claude Code (chạy trên cloud theo lịch, quản lý tại https://claude.ai/code/routines) dùng các script trong `scripts/mkt/`:

- **Đăng bài hằng ngày** (20h giờ Việt Nam): đăng một câu phỏng vấn lên X và Threads. Tối Chủ nhật đổi thành bài vinh danh top bảng xếp hạng tuần.
- **Video hằng ngày** (19h): dựng một video dọc 1080×1920 khoảng 30 giây (câu hỏi, đếm ngược 5 giây, đáp án, lời mời vào trang) bằng `scripts/mkt/video.py`. Video được xuất bản thành một trang riêng tư trên Claude, kèm nút lưu video và caption, để tự đăng Reels / TikTok. Video không có nhạc: chọn nhạc ngay trong app khi đăng.
- **Báo cáo tuần** (22h Chủ nhật): ghi báo cáo vào Claude Docs gồm lượt xem, bảng xếp hạng, issue cộng đồng, gợi ý nội dung/SEO, bản nháp bài cho nhóm Facebook/LinkedIn (đăng tay) và lịch câu tuần tới.

```bash
node scripts/mkt/pick.mjs            # câu của hôm nay; --next 7 để xem lịch tuần tới
node scripts/mkt/stats.mjs           # số liệu dạng JSON; thêm "leaderboard" để chỉ lấy bảng xếp hạng
node scripts/mkt/post.mjs --x x.txt --threads threads.txt --dry-run   # kiểm tra độ dài, bỏ --dry-run để đăng
node scripts/mkt/pick.mjs --video    # câu cho video hôm nay (lịch riêng, không trùng bài viết)
pip install pillow imageio-ffmpeg && python3 scripts/mkt/video.py render video.json out/   # dựng video, xem mô tả video.json đầu file
```

Font trong `scripts/mkt/fonts/` (Be Vietnam Pro, JetBrains Mono) dùng giấy phép SIL Open Font License, kèm file OFL.

Token đặt trong biến môi trường của environment chạy routine, không đưa vào repo: `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, `X_ACCESS_SECRET`, `THREADS_ACCESS_TOKEN`, `GOATCOUNTER_TOKEN` và `GITHUB_TOKEN` (tuỳ chọn, chỉ cần quyền đọc public repo). Kênh nào thiếu token thì script bỏ qua. Token Threads hết hạn sau 60 ngày.

## Quản lý trang Cộng đồng

Mỗi đóng góp là một **GitHub Issue** trong repo này. Trang Cộng đồng đọc issues qua GitHub API công khai (không cần token), nên bạn chỉ cần thao tác trên GitHub:

| Trạng thái trên web | Cách đặt trên GitHub |
| --- | --- |
| Mới | Issue đang mở, chưa có label `status: ...` |
| Đang xem xét | Gắn label `status: reviewing` |
| Đã lên kế hoạch | Gắn label `status: planned` (hiện ở cột Roadmap) |
| Đang thực hiện | Gắn label `status: in progress` |
| Đã hoàn thành | Close issue → **Close as completed** |
| Không thực hiện | Close issue → **Close as not planned** (nên để lại comment giải thích) |

- **Loại đóng góp** do issue template tự gắn: `type: question`, `type: feature`, `type: content`, `type: bug`, `type: discussion`, `type: job`.
- **Tin tuyển dụng** (`type: job`) không hiện ở trang Cộng đồng mà ở trang **Việc làm**, lọc theo trường "Nền tảng". Tin tự ẩn sau 60 ngày; gỡ tin sớm (tuyển xong, spam) bằng cách close issue.
- **Bình chọn** = số reaction 👍 trên issue. **Phản hồi** = comment; comment của owner/collaborator có nhãn "Quản trị".
- Các label được workflow `.github/workflows/labels.yml` tự tạo khi push. Muốn đổi màu hay mô tả thì sửa `.github/labels.json`.
- Câu hỏi được duyệt thì thêm vào `data/<track>/questions/<rank>.js` hoặc `data/<track>/quiz/<rank>.js` kèm `by: "<github-username>", issue: <số issue>` để ghi công người đóng góp, rồi close issue với **Close as completed**.
- GitHub giới hạn 60 request/giờ cho mỗi IP khi không đăng nhập. Trang cache 1 phút và dùng ETag (request không đổi trả 304, không bị tính vào giới hạn). Nếu vẫn bị giới hạn, trang hiển thị dữ liệu đã lưu kèm thông báo.

## Thêm câu hỏi

Câu hỏi phỏng vấn (`data/<track>/questions/<rank>.js`):

```js
{
  id: "and-jun-q26",      // <tiền tố track>-<fre|jun|mid|sen>-q<số>; Flutter không có tiền tố track (jun-q31)
  topic: "coroutines",    // key trong `topics` của track (data/tracks.js)
  q: "Câu hỏi, dùng `backtick` cho code inline",
  a: "Đáp án mẫu",
  code: "optional: đoạn code nhiều dòng (hiển thị cùng đáp án)",
  lang: "java",           // optional: chỉ khi code khác ngôn ngữ mặc định của track (dart, kotlin, java, swift, ts, xml)
  doc: "https://docs.flutter.dev/perf/impeller", // optional: link https tới tài liệu chính thức, hiện nút "Đọc thêm trong tài liệu"
  by: "octocat",          // optional: GitHub username người đóng góp
  issue: 12,              // optional: số issue trên trang Cộng đồng (cần có `by`)
}
```

Trường `doc` dùng được cho cả câu quiz. Chỉ gắn link trang tài liệu chính thức đã mở thử, đúng chủ đề của câu hỏi.

Tiền tố track: Android `and`, iOS `ios`, React Native `rn`. Ngôn ngữ code mặc định: Flutter `dart`, Android `kotlin`, iOS `swift`, React Native `ts` (TypeScript + JSX).

Câu quiz (`data/<track>/quiz/<rank>.js`):

```js
{
  id: "and-jun-m41",
  topic: "async",
  q: "Câu hỏi",
  code: "optional",
  options: ["A", "B", "C", "D"],   // đúng 4 đáp án
  answer: 0,                       // index đáp án đúng
  explain: "Vì sao đúng / vì sao đáp án dễ nhầm lại sai",
}
```

App tự xáo trộn thứ tự đáp án, nên **không** viết đáp án kiểu "Cả A và B" hay "Tất cả các đáp án trên".

Câu tủ của chế độ Cấp tốc (`data/<track>/cram.js`) trỏ tới câu hỏi phỏng vấn có sẵn, mỗi rank 15–20 câu, câu hay được hỏi nhất đứng đầu:

```js
junior: [
  {
    id: "jun-q01", // câu hỏi phỏng vấn của đúng rank đó (Flutter: kể cả câu lộ trình có rank tương ứng)
    keys: [        // 2–4 ý, mỗi ý ≤ 160 ký tự, tổng ≤ 400 ký tự (~30 giây nói); ý đầu là câu trả lời cốt lõi
      "Type promotion chỉ áp dụng khi compiler chắc giá trị không đổi: biến local, hoặc field private + `final`",
      "Cách xử lý: copy ra biến local hoặc `if (user.name case final name?)`, tránh rải `!`",
    ],
  },
],
```

Xoá hoặc đổi id một câu hỏi thì nhớ sửa `cram.js` theo (validator báo nếu id không còn).

Sau khi thêm/sửa câu hỏi, tạo lại trang tĩnh rồi chạy kiểm tra (cần Node 18+):

```bash
node scripts/build-pages.mjs              # cập nhật s/, phong-van/, sitemap.xml
node scripts/validate.mjs                 # mọi track + cache offline + trang tĩnh
node scripts/validate.mjs android         # chỉ kiểm tra dữ liệu một track
node scripts/validate.mjs android junior  # chỉ một rank của một track
```

Thêm file JS/CSS mới thì nhớ thêm vào danh sách `PRECACHE` trong `sw.js` (validator sẽ báo nếu thiếu), và tăng `CACHE` (`interview-v2` → `interview-v3`) nếu muốn xoá cache cũ trên máy người dùng.

## Tự sinh câu hỏi hằng tuần

Workflow `.github/workflows/generate-questions.yml` chạy lúc 07:30 thứ Bảy (giờ Việt Nam). Nó gọi `scripts/generate.mjs` để viết câu mới bằng Gemini API (free tier của Google, không tốn phí), tạo lại trang tĩnh, chạy `validate.mjs`, rồi mở một pull request. Câu mới chỉ lên site sau khi bạn đọc và merge pull request đó.

- Mỗi tuần một rank, xoay vòng Fresher → Junior → Middle → Senior. Mỗi nền tảng thêm 3 câu hỏi phỏng vấn và 3 câu quiz, tức 12 câu hỏi và 12 câu quiz mỗi tuần.
- Mỗi lô (một nền tảng × một rank) gọi API hai lượt: lượt viết, rồi lượt thẩm định độc lập. Lượt thẩm định tự giải từng câu quiz khi không thấy đáp án (ra đáp án khác thì câu bị loại) và soát lỗi kỹ thuật trong đáp án mẫu.
- Câu trùng với câu đã có hoặc sai định dạng bị loại. Link `doc` không mở được thì bị gỡ khỏi câu.
- Mô tả pull request liệt kê các câu được thêm và các câu bị loại kèm lý do.
- Nếu pull request của lần trước chưa merge, workflow bỏ qua lần chạy đó để không sinh trùng id.
- Chạy tay: tab Actions → Generate questions → Run workflow, chọn nền tảng, rank và số câu.

Cài đặt một lần:

1. Tạo API key miễn phí tại https://aistudio.google.com/apikey rồi lưu vào secret `GEMINI_API_KEY` của repo (Settings → Secrets and variables → Actions). Không bật billing cho project của key thì key chạy ở free tier.
2. Settings → Actions → General → Workflow permissions: bật **Allow GitHub Actions to create and approve pull requests**.

Lưu ý về free tier:

- Model mặc định là `gemini-4-hydrogen`. Giới hạn request theo phút và theo ngày tính theo project, xem tại https://aistudio.google.com/rate-limit. Một lần chạy theo lịch dùng 8 request (4 nền tảng × 2 lượt). Chạy tay với rank `all` dùng 32 request và có thể vượt quota ngày; khi đó script dừng, các lô đã xong vẫn vào pull request.
- Nếu model mặc định không đủ quota, đặt variable `GEMINI_MODEL` của repo (Settings → Secrets and variables → Actions → Variables) thành một model khác có free tier, ví dụ `gemini-3.8-flash`.
- Google dùng nội dung gửi qua free tier để cải thiện sản phẩm. Script chỉ gửi câu hỏi đã công khai trên site.

Chạy trên máy (không cần cài gì thêm, script chỉ dùng `fetch` của Node):

```bash
node scripts/generate.mjs --dry-run    # in prompt, không gọi API, không ghi file
GEMINI_API_KEY=... node scripts/generate.mjs --track android --rank senior --questions 5 --quiz 5
node scripts/build-pages.mjs && node scripts/validate.mjs
```

Prompt và model mặc định nằm ở đầu file `scripts/generate.mjs`.

## License

- **Code** (HTML, CSS, JS, script, SQL, workflow): [MIT](LICENSE).
- **Nội dung phỏng vấn**: [CC BY-NC 4.0](data/LICENSE). Gồm câu hỏi và đáp án mẫu trong `data/<track>/questions/`, câu quiz trong `data/<track>/quiz/`, lộ trình `data/flutter/roadmap.js`, và chính nội dung đó trong các trang tĩnh sinh ra ở `s/` và `phong-van/`. Người khác được chia sẻ và chỉnh sửa nếu ghi nguồn, nhưng không được dùng vào mục đích thương mại.
- **Font** trong `scripts/mkt/fonts/`: SIL Open Font License 1.1 của tác giả gốc (file `OFL-*.txt`).
