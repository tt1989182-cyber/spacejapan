# KẾ HOẠCH TỔNG THỂ DỰ ÁN: SPACE VOCABULARY JP

## BẢN CẬP NHẬT – KANJI TYPING SHOOTER

> **TRẠNG THÁI DỰ ÁN: GIAI ĐOẠN 1 – PHÂN TÍCH VÀ LẬP KẾ HOẠCH**
> ****LƯU Ý BẮT BUỘC:** Chưa được viết thêm, sửa đổi hoặc xóa bất kỳ mã nguồn nào. Chỉ tiến hành triển khai khi người dùng phê duyệt chính thức kế hoạch.

---

# 1. TỔNG QUAN DỰ ÁN

## 1.1. Tên dự án

**SPACE VOCABULARY JP – Japanese Space Shooter**

## 1.2. Ý tưởng chính

SPACE VOCABULARY JP là trò chơi kết hợp giữa thể loại Space Shooter và luyện tập từ vựng tiếng Nhật JLPT N5, N4, N3.

Người chơi điều khiển phi thuyền không gian, chiến đấu với các đợt phi thuyền địch và Boss. Mỗi phi thuyền địch mang một từ Kanji riêng.

Nhiệm vụ của người chơi là nhập cách đọc của từ Kanji bằng Hiragana vào ô nhập duy nhất. Khi nhập đúng, phi thuyền của người chơi lập tức khai hỏa và tiêu diệt phi thuyền địch mang từ tương ứng.

Càng về sau, càng nhiều phi thuyền xuất hiện cùng lúc. Người chơi phải quan sát, ghi nhớ và nhập nhanh các từ tiếng Nhật để ngăn kẻ địch tiến đến cuối màn hình.

## 1.3. Ba nguyên tắc thiết kế đã thống nhất

| Nội dung | Phương án |
| --- | --- |
| Điều khiển | Free Movement – di chuyển tự do 4 hướng |
| Chiến đấu | Nhập đúng cách đọc Hiragana để bắn hạ phi thuyền |
| Độ khó | Normal – cân bằng giữa học tập và chiến đấu |

## 1.4. Mục tiêu

- Giúp người chơi ghi nhớ Kanji và cách đọc tiếng Nhật.

- Luyện khả năng nhận diện Kanji và phản xạ nhập Hiragana.

- Tạo cảm giác chiến đấu liên tục, có nhiều mục tiêu cần xử lý.

- Có hệ thống phi thuyền, Boss, nâng cấp và mở khóa màn chơi.

- Lưu tiến trình và lịch sử học từ vựng offline.

---

# 2. KIỂM TRA CẤU TRÚC DỰ ÁN HIỆN TẠI

Thư mục dự án: `D:\vutrujlpt`

Theo kết quả kiểm tra cấu trúc đã cung cấp, dự án hiện có các thành phần:

## 2.1. Nền tảng kỹ thuật

| Thành phần | Công nghệ |
| --- | --- |
| Ngôn ngữ | TypeScript |
| Frontend | React 18 |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS 3 |
| Game Engine | Phaser 3.87.0 |
| State Management | Zustand |
| Icon | Lucide React |
| Testing | Vitest |
| Lưu dữ liệu | LocalStorage |

**Yêu cầu:** Giữ nguyên toàn bộ nền tảng hiện tại. Không chuyển sang framework hoặc game engine khác.

## 2.2. Cấu trúc mã nguồn đã có

- `src/types/game.ts`

- `src/store/useGameStore.ts`

- `src/utils/eventBus.ts`

- `src/utils/japaneseUnicode.ts`

- `src/utils/romajiConverter.ts`

- `src/utils/soundManager.ts`

- `src/data/sectors.json`

- `src/data/ships.json`

- `src/data/vocab_n5.json`

- `src/data/vocab_n4.json`

- `src/data/vocab_n3.json`

- `src/game/scenes/SpaceScene.ts`

- `src/ui/screens/`

- `src/ui/components/`

Các màn hình UI hiện có gồm MainMenu, SectorSelect, Hangar, Shop, Vocabulary, Settings và ResultScreen.

**Nguyên tắc:** Ưu tiên tận dụng và nâng cấp cấu trúc hiện có, không tự ý tạo lại toàn bộ dự án hoặc xóa các chức năng đang hoạt động.

---

# 3. KIẾN TRÚC TÍCH HỢP REACT VÀ PHASER 3

## 3.1. Phân chia nhiệm vụ

**React + Tailwind CSS:**

- Main Menu.

- Sector Select.

- Hangar.

- Shop.

- Vocabulary.

- Settings.

- Result Screen.

- HUD và ô nhập Hiragana trong trận đấu.

**Phaser 3:**

- Render bản đồ không gian.

- Điều khiển phi thuyền người chơi.

- Sinh phi thuyền địch theo Wave.

- Quản lý chuyển động và va chạm.

- Quản lý đạn, laser và hiệu ứng vụ nổ.

- Xử lý Boss và các đợt tấn công.

