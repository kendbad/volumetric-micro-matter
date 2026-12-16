# Kiến Trúc Hệ Thống — Volumetric Micro-Matter (Giai đoạn A)

## 1. Phân tách ba lớp bắt buộc (Điều 7)

Hệ thống tách biệt tuyệt đối ba lớp để dữ liệu vật chất không bao giờ phụ thuộc vào scene graph hay mesh hiển thị:

### 1.1 Lớp Tồn Tại — Matter (`src/matter/`)
- [`src/matter/materials.ts`](../src/matter/materials.ts):
  - Định nghĩa 20 loại vật chất Hoa Hạ có thông số vật lý (`densityKgM3`, `hardness`) đồng thiết kế với ngôn ngữ Organic 3D Pixel: bảng màu 5 nấc dịch sắc độ (hue-shifted Hoa Hạ sơn thủy), độ sắc nấc ánh sáng (`stepSharpness`), hệ số cụm vi mô dị hướng (`clusterScale`), kiểu tổ chức cụm (`strata`, `crystalline`, `fibrous`, `foliage`, `organic`, `fluid`), phản xạ, tán xạ xuyên khối (`subsurface`) và độ tự sáng tiết chế.
  - Đóng gói vào một bảng tra cứu GPU 20×8 `RGBA8` (`NEAREST`) để fragment shader tra cứu đơn lệnh, phù hợp GPU mobile.
- [`src/matter/volumeField.ts`](../src/matter/volumeField.ts):
  - `DensityField3D`: lưu trường khoảng cách có dấu `sdf` (`Float32Array`, âm = vật chất rắn, dương = không gian trống), `material` (`Uint8Array`), `stratum` (địa tầng / vòng năm tâm mộc / tham số sinh trưởng), `aux` (độ ẩm / linh khí), và `flow` (vector tiếp tuyến dị hướng 3D).
  - Cung cấp phép lấy mẫu trilinear, vector pháp tuyến giải tích theo gradient trường, **Volumetric Ambient Occlusion 3D thực** (bắn tia dò trực tiếp trong trường mật độ 3D), thống kê bảo toàn thể tích (`computeStats`) và đóng gói `TEXTURE_3D` (`packForSliceTexture`) phục vụ mặt cắt thể tích thời gian thực.

### 1.2 Lớp Hình Thái — Form (`src/form/` & `src/specimens/`)
Sáu thuật toán kiến tạo thể tích độc lập, chuyên biệt theo bản chất vật chất:
1. **Dual Surface Nets + Newton Iso-Projection + Taubin Relaxation** (`src/form/surfaceNets.ts`) — Địa chất phân tầng, mái hẫng, vách đá, nền địa thế.
2. **Analytical Cleavage-Plane Faceted Crystal SDF + Sharp-Crease Extractor** (`src/form/crystalField.ts`) — Tinh thể lục giác/đa diện có mặt cát khai sắc nét và bậc sinh trưởng.
3. **Tropism Vascular Growth Graph → Continuous Smooth-Min (`smin`) 3D Convolution** (`src/form/vascularGrowth.ts`) — Cổ thụ với rễ ôm địa thế thực, thân xoắn, chạc hòa khối liên tục (ép bán kính tối thiểu $\ge 1.26 \times \text{cellSize}$ chống đứt gãy Nyquist), lõi tâm mộc nội khối, kết hợp tán cụm kim tùng sắp xếp theo góc vàng (phyllotaxis).
4. **3D Differential Morphogenesis & Braided Helical Filament Field** (`src/form/morphogenesis.ts`) — Sinh cơ huyền ảo với gợn mép vi phân theo sóng giao thoa và trụ san hô xoắn bện.
5. **Real-Time 2D Shallow-Water Wave & Velocity PDE Solver + Ballistic Stream-Tube Volume** (`src/form/fluidSystem.ts`) — Giải phương trình sóng nước nông 2D bước thời gian cố định 60 Hz quanh đá ngầm, nối liền lòng dẫn thượng nguồn → thác rơi parabol có độ dày 2 mặt → bọt/giọt bắn theo quỹ đạo động.
6. **3D Curl-Advected Orographic Cloud & Coupled Elemental Spirit-Qi Potential Field** (`src/form/volumetricGas.ts`) — Mây đa tầng `TEXTURE_3D` uốn quanh trường SDF cô phong; trường linh khí xoắn kép hữu hạn ngân sách năng lượng đồng thời tạo tinh thể băng pha chuyển và nâng định hướng 58 mảnh vật chất theo đường dòng cân bằng.

