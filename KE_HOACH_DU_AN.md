# KẾ HOẠCH TỔNG THỂ DỰ ÁN: SPACE VOCABULARY JP (BẢN CẬP NHẬT CHI TIẾT)

> **Lưu ý quan trọng:** Tài liệu này thuộc **Giai đoạn 1: Phân tích và Lập kế hoạch**. Tuyệt đối không viết thêm hoặc chỉnh sửa mã nguồn cho đến khi có phê duyệt chính thức.

---

## 1. Kết quả kiểm tra cấu trúc dự án thực tế (`d:\vutrujlpt`)

Qua kiểm tra trực tiếp thư mục dự án, nền tảng kỹ thuật hiện tại đã được thiết lập với các thành phần sau:

- **Ngôn ngữ & Build tool:** TypeScript (`tsconfig.json`), Vite 6 (`vite.config.ts`), `index.html`.
- **UI & Styling:** React 18, Tailwind CSS 3 (`tailwind.config.js`, `postcss.config.js`), Lucide React (`lucide-react`).
- **State & Engine:** Zustand (`zustand`), Phaser 3 (`phaser` v3.87.0) đã có trong `package.json`.
- **Kiểm thử:** Vitest (`vitest`).
- **Cấu trúc** `src/` **hiện có:**
  - `src/types/game.ts`, `src/store/useGameStore.ts`, `src/utils/` (`eventBus.ts`, `japaneseUnicode.ts`, `romajiConverter.ts`, `soundManager.ts`).
  - `src/data/` (`sectors.json`, `ships.json`, `vocab_n5.json`, `vocab_n4.json`, `vocab_n3.json`).
  - `src/game/scenes/SpaceScene.ts`.
  - `src/ui/screens/` (`MainMenu.tsx`, `SectorSelect.tsx`, `Hangar.tsx`, `Shop.tsx`, `Vocabulary.tsx`, `Settings.tsx`, `ResultScreen.tsx`) và `src/ui/components/` (`GameCanvas.tsx`, `StarfieldBackground.tsx`).

---

## 2. Phương án tích hợp Phaser 3 vào Vite + React + TypeScript + Tailwind CSS

- **Nguyên tắc không phá vỡ cấu trúc:**
  - **React + Tailwind CSS** đảm nhận toàn bộ lớp giao diện ngoài trận (Main Menu, Sector Select, Hangar, Shop, Vocabulary, Settings, Result) và lớp HUD phủ trên trận đấu (`GameCanvas.tsx`).
  - **Phaser 3** chỉ chạy bên trong một `<div ref={containerRef} />` chuyên biệt khi `currentScreen === 'PLAYING'`, sử dụng `Phaser.Scale.FIT` để tự động co giãn theo tỷ lệ `960x600` mà không xung đột CSS của Tailwind.
  - **Giao tiếp 2 chiều:** Thông qua `eventBus` (`src/utils/eventBus.ts`) và `useGameStore.getState()` (Zustand) để Phaser cập nhật HP/Score/Boss lên React HUD và React gửi đáp án từ vựng hoặc vật phẩm vào `SpaceScene`.

---

## 3. Làm rõ cơ chế Gameplay & Chiến đấu

- **Cơ chế học tập duy nhất:** **ĐIỀN KÝ TỰ CÒN THIẾU TRONG TỪ TIẾNG NHẬT**.
  - **Không** có trắc nghiệm A/B/C/D.
  - **Không** có dịch nghĩa tiếng Việt sang tiếng Nhật.
  - **Không** bắt nhập toàn bộ từ tiếng Nhật.
- **Cơ chế chiến đấu ("Space Shooter thực sự — Học từ vựng Nhật để tiêu diệt kẻ địch"):**
  - **Tàu địch chiến đấu thực tế theo Wave:** Tàu địch (3 loại với hình dáng, kích thước và kiểu bắn khác nhau) xuất hiện theo đợt (Wave), di chuyển chủ động trên màn hình và bắn đạn về phía phi thuyền người chơi. Tuyệt đối không biến game thành ứng dụng Quiz có hình phi thuyền trang trí.
