# Báo Cáo Nghiệm Thu Giai Đoạn A — Volumetric Form Lab

## 1. Phạm vi & Trạng thái trung thực (Điều 72, 79, 80, 83)

| Hạng mục | Trạng thái | Ghi chú trung thực |
|---|---|---|
| Greenfield độc lập, repo mới, Site Cloudflare cố định mới | **ĐẠT** | Không kế thừa mã, shader, asset hay deployment cũ |
| Tối thiểu 3 phương pháp tạo hình thể tích khác biệt | **ĐẠT (6 phương pháp)** | Surface Nets địa tầng, Analytical Cleavage Crystal SDF, Vascular Smooth-Min Convolution, Differential Morphogenesis, Shallow-Water 2D + Ballistic Stream-Tube, 3D Curl/Potential Volume Raymarching |
| Bao phủ đầy đủ 7 họ nền tảng | **ĐẠT (7 mẫu)** | `A-01` Địa chất, `A-02` Khoáng vật, `A-03` Thực vật, `A-04` Sinh cơ huyền ảo, `A-05` Chất lỏng, `A-06` Chất khí, `A-07` Linh khí & Nguyên tố |
| 3 chế độ (`Sinh cảnh`, `Độc lập`, `Nghiên cứu`) không sinh lại mẫu | **ĐẠT (đã kiểm chứng tự động)** | `generationCount` giữ nguyên `9 → 9` qua tất cả chuyển chế độ |
| Kiểm tra Raw Form (tắt micro-clusters & hậu kỳ) | **ĐẠT (đã kiểm ảnh thực)** | Cổ thụ và địa chất giữ nguyên độ khối, silhouette và chạc liên tục |
| Kiểm tra Mặt cắt thể tích 3D thực (`Cross-Section`) | **ĐẠT (đã kiểm ảnh thực)** | Lộ vòng tâm mộc đồng tâm trong thân/cành cây và các lớp trầm tích nghiêng trong vách đá |
| Seed độc lập & kiểm thử seed bất kỳ ngoài preset | **ĐẠT (35/35 mẫu vượt qua)** | Vitest xác minh 5 seed tùy ý (`1, 42, 1337, 202612, 987654321`) × 7 mẫu + kiểm chứng ảnh thực seed `424242` trên `A-03` |
| Nghiệm thu hiệu năng Safari trên **iPhone 15 Pro Max thật** | **CHƯA XÁC NHẬN** | Môi trường hiện tại là Linux VM (SwiftShader headless Chromium); chưa có thiết bị iPhone thật. Site đã tích hợp nút **Xuất Log Telemetry (.json)** (P50/P95/P99 frame time, draw calls, triangles, GPU info) để người dùng đo trực tiếp trên iPhone 15 Pro Max thật. |

## 2. Phân tách Dựng hình · Biểu diễn · Mô phỏng kiểm chứng

- **Dựng hình thể tích thực:** `A-01`..`A-04`, `A-06` (đỉnh núi + thể tích mây 3D), `A-07` (bệ mạch + tinh thể huyền băng + trường linh khí 3D) đều được kiến tạo từ trường thể tích 3D / SDF giải tích thực.
- **Biểu diễn thị giác / gần đúng:** Cụm vi vật chất Organic 3D Pixel khóa theo không gian 3D, ánh sáng phân bậc theo vật chất, khúc xạ & hấp thụ quang học Beer-Lambert của nước, tán xạ mây Henyey-Greenstein, dao động gió lệch pha và quỹ đạo lơ lửng theo đường dòng trường linh khí.
- **Mô phỏng đã kiểm chứng thực tế ở Giai đoạn A:** Phương trình sóng & vận tốc nước nông 2D (`40×40`, fixed-timestep 60 Hz) trên `A-05` với phản xạ quanh vật cản đá ngầm và xung lực chân thác (đo năng lượng sóng $E \approx 1.34$, vận tốc đỉnh $\approx 1.28\text{ u/s}$, 1.001 ô hoạt động). Các mô phỏng dài hạn (xói mòn theo thời gian, sinh trưởng/tổn thương thực vật, khí tượng toàn vị diện, phá hủy & lưu lịch sử) thuộc **Giai đoạn D** và chưa được tuyên bố ở Giai đoạn A.

## 3. Các phương pháp & lỗi đã phát hiện trong quá trình nghiên cứu (và cách xử lý)

1. **Lỗi loang dải màu cầu vồng tại ranh giới vật chất (đã phát hiện qua kiểm ảnh thực vòng 1 & đã khắc phục):**
   - *Nguyên nhân:* Truyền `materialId` dưới dạng thuộc tính vertex nội suy tuyến tính khiến GPU nội suy từ `InkSlateRock (0)` qua `MountainMoss (11)` đi ngang qua tất cả các vật chất trung gian (`1..10`).
   - *Khắc phục:* Chuyển sang `flat out float vMatId` (GLSL ES 3.00), kết hợp độ mịn của lưới Surface Nets để ranh giới vật chất bám tự nhiên theo cụm Organic 3D Pixel — loại bỏ 100% dải cầu vồng.