### 1.3 Lớp Hiển Thị — Renderer (`src/renderer/`)
Pipeline WebGL2 thuần (không dùng Three.js, không yêu cầu extension float-FBO để tương thích 100% Safari iOS / Metal):
- **Pass 1 (Shadow Map):** `1024×1024` `DEPTH_COMPONENT24` cho cả mesh thể tích và micro-cluster instanced (3×3 PCF mềm).
- **Pass 2 (Opaque Scene → `opaqueFbo`):** Bầu trời sơn thủy (hoặc nền trung tính khi ở chế độ `Độc lập` / `Raw`) + Mesh thể tích + Cụm vi vật chất 3D GPU-instanced.
  - Ngôn ngữ **Organic 3D Pixel** khóa theo hệ trục vật liệu 3D cục bộ `(T, B, N)` dựa trên `flowDir` và `normal`, dùng `fwidth` chống pixel crawl/shimmer ở xa, và dùng `flat out float vMatId` chống loang cầu vồng giữa các vật chất.
- **Pass 3 (`blitFramebuffer` → `mainFbo` + Transparent / Volumetric / Research Passes):**
  - **Cross-Section Cap (`SLICE_CAP_FS`):** dựng mặt cắt thực từ `sampler3D` lộ vòng tâm mộc / địa tầng / mạch khoáng bên trong khối đặc.
  - **Depth-Aware Living Fluid (`FLUID_FS`):** đọc `opaqueColor` + `opaqueDepth` để tính độ dày cột nước thực, hấp thụ quang học Beer-Lambert, khúc xạ đá ngầm, caustic cụm pixel và bọt mép nông tự động.
  - **Depth-Aware 3D Volumetric Raymarcher (`VOLUME_RAY_FS`):** bắn 28 bước IGN-jittered + 2 mẫu bóng mặt trời dọc tia ánh sáng, cắt chính xác theo `opaqueDepth` để cô phong đâm xuyên biển mây không lộ mặt phẳng giấy.
  - **Research X-Ray Skeleton / Vector Field (`LINE_VS/FS`):** hiển thị mạng mạch dẫn rễ–thân–cành, trục tinh thể, đường dòng nước và luồng khí/linh khí.
- **Pass 4 (Composite & Apparent Pixel Scale):** Xuất khung hình với tỷ lệ pixel biểu kiến có thể kiểm thử (`Sắc nét 1×`, `Vi Pixel 1.5×`, `Pixel 2×`) trong khi HTML/CSS giữ sắc nét native Retina DPR.

## 2. Nguồn ngẫu nhiên độc lập & Chuyển chế độ không sinh lại
- `src/core/rng.ts`: Tách 4 dòng `formSeed`, `substrateSeed`, `detailSeed`, `sceneSeed` qua `SplitMix32` + `Mulberry32`. Thay `detailSeed` giữ nguyên tuyệt đối mesh thể tích chính; nhập seed bất kỳ trong `[0, 999_999_999]` hoặc chuỗi ký tự bất kỳ.
- Mọi thành phần dựng hình gắn nhãn `layer: 'primary' | 'substrate' | 'companion'`. Chuyển `Sinh cảnh` ↔ `Độc lập` ↔ `Nghiên cứu` chỉ đổi trạng thái hiển thị của renderer — **0 lần sinh lại dữ liệu**.