- Thực hiện hành động bắn khi nhận tín hiệu đáp án chính xác.

## 3.2. Giao tiếp hai chiều

Sử dụng:

- `eventBus.ts` để gửi và nhận sự kiện.

- `useGameStore.getState()` để đồng bộ trạng thái.

- Zustand để quản lý HP, Shield, Score, EXP, Gold, Combo và trạng thái trận đấu.

Luồng xử lý:

1. React nhận nội dung người chơi nhập.

2. Hệ thống chuyển đổi và chuẩn hóa chuỗi.

3. Kiểm tra đáp án với danh sách phi thuyền đang tồn tại.

4. Tìm mục tiêu có từ Kanji tương ứng.

5. Gửi sự kiện bắn đến Phaser.

6. Phaser tạo hiệu ứng laser và vụ nổ.

7. Cập nhật HP, Score, EXP, Gold và Combo.

8. React cập nhật HUD.

Phaser chỉ được khởi tạo khi người chơi vào màn hình Gameplay. Khi rời trận đấu, phải hủy instance và listener đúng cách để tránh chạy nhiều phiên game cùng lúc.

---

# 4. CƠ CHẾ GAMEPLAY CHÍNH – KANJI TYPING SHOOTER

> Đây là cơ chế quan trọng nhất của dự án và thay thế hoàn toàn hệ thống câu hỏi cũ.

## 4.1. Nguyên tắc chiến đấu

- Mỗi phi thuyền địch mang một từ Kanji riêng.

- Mỗi từ Kanji có cách đọc Hiragana được lưu trong dữ liệu.

- Người chơi quan sát các phi thuyền đang xuất hiện trên màn hình.

- Người chơi nhập cách đọc Hiragana vào một ô nhập duy nhất.

- Hệ thống tự tìm phi thuyền có từ Kanji tương ứng với đáp án.

- Khi nhập đúng, phi thuyền người chơi tự động khai hỏa vào mục tiêu đó.

- Phi thuyền địch bị tiêu diệt sau khi trúng đạn theo cơ chế sát thương được thiết lập.

- Không cần click chọn mục tiêu.

- Không cần nhấn Space để bắn.

## 4.2. Ví dụ gameplay

| Phi thuyền địch | Cách đọc cần nhập | Kết quả |
| --- | --- | --- |
| 学校 | がっこう | Bắn hạ 学校 |
| 先生 | せんせい | Bắn hạ 先生 |
| 電車 | でんしゃ | Bắn hạ 電車 |
| 図書館 | としょかん | Bắn hạ 図書館 |
| 学生 | がくせい | Bắn hạ 学生 |

Ví dụ:

Trên màn hình có 4 phi thuyền:

- Phi thuyền A: 学校

- Phi thuyền B: 先生

- Phi thuyền C: 電車

- Phi thuyền D: 図書館

Người chơi nhập `でんしゃ`.

Kết quả:

- Hệ thống tìm phi thuyền mang từ 電車.

- Phi thuyền người chơi bắn laser vào phi thuyền C.

- Phi thuyền C phát nổ và biến mất.

- Ba phi thuyền còn lại tiếp tục di chuyển.

- Ô nhập được xóa để người chơi nhập từ tiếp theo.

Sau đó, người chơi có thể nhập `がっこう` để tiêu diệt phi thuyền A.

## 4.3. Không có cơ chế chọn mục tiêu thủ công

Tuyệt đối không thiết kế:

- Click vào phi thuyền để chọn.

- Chọn mục tiêu bằng danh sách.

- Chọn đáp án A/B/C/D.

- Mở một bảng câu hỏi riêng cho từng phi thuyền.

- Yêu cầu người chơi nhấn nút bắn sau khi nhập đúng.

**Hệ thống tự nhận diện mục tiêu dựa trên đáp án người chơi nhập.**

## 4.4. Xử lý nhiều phi thuyền cùng lúc

Đây là yêu cầu bắt buộc:

- Có thể xuất hiện nhiều phi thuyền mang các từ Kanji khác nhau.

- Người chơi chỉ cần sử dụng một ô nhập duy nhất.

- Người chơi có thể nhập đáp án của bất kỳ phi thuyền nào đang tồn tại.

- Hệ thống tìm mục tiêu dựa trên cách đọc Kanji.

- Không cần chọn mục tiêu bằng chuột.

- Không cần nhập lần lượt theo thứ tự xuất hiện.

**Trường hợp nhiều phi thuyền có cùng một từ Kanji:**

Nếu nhiều phi thuyền mang cùng một từ, hệ thống ưu tiên bắn phi thuyền gần ranh giới dưới màn hình nhất.

Mỗi lần nhập đúng chỉ tiêu diệt một phi thuyền, tránh một đáp án tiêu diệt hàng loạt mục tiêu ngoài ý muốn.

## 4.5. Xử lý đáp án sai

- Nếu đáp án không khớp với bất kỳ phi thuyền nào đang tồn tại, không thực hiện bắn.