- **Cơ chế chiến đấu ("Space Shooter thực sự — Học từ vựng Nhật để tiêu diệt kẻ địch"):**
  - **Tàu địch chiến đấu thực tế theo Wave:** Tàu địch (3 loại với hình dáng, kích thước và kiểu bắn khác nhau) xuất hiện theo đợt (Wave), di chuyển chủ động trên màn hình và bắn đạn về phía phi thuyền người chơi. Tuyệt đối không biến game thành ứng dụng Quiz có hình phi thuyền trang trí.
  - **Thiên thạch:** Người chơi dùng phím `Space` để bắn phá thiên thạch cản đường.
  - **Mỗi tàu địch gắn 1 câu hỏi cố định theo ID (1-1):** Mỗi tàu địch có một `id` riêng và được liên kết với **một câu hỏi từ vựng cố định trong suốt vòng đời** của nó. Câu hỏi chỉ được tạo khi tàu địch trở thành mục tiêu đang bị khóa (không tạo câu hỏi mới theo thời gian hay theo mỗi khung hình).
  - **Trả lời ĐÚNG:** Phi thuyền người chơi tự động khai hỏa tia laser/plasma/tên lửa bay từ phi thuyền tới đúng tàu địch đang bị khóa (`targetId`); tàu địch phát nổ, biến mất và cộng điểm, EXP, Vàng, Combo (chống nhấn `Enter` nhiều lần để không tính sát thương/thưởng trùng). Sau khi mục tiêu bị tiêu diệt hoàn toàn mới chuyển sang mục tiêu tiếp theo.
  - **Trả lời SAI hoặc HẾT GIỜ:** Tàu địch **vẫn tồn tại**, tiếp tục chiến đấu và thực hiện đợt tấn công vào người chơi (không xóa địch, không bỏ qua mục tiêu, không chuyển sang tàu khác); người chơi bị trừ HP/Shield, Combo trở về 0, và sau lượt phản công hệ thống **giữ nguyên chính câu hỏi và đáp án của mục tiêu hiện tại** để người chơi tiếp tục thử thách (không tự động sinh câu hỏi khác).
  - **Ví dụ hàng đợi nhiều tàu địch (A, B, C):** Khi 3 tàu A, B, C cùng tồn tại và di chuyển trong không gian: khóa A và hiện câu hỏi A → đúng mới bắn hạ A rồi chuyển sang B → sai thì A vẫn tồn tại, tấn công và tiếp tục hỏi lại A → chỉ sau khi A bị tiêu diệt mới chuyển sang B, rồi C.
  - **Mỗi tàu địch gắn 1 câu hỏi cố định theo ID (1-1):** Mỗi tàu địch có một `id` riêng và được liên kết với **một câu hỏi từ vựng cố định trong suốt vòng đời** của nó. Câu hỏi chỉ được tạo khi tàu địch trở thành mục tiêu đang bị khóa (không tạo câu hỏi mới theo thời gian hay theo mỗi khung hình).
  - **Trả lời ĐÚNG:** Phi thuyền người chơi tự động khai hỏa tia laser/plasma/tên lửa bay từ phi thuyền tới đúng tàu địch đang bị khóa (`targetId`); tàu địch phát nổ, biến mất và cộng điểm, EXP, Vàng, Combo (chống nhấn `Enter` nhiều lần để không tính sát thương/thưởng trùng). Sau khi mục tiêu bị tiêu diệt hoàn toàn mới chuyển sang mục tiêu tiếp theo.
  - **Trả lời SAI hoặc HẾT GIỜ:** Tàu địch **vẫn tồn tại**, tiếp tục chiến đấu và thực hiện đợt tấn công vào người chơi (không xóa địch, không bỏ qua mục tiêu, không chuyển sang tàu khác); người chơi bị trừ HP/Shield, Combo trở về 0, và sau lượt phản công hệ thống **giữ nguyên chính câu hỏi và đáp án của mục tiêu hiện tại** để người chơi tiếp tục thử thách (không tự động sinh câu hỏi khác).
  - **Ví dụ hàng đợi nhiều tàu địch (A, B, C):** Khi 3 tàu A, B, C cùng tồn tại và di chuyển trong không gian: khóa A và hiện câu hỏi A → đúng mới bắn hạ A rồi chuyển sang B → sai thì A vẫn tồn tại, tấn công và tiếp tục hỏi lại A → chỉ sau khi A bị tiêu diệt mới chuyển sang B, rồi C.
  - **Boss:** Có **thanh HP riêng** thiết lập theo từng Sector. Mỗi câu trả lời đúng gây sát thương lên Boss theo công thức thống nhất: `Sát thương = Damage_tàu * Hệ_số_Combo * Hệ_số_Weapon` (với `Hệ_số_Combo = 1 + min(Combo * 0.15, 1.5)`). Nâng cấp `Damage` trong Hangar làm tăng trực tiếp sát thương mỗi câu đúng và giúp hạ Boss nhanh hơn. Boss chuyển **Phase 2** khi HP ≤ 50%.
  - **Cam kết Gameplay hoàn chỉnh:** Gameplay bắt buộc phải vận hành đầy đủ vòng lặp *Phi thuyền + Thiên thạch + Tàu địch có khóa mục tiêu + Bảng câu hỏi từ vựng + Hiệu ứng tiêu diệt địch*; tuyệt đối không để tình trạng chỉ có phi thuyền, thiên thạch và hình khối bay rời rạc.
