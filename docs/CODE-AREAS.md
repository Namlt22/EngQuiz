# Phân vùng mã nguồn: Tiếng Anh · Tiếng Trung · Dùng chung

Dự án có ba khu vực, phải tách biệt khi sửa:

| Khu vực | Gồm | Quy tắc |
|---|---|---|
| **Tiếng Anh** (`en`) | Trang gốc của khoá tiếng Anh (`/`, `/course` (khoá 20 ngày A1 · A2 · B1 · B2), `/games`, `/level-test`, `/review`, `/notebook`, `/chat`), code chỉ khoá tiếng Anh dùng (`components/quiz`, `components/theory`, `core/grading`, `lib/quiz-sets`, mọi file `*/en-*`…), dữ liệu tiếng Anh trong `src/content` (`topics`, `vocab-en`, `dictations*`, `en-course`…) | Thay đổi cho tiếng Anh chỉ được nằm ở đây. |
| **Tiếng Trung** (`zh`) | `src/app/zh`, `src/components/zh`, `src/content/zh`, `src/core/{zh-*,pinyin*,hanzi*}`, `src/lib/zh-*` | Không sửa khi làm việc cho tiếng Anh. |
| **Dùng chung** (`shared`) | Nền tảng cả web: đăng nhập, tài khoản, admin, gói AI / thanh toán, pháp lý, `api/**`, `server/**`, Prisma, layout / header / footer / menu (`components/layout`), cấu hình. Và **lõi học tập** mà cả hai khoá cùng dùng: `lib/progress`, `lib/speech`, `lib/speech-recognition`, `core/srs`, `components/{vocab/CardSession, roadmap, sentences, speaking, notebook, lesson, learn/TodayHub, chat, ui}`… | Không sửa khi làm việc cho một khoá. Chỉ được **dùng** (import). Cần sửa thì hỏi trước vì ảnh hưởng cả hai khoá. |

Danh sách khu "dùng chung" **không viết tay**: script tự tính từ import thật. Mọi file code mà khu tiếng Trung
hoặc nền tảng import tới (trực tiếp hay gián tiếp) đều là dùng chung, nên một file "trông như của tiếng Anh"
(vd `lib/progress.ts`) mà khoá tiếng Trung cũng dùng sẽ tự được xếp vào khu dùng chung.

## Kiểm tra

```bash
node scripts/check-areas.mjs                          # số file mỗi khu
node scripts/check-areas.mjs --file src/lib/speech.ts # một file thuộc khu nào
node scripts/check-areas.mjs --diff origin/claude/tender-volta-83h5q9
```

Lệnh `--diff` liệt kê mọi file đã đổi theo khu vực và **báo lỗi** nếu có file thuộc khu tiếng Trung hoặc dùng chung.

Test `src/core/en-areas.test.ts` chạy trong `npm test`: các module tiếng Anh mới (`*/en-*`, `content/en-course`,
trang `/games`, `/level-test`, `/a1-course`) phải nằm trong khu tiếng Anh (khu tiếng Trung và khu dùng chung không import
tới chúng), trừ đúng hai module đồng bộ đã duyệt (`lib/en-extra-store.ts`, `core/en-extra-merge.ts`); và không module nào
import từ khu tiếng Trung.

Script đọc cả import `@/…` lẫn import tương đối (`./x`, `../x`).

## Các sửa đổi khu dùng chung đã được duyệt (2026-11-26)

Cho các tính năng tiếng Anh mới (game, kiểm tra trình độ, khoá A1 20 ngày), người dùng đồng ý sửa đúng ba chỗ:

1. **Menu** — `components/layout/nav-items.ts`: thêm 3 mục vào `NAV_EN` (Khoá A1 20 ngày · Trò chơi · Kiểm tra trình độ).
   `NAV_ZH` giữ nguyên.
2. **Ẩn thanh tab khi đang làm bài** — `SESSION_ROUTES` trong cùng file: thêm `/a1-course/*`, `/games/(vocab|grammar)/*`,
   `/level-test`.