- Không cộng điểm, EXP hoặc Vàng.

- Không tiêu diệt phi thuyền.

- Cho phép người chơi xóa nội dung và nhập lại.

- Không mở bảng thông báo che màn hình liên tục khi nhập sai.

- Có thể hiển thị phản hồi ngắn như dấu X hoặc hiệu ứng đỏ ở ô nhập.

## 4.6. Hành động bắn và sát thương

Khi người chơi nhập đúng:

1. Hệ thống xác định mục tiêu.

2. Tạo đường đạn laser từ phi thuyền người chơi đến mục tiêu.

3. Hiển thị hiệu ứng va chạm.

4. Tính sát thương theo chỉ số Damage và Weapon.

5. Nếu HP địch về 0, phát hiệu ứng nổ.

6. Cộng điểm, EXP, Vàng và Combo.

7. Xóa nội dung ô nhập.

**Lưu ý:** Trả lời đúng không đồng nghĩa với việc phi thuyền địch bị tiêu diệt tức thời trong mọi trường hợp. Sát thương thực tế vẫn phụ thuộc vào chỉ số vũ khí và HP của địch.

---

# 5. HỆ THỐNG NHẬP HIRAGANA VÀ XỬ LÝ TỪ VỰNG

## 5.1. Ô nhập duy nhất

HUD chiến đấu phải có một ô nhập Hiragana dễ nhìn, dễ thao tác.

Yêu cầu:

- Tự động focus khi vào trận.

- Cho phép nhập bằng bàn phím.

- Hỗ trợ Romaji chuyển sang Hiragana.

- Hỗ trợ IME hệ điều hành.

- Hỗ trợ nhập Hiragana trực tiếp.

- Có thể xóa nội dung nhanh.

- Nhấn Enter để xác nhận đáp án.

- Không cần nút xác nhận nếu hệ thống được thiết kế tự động gửi khi từ hoàn chỉnh; phương án này cần được xác định trong giai đoạn triển khai.

## 5.2. Chuẩn hóa Unicode

Mọi dữ liệu và đầu vào phải chuẩn hóa bằng NFC:

`normalize('NFC')`

So sánh chính xác:

- Không phân biệt dạng Unicode tương đương trước và sau chuẩn hóa.

- Không tự ý bỏ dấu dakuten hoặc handakuten.

- Không chấp nhận từ thiếu ký tự.

- Không chấp nhận ký tự thừa.

- Loại bỏ khoảng trắng đầu và cuối.

## 5.3. Romaji → Hiragana

Tận dụng `romajiConverter.ts`.

Ví dụ:

| Người chơi nhập | Chuyển đổi |
| --- | --- |
| gakko | がっこ |
| gakkou | がっこう |
| sensei | せんせい |
| densha | でんしゃ |
| toshokan | としょかん |
| gakusei | がくせい |

Lưu ý:

- Chuyển đổi Romaji phải hỗ trợ phụ âm đôi.

- Hỗ trợ âm ghép như `sha`, `chu`, `kyo`.

- Hỗ trợ âm ngắt `っ`.

- Không làm mất dấu âm.

- Không tự ý chuyển từ sai thành từ đúng.

Đối với các từ có cách đọc Katakana, hệ thống phải xác định rõ dạng nhập được chấp nhận trong dữ liệu từ vựng. Mặc định của gameplay là Hiragana.

## 5.4. Chống chấm điểm trùng

- Mỗi lần nhập đúng chỉ xử lý một mục tiêu.

- Mỗi phi thuyền có ID riêng.

- Khi mục tiêu đã bị tiêu diệt, không thể tiếp tục nhận thưởng từ mục tiêu đó.

- Sự kiện bắn và cộng thưởng phải được khóa theo ID mục tiêu.

- Nhấn Enter liên tục không được cộng điểm nhiều lần.

---

# 6. ĐIỀU KHIỂN PHI THUYỀN VÀ HỆ THỐNG PHÒNG THỦ

## 6.1. Di chuyển tự do

Người chơi có thể điều khiển phi thuyền bằng:

| Phím | Chức năng |
| --- | --- |
| W / ↑ | Di chuyển lên |
| S / ↓ | Di chuyển xuống |
| A / ← | Di chuyển trái |
| D / → | Di chuyển phải |
| Shift | Dash |

Yêu cầu:

- Di chuyển mượt theo 4 hướng.

- Không đi ra ngoài vùng chơi.

- Không bị giật khi nhấn đồng thời nhiều phím.

- Có hiệu ứng động cơ.

- Không ảnh hưởng đến thao tác nhập từ vựng.

## 6.2. Dash

Dash là kỹ năng hỗ trợ né đạn, không liên quan trực tiếp đến việc trả lời từ vựng.

Thông số dự kiến:

- Tiêu hao: 30 Energy.

- Thời gian: 0.25 giây.

- Khoảng cách: 140 px.

- Cooldown: 0.8 giây.

- Hướng Dash theo hướng đang di chuyển; nếu đứng yên, mặc định Dash lên trên.