- **Thống nhất đơn vị đếm ký tự (Kana Group vs Unicode Code Point):**
  - Phân biệt rõ: **Unicode code point** đếm từng ký tự riêng lẻ (ví dụ `としょかん` có 5 code point: `と-し-ょ-か-ん`), còn **Nhóm âm (Kana Group)** gộp kana nhỏ với ký tự trước (ví dụ `としょかん` có **4 nhóm âm**: `と・しょ・か・ん`).
  - Toàn bộ hệ thống tạo câu hỏi và chấm điểm sử dụng **duy nhất đơn vị Nhóm âm (Kana Group)** để không bao giờ tạo vị trí khuyết sai.
- **Ví dụ chuẩn xác (theo đơn vị Nhóm âm):**
  - `がっこう` (4 nhóm âm: `が・っ・こ・う`) → khuyết nhóm thứ 4 → hiển thị: `がっこ＿` → đáp án: `う`.
  - `せんせい` (4 nhóm âm: `せ・ん・せ・い`) → khuyết nhóm thứ 3 → hiển thị: `せん＿い` → đáp án: `せ`.
  - `としょかん` (4 nhóm âm: `と・しょ・か・ん`) → khuyết nhóm thứ 3 (tương ứng code point thứ 4) → hiển thị: `としょ＿ん` → đáp án: `か`.
- **Cơ chế điền nhiều nhóm kana (Kana Group):**
  - **N5:** 1 ô nhập | **N4:** 1–2 ô nhập | **N3:** 2–4 ô nhập.
  - **Mỗi ô nhập tương ứng với 1 Kana Group** (không phải 1 Unicode code point); ví dụ đáp án `しょ` phải được nhập trong **một ô duy nhất**.
  - Các ô được điền lần lượt **từ trái sang phải**; chỉ chấm điểm khi người chơi **xác nhận toàn bộ đáp án**; chỉ cần **1 nhóm kana sai** thì toàn bộ câu trả lời tính là **sai**. Không bao giờ xuất hiện nhiều câu hỏi cùng lúc.

---