3. **Đồng bộ tài khoản** — tiến độ các tính năng mới (`lib/en-extra-store.ts`) lưu trong trường tuỳ chọn
   `progress.enExtra` của khoá tiếng Anh (cột JSON `progress` sẵn có, không cần migration):
   `lib/learner-schema.ts` (schema + giới hạn), `lib/learner-merge.ts` (gộp, hàm `core/en-extra-merge.ts`),
   `lib/learner-sanitize.ts` (giữ nếu hợp lệ), `lib/learner-sync.ts` (không coi là trống), `components/auth/LearnerSync.tsx`
   (đọc / ghi / theo dõi / xoá khi đổi tài khoản). Khoá tiếng Trung không bao giờ có trường này: test
   `lib/learner-en-extra.test.ts` kiểm tra dữ liệu tiếng Trung gộp ra y như trước.

Ngoài ba chỗ trên, tính năng tiếng Anh mới không sửa gì ở khu dùng chung. Vì vậy `--diff` sẽ liệt kê đúng các file trên ở
mục SHARED (và báo lỗi); đó là các thay đổi đã duyệt. Mọi thay đổi dùng chung khác vẫn cần hỏi trước.

Lối vào tính năng mới cũng có trên các trang tiếng Anh (`/vocab`, `/grammar`, `/quiz`). XP của các tính năng mới cộng
qua `progressActions.addXp` (chỉ gọi, không sửa `lib/progress`).

## Thu gọn khoá tiếng Anh và thiết kế lại giao diện (2026-11-29)

Người dùng quyết định:

- **Khoá tiếng Anh chỉ giữ** trang chủ mới (`components/en-home/EnHome`), Khoá A1 20 ngày, Trò chơi, Kiểm tra trình độ,
  cùng Ôn thẻ (`/review`), Sổ tay (`/notebook`), Trò chuyện AI (`/chat`). Các trang cũ `/grammar`, `/quiz`, `/levels`,
  `/vocab`, `/ipa`, `/reading`, `/dialogues`, `/dictation`, `/roadmap`, `/sentences`, `/speaking` đã bỏ; đường dẫn cũ chuyển
  hướng vĩnh viễn (308) qua `src/app/<trang>/[[...rest]]/page.tsx` (`/grammar/<chủ điểm>` → bài lý thuyết
  `/games/grammar/<chủ điểm>/theory`). Code chỉ các trang cũ dùng đã xoá; dữ liệu và lõi dùng chung giữ nguyên.
- Từ học ở phần Từ vựng của khoá A1 được đưa vào Ôn thẻ (`lib/en-review-seed.ts`, chỉ gọi `progressActions.reviewWord`).
- **Được sửa giao diện dùng chung** (không sửa code tiếng Trung): bảng màu, thẻ, nút trong `app/globals.css`;
  `app/layout.tsx` (mô tả trang, màu thanh trình duyệt); `components/layout/{Header, BottomNav, SiteFooter, CourseSwitcher,
  nav-items}`; nút Đăng nhập trong `components/auth/UserMenu`. `NAV_EN` mới: Hôm nay · Khoá A1 · Trò chơi · Ôn thẻ · Thêm ▾.
  `NAV_ZH` giữ nguyên mục. Trang `/zh` đổi diện mạo theo bảng màu mới.

## Khoá 20 ngày A1 · A2 · B1 · B2 (2026-11-29)

- Nội dung: `src/content/en-course/{a1,a2,b1,b2}-unit{1..4}.ts`, danh sách khoá `EN_COURSES` trong `index.ts`; logic mở khoá
  và khoá nên học trong `lib/en-course.ts`; test `content/en-course/en-courses.test.ts`.
- Trang: `/course` (chọn khoá), `/course/<cấp>`, `/course/<cấp>/<ngày>`. Đường dẫn cũ `/a1-course[/ngày]` chuyển sang
  `/course/a1[/ngày]`. Tiến độ vẫn lưu theo id ngày (`A1-3`, `A2-3`, `B1-3`) trong `progress.enExtra`, không đổi dữ liệu cũ.
- Từ vựng bổ sung: `content/vocab-en/b1-more.ts` (Giáo dục, Các mối quan hệ, Văn hoá & lễ hội) và
  `content/vocab-en/b2-more.ts` (Nghệ thuật, Y tế, Pháp luật, Lối sống, Thiên tai & bảo tồn).
- **Sửa dùng chung đã được duyệt:** trong `components/layout/nav-items.ts`, mục "Khoá A1" của `NAV_EN` thành "Khoá học"
  (`/course`) và `SESSION_ROUTES` nhận `/course/<cấp>/<ngày>`. `NAV_ZH` giữ nguyên.