Phương án đề xuất: Dash có i-frames trong suốt thời gian lướt.

## 6.3. HP và Shield

- Phi thuyền có HP tối đa.

- Shield hấp thụ sát thương trước HP.

- Khi nhận sát thương, kích hoạt i-frames 1.0 giây.

- Khi HP về 0, kết thúc trận đấu.

- Hiển thị thanh HP và Shield rõ ràng trên HUD.

## 6.4. Kẻ địch lọt xuống cuối màn hình

Đây là cơ chế tạo áp lực chính.

- Phi thuyền địch liên tục di chuyển xuống phía dưới.

- Người chơi phải tiêu diệt chúng bằng cách nhập đúng từ Kanji.

- Nếu địch vượt qua ranh giới dưới màn hình, người chơi bị trừ HP hoặc Shield theo thông số thiết kế.

- Không được để quá nhiều địch lọt qua.

- Địch lọt qua không được tiếp tục gây sát thương nhiều lần sau khi đã vượt ranh giới.

**Điều kiện thua:** HP người chơi &lt;= 0.

---

# 7. HỆ THỐNG WAVE VÀ TÀU ĐỊCH

## 7.1. Ba loại phi thuyền địch

| Loại | Đặc điểm | HP dự kiến | Tốc độ dự kiến |
| --- | --- | --- | --- |
| Scout | Nhỏ, nhanh, dễ tiêu diệt | 30 | 180 px/s |
| Armored | To, bọc giáp, khó tiêu diệt | 80 | 90 px/s |
| Sniper | Tầm xa, tấn công chính xác | 45 | 120 px/s |

Mỗi loại có:

- Sprite riêng.

- Kích thước riêng.

- Animation động cơ.

- Hiệu ứng trúng đạn.

- Hiệu ứng phát nổ.

## 7.2. Từ Kanji trên phi thuyền

Mỗi phi thuyền phải hiển thị từ Kanji dễ đọc.

Yêu cầu:

- Từ Kanji nằm phía trên hoặc chính giữa phi thuyền.

- Chữ có độ tương phản cao.

- Không bị hiệu ứng đạn che khuất.

- Kích thước phù hợp với từng loại phi thuyền.

- Không hiển thị quá nhiều chữ nhỏ gây khó quan sát.

Có thể hiển thị nghĩa tiếng Việt ở một vị trí nhỏ để hỗ trợ người mới, nhưng không được làm lộ đáp án Hiragana.

## 7.3. Quy tắc Wave

Thông số dự kiến:

`Total Enemy = 5 + (Wave × 2)`

- Mỗi Wave có số lượng địch tăng dần.

- Tàu địch xuất hiện theo khoảng thời gian.

- Giới hạn số tàu tồn tại cùng lúc.

- Khi toàn bộ tàu địch trong Wave bị tiêu diệt và đã sinh hết, chuyển sang Wave tiếp theo.

- Sau Wave cuối, xuất hiện Boss.

## 7.4. Giới hạn số lượng phi thuyền

| Sector | Số tàu tối đa cùng lúc |
| --- | --- |
| Sector 1–2 | 5 |
| Sector 3–4 | 6 |
| Sector 5 | 7 |

Nếu đạt giới hạn, tạm dừng sinh thêm tàu cho đến khi người chơi tiêu diệt bớt mục tiêu.

---

# 8. BOSS VÀ CHIẾN ĐẤU CUỐI SECTOR

## 8.1. Cơ chế Boss

- Boss có thanh HP riêng.

- Boss xuất hiện sau khi hoàn thành Wave cuối.

- Boss có nhiều kiểu tấn công.

- Boss có thể bắn đạn theo vòng tròn, bắn định hướng và tạo đợt tấn công đặc biệt.

- Người chơi phải vừa di chuyển né đạn vừa nhập đúng từ Kanji để tấn công Boss.

## 8.2. Cơ chế nhập từ khi chiến đấu Boss

Boss cũng mang từ Kanji riêng.

- Người chơi nhập cách đọc Hiragana của từ Boss.

- Khi đúng, phi thuyền người chơi khai hỏa vào Boss.

- Sát thương được tính theo Damage và Weapon.

- Khi nhập sai, Boss không nhận sát thương.

- Người chơi vẫn phải né đạn bằng WASD và Shift.

- Không có bảng câu hỏi riêng.

- Không có Bullet Time.

- Không có né tránh tự động khi trả lời đúng.

**Đáp án đúng chỉ tạo ra hành động bắn, không tự động né đạn hoặc xóa đạn của Boss.**

## 8.3. Boss Phase 2

Khi HP Boss &lt;= 50%:

- Đổi màu hoặc kích hoạt hào quang.

- Tăng tốc độ tấn công.

- Thay đổi kiểu đạn.

- Tăng độ khó.

- Tăng hiệu ứng hình ảnh và âm thanh.

## 8.4. Năm Boss