## 4. Cơ chế Bullet Time & Quản lý Hàng đợi Câu hỏi

- **Thời gian trả lời theo cấp độ:**
  - **N5:** 15 giây.
  - **N4:** 12 giây.
  - **N3:** 10 giây.
  - **Hết giờ:** Tự động đóng bảng câu hỏi, tính là **trả lời sai** (reset Combo, không thể tấn công và chịu phản công từ địch/Boss).
- **Quản lý mục tiêu & Hàng đợi thử thách (Challenge Queue):**
  - **Không chồng chéo:** Tại một thời điểm chỉ hiển thị **tối đa 1 bảng câu hỏi** trực tiếp trên màn hình chiến đấu (dạng HUD Sci-Fi ở khu vực trung tâm hoặc phía trên trung tâm màn hình, không che khuất hoàn toàn phi thuyền).
  - **Gắn mục tiêu cụ thể:** Mỗi câu hỏi được gắn trực tiếp với **1 tàu địch (hoặc Boss) đang bị khóa mục tiêu**. Không để câu hỏi xuất hiện ngẫu nhiên không liên quan đến địch.
  - **Hàng đợi mục tiêu:** Khi có nhiều tàu địch, hệ thống xử lý lần lượt theo hàng đợi. Chỉ khi trả lời đúng và tiêu diệt mục tiêu hiện tại (hoặc xử lý xong lượt), hệ thống mới chuyển sang câu hỏi của mục tiêu tiếp theo.
  - **Gắn mục tiêu cụ thể:** Không có địch (hoặc Boss) trong vùng chiến đấu thì **không hiển thị câu hỏi**. Khi địch xuất hiện trong vùng chiến đấu, hệ thống tự động khóa mục tiêu và mở câu hỏi gắn trực tiếp với **đúng mục tiêu đang bị khóa**.
  - **Hàng đợi mục tiêu:** Khi có nhiều tàu địch, hệ thống xử lý lần lượt theo hàng đợi. **Chỉ chuyển sang địch tiếp theo khi mục tiêu hiện tại đã bị tiêu diệt** (nếu trả lời sai/hết giờ, vẫn giữ nguyên mục tiêu hiện tại).
  - **Bullet Time:** Khi bảng câu hỏi xuất hiện, tốc độ địch, đạn và thiên thạch giảm còn **25%**.
- **Giao diện bảng câu hỏi HUD:**
  - Hiển thị từ tiếng Nhật bị khuyết một hoặc nhiều nhóm Kana, nghĩa tiếng Việt, các ô nhập Kana tương ứng số nhóm âm bị thiếu (VD: `しょ` nhập trong 1 ô), đồng hồ đếm ngược, nút xác nhận kèm hướng dẫn phím `Enter`, và phản hồi trạng thái đúng/sai ngay lập tức.

---

## 5. Kế hoạch tài nguyên đồ họa (Không dùng hình khối đơn giản)

- **Nguồn tài nguyên cụ thể & Giấy phép sử dụng:**
  - **Tài nguyên tự thiết kế 100% (Bản quyền thuộc dự án):** 3 mẫu phi thuyền người chơi (*Starlight Interceptor*, *Valkyrie Striker*, *Aegis Dreadnought*), 5 Boss độc quyền cho 5 Sector, và các Sprite Sheet SVG/PNG (lửa động cơ, tia laser/plasma, vòng khiên, vụ nổ 6–8 frames) nạp qua `BootScene`.
  - **Asset có sẵn rõ nguồn gốc, đường dẫn & Giấy phép:**
    - *Kenney Space Shooter Redux* (Giấy phép **CC0 1.0 Universal** theo file LICENSE đi kèm): `https://kenney.nl/assets/space-shooter-redux` (giữ nguyên tên gốc, không tự thay bằng bản Remastered) — Dùng cho thiên thạch, tàu địch phổ thông.
    - *Kenney Planets* (Giấy phép **CC0 1.0 Universal** theo file LICENSE đi kèm): `https://kenney.nl/assets/planets` — Dùng cho hành tinh nền của 5 Sector.
    - *Lucide React* (`^0.468.0` trong `package.json`, đối chiếu thực tế từ `package-lock.json`, Giấy phép **ISC License**): Dùng cho hệ thống biểu tượng UI Sci-Fi.
  - **Cam kết:** Không sử dụng bất kỳ tài nguyên nào không rõ nguồn gốc hoặc không có quyền sử dụng. Tuyệt đối không dùng hình khối đơn giản làm đồ họa hoàn thiện.
