# Hướng Dẫn Tiếp Quản — Volumetric Micro-Matter

## 1. Trạng thái hiện tại & Cổng dừng
- Dự án đang dừng đúng tại **Cổng Nghiệm Thu Giai Đoạn A — Volumetric Form Lab** (Điều 72).
- **KHÔNG** tự động triển khai Giai đoạn B (`Composition Lab` / `Living Surface Lab`), Giai đoạn C–G hoặc gameplay trước khi người dùng trực tiếp phê duyệt Giai đoạn A.
- Khi người dùng yêu cầu chỉnh sửa mỹ thuật hoặc biến thể trong Giai đoạn A, giữ nguyên **cùng một repository** và **cùng một địa chỉ Site nghiệm thu cố định** (`https://volumetric-micro-matter.kendbad.workers.dev`).

## 2. Quy trình kiểm tra & build sạch
```bash
git clone https://github.com/kendbad/volumetric-micro-matter.git
cd volumetric-micro-matter
npm install
npm run typecheck
npm test
npm run build
```
Build tự động nhúng hash commit thực (`__APP_SHORT_COMMIT__`) vào góc trên trái của giao diện để đối chiếu nghiệm thu.

## 3. Công cụ tự động hóa & Hồi quy
- `tests/formLab.test.ts`: kiểm chứng toàn bộ 7 mẫu, tính độc lập giữa các dòng seed, 35 tổ hợp seed bất kỳ và độ ổn định mô phỏng nước nông 2D.
- `window.__FORM_LAB__`: API kiểm thử không ảnh hưởng trải nghiệm người dùng (`selectSpecimen`, `setViewMode`, `setResearchOverlay`, `setSlice`, `setCameraPresetIndex`, `getGenerationCount`, `getSnapshot`).
- URL query params hỗ trợ mở trực tiếp cảnh hồi quy: `?specimen=flora&mode=research&overlay=cross_section`.

## 4. Những mục mở & bước tiếp theo sau khi người dùng duyệt Giai đoạn A
1. **Nghiệm thu iPhone 15 Pro Max Safari thật:** Thu thập file JSON từ nút *"Xuất Log Telemetry (.json)"* trên iPhone thật để xác nhận mục tiêu 60 FPS / P95 ≤ 20 ms / ổn định nhiệt sau 30 phút.
2. **Giai đoạn B1–B2 (chỉ khi được duyệt):** Tách chiết các thành phần độc lập về tồn tại (địa thế nền, thực vật nguyên thể, cụm khoáng vật, lòng dẫn–chất lỏng) mà **không tách linh kiện rời rễ/thân/cành/tán**; tái kiến tạo cảnh chuẩn để kiểm tra không suy giảm nghệ thuật; bổ sung Composition Lab trong cùng Site.
3. **Giai đoạn B3 → C → D → E → F → G:** Tuần tự từng cổng, không nhảy cóc.