2. **Đứt gãy nhánh nhỏ trên `A-03` dưới ngưỡng Nyquist của lưới thể tích (đã phát hiện qua kiểm ảnh vòng 1 & đã khắc phục):**
   - *Nguyên nhân:* Một vài cành cấp 3 có bán kính nhỏ hơn $0.75 \times \text{cellSize}$ khiến hàm SDF bỏ sót nút lưới.
   - *Khắc phục:* Ràng buộc bán kính thể tích tối thiểu `minVolRadius = 1.26 * maxCellSize` khi tích chập Smooth-Min — đảm bảo 100% cành và rễ liền mạch tuyệt đối trên mọi seed.
3. **Ngân sách tam giác tán cây quá nặng trên `A-03` ở thử nghiệm ban đầu (7.268 cụm / ~374k tam giác → đã tối ưu 14×):**
   - *Nguyên nhân:* Quá nhiều cụm lá nhỏ chồng chéo (50 tam giác/cụm × 7.268 cụm) gây nghẽn Shadow Pass và Opaque Pass.
   - *Khắc phục:* Thiết kế lại mẫu cụm kim tùng còn 24 tam giác sắc nét (3 tầng quạt đan xen) và mật độ ~1.000–1.500 cụm có kích thước hài hòa → giảm tổng tam giác `A-03` từ **373.8k xuống ~56k** (với chỉ **12 draw calls**) mà tán vẫn thoáng và nhiều tầng chiều sâu.
4. **Chi phí lấy mẫu `sampler3D` quá dày ở Raymarching `A-06`/`A-07` ban đầu (~480 fetch/pixel → tối ưu 6×):**
   - *Khắc phục:* Tinh giản còn 28 bước IGN-jittered + 2 mẫu bóng mặt trời dọc tia ánh sáng + lọc bỏ khoảng rỗng sớm, giữ nguyên tầng sắc độ mây Hoa Hạ và độ mượt khi tiến sát.
5. **Mép nước hồ `A-05` nhô 3 tam giác qua vách đá trước (đã phát hiện qua kiểm ảnh vòng 1 & đã khắc phục):**
   - *Khắc phục:* Thu gọn biên lưới mặt hồ về `ex² + ez² <= 0.96` để nước ôm kín trong lòng chậu đá.
6. **Khung xương mạch dẫn (`skeleton_field`) bị che khuất bởi vỏ gỗ đặc (đã phát hiện qua kiểm ảnh vòng 2 & đã khắc phục):**
   - *Khắc phục:* Chuyển pass vẽ lưới khung xương/trường vector sang chế độ X-Ray (`DEPTH_TEST` tắt riêng cho lớp đường nghiên cứu) để nhìn rõ trục rễ–thân–cành xuyên qua khối đặc.

## 4. Số liệu đo đạc thực tế (Linux VM · Headless Chromium SwiftShader · 1280×800)

> Lưu ý trung thực: FPS trên Linux VM sử dụng SwiftShader CPU (~10–14 FPS) **không đại diện cho GPU Apple A17 Pro trên iPhone 15 Pro Max thật**. Các chỉ số hình học (draw calls, tam giác, thời gian sinh CPU và dung lượng bundle 54 KB gzip) mới là số liệu thực nghiệm trực tiếp ở môi trường này.

| Mẫu | Phương pháp | Draw Calls | Tam giác | Cụm vi mô 3D | Ô thể tích rắn / Tổng | Thời gian sinh CPU | GPU Upload |
|---|---|---:|---:|---:|---:|---:|---:|
| `A-01` Địa chất | Surface Nets phân tầng | 12 | 26.3k | 169 | 16.0k / 169k | 654 ms | 1.3 ms |
| `A-02` Khoáng vật | Cleavage SDF cạnh sắc | 10 | 13.5k | 228 | 11.5k / 102k | 586 ms | 4.3 ms |
| `A-03` Thực vật | Vascular Smooth-Min | 12 | 56.1k | 1,511 | 5.5k / 194k | 909 ms | 9.5 ms |
| `A-04` Sinh cơ | Morphogenesis 3D | 12 | 37.4k | 240 | 10.1k / 169k | 874 ms | 9.0 ms |
| `A-05` Chất lỏng | Shallow-Water 2D + Thác | 12 | 30.2k | 192 | 30.9k / 130k | 628 ms | 5.5 ms |
| `A-06` Chất khí | Orographic 3D Volume | 11 | 12.3k | 140 | 17.9k / 172k | 553 ms | 1.0 ms |
| `A-07` Linh khí | Elemental Curl + Shards | 13 | 13.2k | 150 | 15.7k / 144k | 282 ms | 0.6 ms |