| Sector | Boss | Đặc trưng |
| --- | --- | --- |
| 1 | Orbital Sentinel | Đạn hình quạt |
| 2 | Lunar Warden | Đạn vòng tròn |
| 3 | Mars Ravager | Đạn chùm và tên lửa |
| 4 | Asteroid Titan | Đạn xoắn ốc và thiên thạch |
| 5 | Void Overlord | Kết hợp nhiều kiểu tấn công |

---

# 9. HỆ THỐNG TỪ VỰNG JLPT N5/N4/N3

## 9.1. Phân chia theo Sector

| Sector | Khu vực | Cấp độ từ vựng |
| --- | --- | --- |
| 1 | Earth Orbit | N5 |
| 2 | Moon Station | N5 – N4 |
| 3 | Mars Frontier | N4 |
| 4 | Asteroid Belt | N4 – N3 |
| 5 | Deep Space | N3 |

## 9.2. Dữ liệu từ vựng

Mỗi từ cần có:

- ID.

- Kanji.

- Hiragana.

- Nghĩa tiếng Việt.

- Cấp độ JLPT.

- Loại từ.

- Cách đọc được chấp nhận.

Ví dụ:

| Kanji | Hiragana | Nghĩa | Cấp độ |
| --- | --- | --- | --- |
| 学校 | がっこう | Trường học | N5 |
| 先生 | せんせい | Giáo viên | N5 |
| 電車 | でんしゃ | Tàu điện | N5 |
| 図書館 | としょかん | Thư viện | N4 |
| 経験 | けいけん | Kinh nghiệm | N3 |

## 9.3. Chống lặp từ vựng

- Duy trì danh sách 10 từ gần nhất trong trận.

- Không ưu tiên sinh liên tục cùng một từ.

- Ưu tiên từ người chơi thường trả lời sai với xác suất dự kiến 30%.

- Nếu không còn từ phù hợp, chọn ngẫu nhiên từ danh sách cấp độ của Sector.

- Không sinh từ không có trong dữ liệu.

## 9.4. Lịch sử học tập

Mỗi khi người chơi nhập sai:

- Ghi nhận từ Kanji.

- Lưu số lần sai.

- Lưu số lần trả lời đúng.

- Ghi nhận thời điểm học.

- Đưa từ vào danh sách ôn tập.

Màn hình Vocabulary cho phép lọc:

- Tất cả từ.

- Từ đã học.

- Từ trả lời sai.

- N5.

- N4.

- N3.

---

# 10. GIAO DIỆN HUD TRONG TRẬN ĐẤU

HUD phải được thiết kế theo phong cách Sci-Fi hiện đại.

Các thành phần:

 1. Thanh HP.

 2. Thanh Shield.

 3. Thanh Energy.

 4. Score.

 5. Combo.

 6. Wave hiện tại.

 7. Sector hiện tại.

 8. Thanh HP Boss.

 9. Ô nhập Hiragana.

10. Điểm thưởng hoặc thông báo tiêu diệt địch.

## 10.1. Ô nhập Hiragana

Đây là thành phần trung tâm của gameplay.

Yêu cầu:

- Dễ nhìn.

- Kích thước đủ lớn.

- Không che phi thuyền người chơi.

- Luôn giữ focus khi đang chơi.

- Có hiệu ứng khi nhập đúng.

- Có phản hồi khi nhập sai.

- Xóa nội dung sau khi bắn thành công.

- Không hiển thị bảng câu hỏi riêng.

## 10.2. Hiển thị nhiều mục tiêu

- Các từ Kanji phải hiển thị trực tiếp trên từng phi thuyền.

- Có thể có nhiều mục tiêu trên cùng màn hình.

- Không dùng danh sách mục tiêu để người chơi click.

- Không mở nhiều ô nhập.

- Không yêu cầu người chơi chọn từ trước khi nhập.

---

# 11. HỆ THỐNG PHI THUYỀN VÀ NÂNG CẤP

## 11.1. Ba mẫu phi thuyền

| Phi thuyền | Đặc điểm | HP | Damage | Speed | Shield |
| --- | --- | --- | --- | --- | --- |
| Starlight Interceptor | Cơ động, bắn nhanh | 100 | 15 | 260 | 50 |
| Valkyrie Striker | Sát thương cao | 90 | 25 | 230 | 40 |
| Aegis Dreadnought | Giáp và HP cao | 150 | 22 | 190 | 90 |

Các chỉ số trên là thông số dự kiến để cân bằng.

## 11.2. Hệ thống nâng cấp

| Chỉ số | Tác dụng |
| --- | --- |
| HP | Tăng máu tối đa |
| Damage | Tăng sát thương mỗi phát bắn |
| Speed | Tăng tốc độ di chuyển |
| Shield | Tăng giáp |
| Energy | Tăng năng lượng tối đa và hồi phục |
| Weapon | Tăng tốc độ bắn hoặc số tia laser |

## 11.3. Mở khóa phi thuyền

- Starlight Interceptor: Mặc định.

- Valkyrie Striker: 1.500 Vàng, mở khóa sau Sector 2.