- **Danh sách tài nguyên cần có theo từng đối tượng & Sector:**
  - **Phi thuyền người chơi (3 mẫu):** *Starlight Interceptor*, *Valkyrie Striker*, *Aegis Dreadnought* (sprite thân tàu + sprite sheet lửa động cơ + vòng khiên năng lượng).
  - **Thiên thạch (3 biến thể):** Nhỏ, lớn, tốc độ cao (sprite đá/băng có vân + animation xoay).
  - **Tàu địch (3 loại):** Trinh sát, bọc giáp, tầm xa (sprite riêng + animation động cơ + hiệu ứng nhấp nháy trúng đạn).
  - **Boss (5 khu vực):** 5 sprite Boss kích thước lớn + animation tháp pháo/lõi năng lượng + hiệu ứng đổi màu Phase 2.
  - **5 Sector:** Mỗi Sector có 1 bộ background riêng (Earth Orbit, Moon Station, Mars Frontier, Asteroid Belt, Deep Space) gồm hành tinh nền, nebula và 3 lớp sao parallax.
  - **Đạn & Vụ nổ:** Sprite sheet tia laser, tên lửa, và sprite sheet vụ nổ 6–8 frames.

---

## 6. Cơ chế Romaji → Kana, Hỗ trợ IME & Xử lý Unicode

- **Chuẩn hóa Unicode:** Mọi chuỗi đầu vào và đáp án đều được chuẩn hóa theo chuẩn **NFC** (`normalize('NFC')`).
- **Tách cụm âm tiết tiếng Nhật chính xác:**
  - Bước 1: Chuẩn hóa chuỗi theo **NFC** (`normalize('NFC')`) và tách sơ bộ bằng `Intl.Segmenter('ja', { granularity: 'grapheme' })` để giữ nguyên dấu `dakuten` (゛) và `handakuten` (゜).
  - Bước 2: Áp dụng **thuật toán nhóm Kana Group**: chỉ ghép các tổ hợp kana nhỏ hợp lệ (`ゃ, ゅ, ょ, ぁ, ぃ, ぅ, ぇ, ぉ, ャ, ュ, ョ, ァ, ィ, ゥ, ェ, ォ`) với ký tự đứng ngay trước nó thành **1 đơn vị duy nhất** (ví dụ: `きゃ`, `しゅ`, `ちょ`); `っ` **và** `ッ` **là nhóm độc lập**; giữ nguyên dấu `dakuten` (゛) và `handakuten` (゜); **không bao giờ** tạo câu hỏi bằng cách tách đôi một Kana Group.
  - **Kiểm thử bắt buộc:** Có unit test riêng cho Hiragana, Katakana, âm ghép (`きゃ`, `しょ`), âm ngắt (`っ`, `ッ`) và dấu `dakuten`/`handakuten`.