- Aegis Dreadnought: 3.500 Vàng, mở khóa sau Sector 4.

## 11.4. Nâng cấp tối đa

- Tối đa 10 cấp mỗi chỉ số.

- Chi phí nâng cấp dự kiến: `100 × cấp tiếp theo`.

- Không cho nâng cấp vượt cấp tối đa.

- Không cho mua khi không đủ Vàng.

- Chống cộng/trừ tiền nhiều lần do click liên tục.

---

# 12. HỆ THỐNG ĐIỂM, COMBO, EXP VÀ VÀNG

## 12.1. Thưởng khi tiêu diệt phi thuyền

| Loại địch | Điểm | EXP | Vàng |
| --- | --- | --- | --- |
| Scout | 100 | 15 | 10 |
| Armored | 250 | 35 | 25 |
| Sniper | 200 | 25 | 20 |

## 12.2. Combo

- Tiêu diệt một phi thuyền: Combo +1.

- Nhập sai: Reset Combo.

- Hết thời gian hoặc để địch lọt qua: có thể reset Combo theo quy tắc cân bằng.

- Bị trúng đạn: Reset Combo.

- Combo tăng hệ số thưởng tối đa x2.

Công thức dự kiến:

`ComboMultiplier = 1 + min(Combo × 0.1, 1.0)`

## 12.3. EXP và Level

Công thức dự kiến:

`EXP cần = 100 × Level^1.5`

- Khi đủ EXP, tăng Level.

- Giữ phần EXP dư.

- Có thể lên nhiều cấp nếu EXP nhận được đủ lớn.

## 12.4. Thưởng hoàn thành Sector

| Sector | Vàng | EXP |
| --- | --- | --- |
| 1 | 150 | 200 |
| 2 | 300 | 400 |
| 3 | 500 | 650 |
| 4 | 800 | 1.000 |
| 5 | 1.200 | 1.500 |

Chỉ cộng thưởng khi hoàn thành Sector hợp lệ. Không cộng thưởng trùng.

---

# 13. NĂM SECTOR VÀ CÂN BẰNG ĐỘ KHÓ

| Sector | Khu vực | Cấp độ | Số Wave | Hệ số địch | HP Boss |
| --- | --- | --- | --- | --- | --- |
| 1 | Earth Orbit | N5 | 3 | 1.0x | 800 |
| 2 | Moon Station | N5–N4 | 4 | 1.3x | 1.400 |
| 3 | Mars Frontier | N4 | 4 | 1.6x | 2.200 |
| 4 | Asteroid Belt | N4–N3 | 5 | 2.0x | 3.200 |
| 5 | Deep Space | N3 | 5 | 2.5x | 4.500 |

Độ khó được cân bằng dựa trên:

- Tốc độ di chuyển của địch.

- Số lượng địch xuất hiện.

- HP và sát thương của địch.

- Tốc độ bắn của Boss.

- Số lượng đạn trên màn hình.

- Mức độ phức tạp của từ vựng.

Độ khó Normal phải có thử thách nhưng không khiến người chơi bị quá tải ngay từ đầu.

---

# 14. TÀI NGUYÊN ĐỒ HỌA VÀ ÂM THANH

## 14.1. Nguyên tắc đồ họa

Không sử dụng hình khối đơn giản làm hình ảnh hoàn thiện.

Ưu tiên:

- Sprite phi thuyền.

- Sprite tàu địch.

- Sprite Boss.

- Sprite thiên thạch.

- Animation laser.

- Animation động cơ.

- Animation vụ nổ.

- Background không gian nhiều lớp.

## 14.2. Tài nguyên dự án

Tự thiết kế:

- 3 phi thuyền người chơi.

- 5 Boss.

- Hiệu ứng động cơ.

- Hiệu ứng laser.

- Hiệu ứng vụ nổ.

- Hiệu ứng khiên.

Tài nguyên bên ngoài:

- Kenney Space Shooter Redux – CC0 1.0.

- Kenney Planets – CC0 1.0.

- Lucide React – ISC License.

Nguồn:

- <https://kenney.nl/assets/space-shooter-redux>

- <https://kenney.nl/assets/planets>

Chỉ sử dụng asset có nguồn gốc và giấy phép rõ ràng.

## 14.3. Cấu trúc asset đề xuất

`public/assets/`

- `ships/`

- `enemies/`

- `bosses/`

- `effects/`

- `backgrounds/`

- `bullets/`

- `ui/`

- `audio/`

## 14.4. Âm thanh

- Nhạc nền Main Menu.

- Nhạc nền Gameplay.

- Nhạc Boss.

- Âm thanh bắn laser.

- Âm thanh trúng đạn.

- Âm thanh tiêu diệt địch.

- Âm thanh nhập đúng.

- Âm thanh nhập sai.

- Âm thanh Boss xuất hiện.

- Âm thanh nâng cấp.

---

# 15. HỆ THỐNG OFFLINE VÀ LOCALSTORAGE