- **Bộ chuyển đổi Romaji → Hiragana/Katakana:** Tích hợp sẵn trong `romajiConverter.ts`, tự động chuyển khi người chơi gõ (ví dụ: `ka` → `か`, `sha` → `しゃ`, phụ âm đôi `kk` → `っ`), đồng thời tự động chuyển sang Katakana nếu từ vựng thuộc bảng Katakana.
- **Kiểm tra đáp án & Chống chấm trùng:**
  - Hỗ trợ đồng thời: gõ **Romaji** tự động chuyển Kana, bộ gõ **IME** hệ điều hành, và nhập **Hiragana/Katakana trực tiếp**.
  - Xử lý **nhập thừa / nhập sai**: Loại bỏ khoảng trắng thừa, so sánh chính xác chuỗi ký tự thiếu đã chuẩn hóa NFC; nếu dư ký tự hoặc sai dấu (dakuten/handakuten) đều tính là sai.
  - **Chống nhấn Enter nhiều lần (Idempotency):** Dùng cờ khóa trạng thái (`isSubmitted`) ngay khi nhận lần nhấn `Enter` đầu tiên (hoặc khi hết giờ), đảm bảo **mỗi câu hỏi chỉ được chấm điểm duy nhất một lần**.

---

## 7. Lưu dữ liệu Offline, Luồng điều hướng & Nâng cấp thực tế

- **Luồng điều hướng thống nhất:**
  - `Main Menu` → `PLAY` (mở `Sector Select` để chọn màn đã mở) hoặc `CONTINUE` (vào thẳng `Gameplay` tại Sector cao nhất đã mở khóa) → `Result` (Victory/Game Over).
  - Từ `Result`, người chơi có thể chọn: **Chơi lại** (`Gameplay`), **Chọn màn** (`Sector Select`), **Nâng cấp** (`Hangar`) hoặc **Về Menu** (`Main Menu`).
- **Tác động thực tế của nâng cấp tàu trong Gameplay:**
  - **HP:** Tăng máu tối đa của phi thuyền trong trận.
  - **Damage:** Tăng sát thương vũ khí hạng nặng khi trả lời đúng từ vựng.
  - **Speed:** Tăng tốc độ di chuyển cơ bản của phi thuyền.
  - **Shield:** Tăng giáp khiên tối đa hấp thụ sát thương.
  - **Energy:** Tăng năng lượng tối đa và tốc độ hồi năng lượng cho kỹ năng Dash (`Shift`).
  - **Weapon:** Tăng hiệu quả/cấp độ vũ khí hạng nặng (tia laser đa tia, sát thương lan).
- **Lưu dữ liệu Offline (LocalStorage + Schema Version):**
  - Có bộ **dữ liệu mặc định** cho người chơi mới.
  - Khi tải game, hệ thống kiểm tra tính hợp lệ của dữ liệu `LocalStorage` (`space-vocab-jp-storage`), kèm **Schema Version** (`version: 1`) và hàm `migrate` xử lý khi cấu trúc dữ liệu thay đổi.
  - Nếu dữ liệu lưu bị lỗi/hỏng (corrupted JSON), tự động **khôi phục an toàn** về dữ liệu mặc định mà không làm crash game.

---

## 8. Tiêu chí nghiệm thu thực tế cho từng chức năng

1. **Main Menu & Điều hướng:** Chuyển đổi mượt mà giữa 6 màn hình (`PLAY`, `CONTINUE`, `HANGAR`, `VOCABULARY`, `SHOP`, `SETTINGS`); hiển thị đúng Level, EXP, Vàng từ bộ nhớ offline.
2. **Điều khiển & Bullet Time:** Phi thuyền di chuyển 4 hướng (`WASD`/Mũi tên), né nhanh (`Shift` tiêu hao Energy), bắn (`Space`). Khi bảng từ vựng mở ra, tốc độ địch/đạn giảm còn 25% và ô nhập tự động focus.
3. **Từ vựng & Unicode:** Chỉ hiển thị dạng điền ký tự còn thiếu; kiểm tra chính xác 100% các từ có dakuten/handakuten/âm ghép (như `がっこう`, `としょかん`, `せんせい`); gõ Romaji ra đúng Hiragana/Katakana.
4. **Chiến đấu & Boss:** Bắn thường (`Space`) chỉ phá thiên thạch; trả lời đúng 1 câu = tiêu diệt ngay lập tức tàu địch đang khóa mục tiêu bằng hiệu ứng laser/plasma/nổ; trả lời sai hoặc hết giờ không tiêu diệt được địch, mất HP/Shield và reset Combo; Boss có thanh HP riêng, yêu cầu đủ số câu trả lời đúng theo Sector để hạ gục và chuyển Phase 2 khi HP ≤ 50%.
5. **Chiến đấu & Boss:** Bắn thường (`Space`) chỉ phá thiên thạch; trả lời đúng 1 câu = tiêu diệt ngay lập tức tàu địch đang khóa mục tiêu bằng hiệu ứng laser/plasma/nổ; trả lời sai hoặc hết giờ không xóa/bỏ qua địch, trừ HP/Shield, reset Combo và tiếp tục thử thách chính mục tiêu đó; Boss có thanh HP riêng theo Sector, nhận sát thương theo công thức thống nhất (`Damage * Combo * Weapon`) và chuyển Phase 2 khi HP ≤ 50%.
6. **Hangar & Shop:** Mua vật phẩm/phi thuyền trừ đúng số Vàng; nâng cấp chỉ số trong Hangar làm tăng trực tiếp HP, Damage, Speed, Shield của phi thuyền khi vào trận.
7. **Lưu trữ & Ôn tập:** Tải lại trang (F5) không mất Vàng, EXP, nâng cấp hay lịch sử từ vựng; màn hình Vocabulary lọc chính xác các từ hay sai và theo cấp độ N5/N4/N3.

---

## 9. Kế hoạch triển khai cập nhật theo tình trạng dự án hiện tại

1. **Kiểm tra & Hoàn thiện Entry Point (**`App.tsx`**,** `main.tsx`**):** Kết nối toàn bộ các màn hình UI và `GameCanvas` vào luồng điều hướng chính.
2. **Nâng cấp Tài nguyên Đồ họa & Âm thanh:** Thay thế các hình khối tạm trong `SpaceScene.ts` và `MainMenu.tsx` bằng Sprite/SVG phi thuyền, thiên thạch, tàu địch, Boss, hành tinh và hiệu ứng nổ chuyên nghiệp.
3. **Hoàn thiện Gameplay & Cân bằng:** Tinh chỉnh tốc độ Bullet Time, độ khó 5 Sector, hiệu ứng vũ khí theo cấp nâng cấp.
4. **Kiểm thử toàn diện (Unit Test + Integration + Build):**
   - **Test câu trả lời:** Kiểm tra logic chấm điểm đúng, sai, hết giờ (tự động đóng & tính sai), và xử lý Unicode tiếng Nhật (`japaneseUnicode.ts`, `romajiConverter.ts`).
   - **Test chiến đấu & va chạm:** Kiểm tra bắn thường chỉ phá thiên thạch (không gây sát thương tàu địch/Boss), va chạm thiên thạch/đạn trừ đúng Shield/HP.
   - **Test Boss & chuyển giai đoạn:** Kiểm tra Boss xuất hiện sau khi hết wave địch, chuyển sang Phase 2 khi HP &lt; 50%, và kích hoạt Victory khi HP = 0.
   - **Test kinh tế & lưu trữ:** Kiểm tra mua vật phẩm/phi thuyền trong Shop, nâng cấp chỉ số trong Hangar (tác động thật lên tàu) và lưu/khôi phục dữ liệu offline sau khi tải lại trang.
   - **Test Build:** Chạy `npm run build` và `npm run preview` để xác nhận game chạy ổn định trên bản build production.

---

**Tôi đã cập nhật xong file** `KE_HOACH_DU_AN.md` **theo đúng 10 yêu cầu của bạn và chưa chỉnh sửa bất kỳ mã nguồn nào**.Xin mời bạn xem xét. Nếu đồng ý triển khai, vui lòng gửi xác nhận phê duyệt.