## 15.1. Dữ liệu cần lưu

- Vàng.

- EXP.

- Level.

- Điểm.

- Cấp nâng cấp.

- Phi thuyền đã mở khóa.

- Phi thuyền đang sử dụng.

- Sector đã mở.

- Lịch sử từ vựng.

- Danh sách từ trả lời sai.

- Cài đặt âm thanh.

## 15.2. Cơ chế lưu trữ

Key:

`space-vocab-jp-storage`

Có:

- Dữ liệu mặc định.

- Schema Version.

- Hàm migrate.

- Kiểm tra JSON.

- Khôi phục dữ liệu mặc định nếu bị lỗi.

- Không lưu trạng thái trận đấu chưa hoàn tất.

## 15.3. Xử lý F5

Nếu người chơi tải lại trang giữa trận:

- Quay về trạng thái ngoài trận an toàn.

- Không giữ đạn và vị trí địch.

- Không cộng thưởng của trận chưa hoàn thành.

- Không mất dữ liệu Vàng, EXP và nâng cấp đã lưu trước đó.

---

# 16. LUỒNG ĐIỀU HƯỚNG

Main Menu:

- PLAY

- CONTINUE

- HANGAR

- VOCABULARY

- SHOP

- SETTINGS

Luồng chơi:

`Main Menu → Sector Select → Gameplay → Boss → Result`

Từ Result:

- Chơi lại.

- Chọn Sector.

- Nâng cấp.

- Về Main Menu.

CONTINUE:

- Tiếp tục tại Sector cao nhất đã mở khóa.

---

# 17. TIÊU CHÍ NGHIỆM THU

## 17.1. Gameplay và nhập từ

- Mỗi phi thuyền địch có một từ Kanji riêng.

- Hiển thị nhiều phi thuyền cùng lúc.

- Có duy nhất một ô nhập Hiragana.

- Nhập đúng từ nào, bắn đúng phi thuyền mang từ đó.

- Không cần click chọn mục tiêu.

- Không cần nhấn Space.

- Không tự động bắn khi không có đáp án đúng.

- Nhập sai không gây sát thương.

- Không cộng thưởng trùng.

- Khi có nhiều phi thuyền cùng từ, ưu tiên phi thuyền gần đáy nhất.

## 17.2. Điều khiển

- Di chuyển WASD.

- Di chuyển bằng phím mũi tên.

- Không đi ra ngoài bản đồ.

- Dash bằng Shift.

- Năng lượng tiêu hao và hồi đúng.

- Va chạm trừ Shield trước rồi HP.

- Có i-frames sau khi trúng đạn.

## 17.3. Wave và Boss

- Địch xuất hiện đúng Wave.

- Không vượt giới hạn số địch cùng lúc.

- Kết thúc Wave đúng điều kiện.

- Boss xuất hiện sau Wave cuối.

- Boss có HP riêng.

- Nhập đúng từ Boss để bắn.

- Nhập sai không gây sát thương.

- Boss chuyển Phase 2 khi HP &lt;= 50%.

- Hạ Boss thì hoàn thành Sector.

## 17.4. Từ vựng

- Dữ liệu N5/N4/N3 đúng.

- Kanji và Hiragana khớp nhau.

- Romaji chuyển đổi chính xác.

- Hỗ trợ IME.

- Xử lý NFC.

- Xử lý dakuten, handakuten và âm ghép.

- Lưu lịch sử từ sai.

- Không sinh từ ngoài danh sách dữ liệu.

## 17.5. Kinh tế và lưu trữ

- Mua phi thuyền trừ đúng Vàng.

- Nâng cấp ảnh hưởng thực tế trong trận.

- Chặn mua khi thiếu tiền.

- Chặn nâng cấp quá cấp tối đa.

- Không cộng thưởng hai lần.

- F5 không làm mất dữ liệu.

- JSON lỗi được khôi phục an toàn.

## 17.6. Giao diện và hiệu ứng

- Không dùng hình khối thay cho asset hoàn thiện.

- Có hiệu ứng laser.

- Có hiệu ứng vụ nổ.

- Có animation động cơ.

- Có background riêng cho từng Sector.

- HUD dễ đọc.

- Ô nhập Hiragana không che khuất gameplay.

---

# 18. KẾ HOẠCH TRIỂN KHAI THEO GIAI ĐOẠN

## Giai đoạn 1 – Phân tích và lập kế hoạch

- Kiểm tra cấu trúc dự án.

- Thống nhất gameplay.

- Xác định dữ liệu từ vựng.

- Thiết kế kiến trúc.

- Lập tiêu chí nghiệm thu.

**Trạng thái: Đang thực hiện.**

## Giai đoạn 2 – Hoàn thiện giao diện và tích hợp nền tảng

- Kiểm tra App.tsx và main.tsx.

- Hoàn thiện luồng điều hướng.

- Tích hợp Phaser với React.

- Hoàn thiện HUD.

- Hoàn thiện ô nhập Hiragana.

## Giai đoạn 3 – Phát triển gameplay cốt lõi

- Di chuyển phi thuyền.

- Sinh địch theo Wave.

- Hiển thị từ Kanji trên địch.

- Xử lý nhập Hiragana.

- Tự tìm mục tiêu tương ứng.

- Bắn laser và tính sát thương.

- HP, Shield và Dash.

## Giai đoạn 4 – Boss và nội dung học tập

- Năm Boss.

- Năm Sector.

- Dữ liệu N5/N4/N3.

- Lịch sử từ vựng.

- Chống lặp từ.

## Giai đoạn 5 – Kinh tế và lưu trữ

- Score, EXP, Gold.

- Combo.

- Hangar.

- Shop.

- Mở khóa phi thuyền.

- LocalStorage.

## Giai đoạn 6 – Đồ họa và âm thanh

- Sprite phi thuyền.

- Sprite địch.

- Boss.

- Background.

- Laser.

- Vụ nổ.

- Âm thanh.

## Giai đoạn 7 – Kiểm thử và hoàn thiện

- Unit Test.

- Integration Test.

- Test Unicode.

- Test gameplay.

- Test lưu dữ liệu.

- Test hiệu năng.

- `npm run build`.

- `npm run preview`.

---

# 19. CÁC CƠ CHẾ CŨ ĐÃ LOẠI BỎ

Nhằm tránh AI hoặc lập trình viên triển khai nhầm thiết kế cũ, các cơ chế sau không còn thuộc gameplay mới:

| Cơ chế cũ | Trạng thái |
| --- | --- |
| Điền ký tự Kana còn thiếu | LOẠI BỎ |
| Nhiều ô nhập Kana | LOẠI BỎ |
| Câu hỏi N5/N4/N3 theo sự kiện tấn công | LOẠI BỎ |
| Bullet Time 25% | LOẠI BỎ |
| Đồng hồ đếm ngược câu hỏi | LOẠI BỎ |
| Nhập đúng để né tránh tự động | LOẠI BỎ |
| Tự động chọn vị trí né đạn | LOẠI BỎ |
| Tự động bắn liên tục không cần đáp án | LOẠI BỎ |
| Click chọn phi thuyền mục tiêu | LOẠI BỎ |
| Chọn đáp án A/B/C/D | LOẠI BỎ |
| Nhập đáp án để tự động tiêu diệt toàn bộ tàu cùng từ | LOẠI BỎ |

**Cơ chế thay thế:** Một ô nhập Hiragana duy nhất → tìm phi thuyền mang từ Kanji tương ứng → bắn laser vào đúng mục tiêu → tính sát thương → tiêu diệt khi HP về 0.

---

# 20. QUY ĐỊNH BẮT BUỘC DÀNH CHO AI KHI TIẾP TỤC DỰ ÁN

 1. Đọc và kiểm tra cấu trúc dự án thực tế trước khi đề xuất chỉnh sửa.

 2. Không tự ý xóa hoặc thay thế chức năng đang hoạt động.

 3. Giữ nguyên React + Vite + TypeScript + Phaser 3.

 4. Không chuyển sang game engine khác.

 5. Không tự ý thay đổi gameplay đã thống nhất.

 6. Không thêm lại cơ chế điền Kana khuyết hoặc Bullet Time.

 7. Không thiết kế cơ chế click chọn phi thuyền.

 8. Không tạo nhiều ô nhập đáp án.

 9. Phải đảm bảo nhập đúng từ Kanji nào thì chỉ bắn mục tiêu tương ứng với từ đó.

10. Phải kiểm tra kỹ dữ liệu Kanji và cách đọc Hiragana.

11. Không dùng hình khối đơn giản làm đồ họa hoàn thiện.

12. Mỗi giai đoạn cần có tiêu chí kiểm thử cụ thể.

13. Khi phát hiện lỗi hoặc mâu thuẫn trong cấu trúc hiện tại, phải phân tích nguyên nhân và đề xuất phương án trước khi sửa.

14. Không tự ý triển khai giai đoạn tiếp theo khi chưa được phê duyệt.

---

# KẾT LUẬN

SPACE VOCABULARY JP được định hướng lại thành trò chơi **Space Shooter kết hợp Japanese Typing**.

Gameplay cốt lõi:

**Quan sát Kanji → Nhập Hiragana → Tự tìm mục tiêu → Bắn laser → Tiêu diệt phi thuyền → Nhận thưởng → Tiếp tục chiến đấu.**

Người chơi vừa phải di chuyển né đạn, vừa phải xử lý nhiều từ Kanji xuất hiện trên màn hình trong thời gian thực.

**Nền tảng kỹ thuật được giữ nguyên: React 18 + Vite 6 + TypeScript + Tailwind CSS 3 + Phaser 3 + Zustand + Vitest.**

**Trạng thái hiện tại: Giai đoạn 1 – Phân tích và lập kế hoạch. Chưa được phép viết hoặc chỉnh sửa mã nguồn cho đến khi có phê duyệt chính thức.**