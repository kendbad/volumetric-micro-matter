# Volumetric Micro-Matter · Stage A (Volumetric Form Lab)

**Kiến tạo thể tích từ vi vật chất · High-Fidelity Organic 3D Pixel**

Greenfield real-time 3D volumetric form research platform built with TypeScript, Vite, and a zero-dependency custom WebGL2 Organic 3D Pixel renderer (~54 KB gzipped client bundle).

> **Phạm vi hiện tại:** Chỉ **Giai đoạn A — Volumetric Form Lab** (Điều 72). Các giai đoạn B–G (Composition Lab, Living Surface, Fluid/Atmosphere quy mô rộng, Adaptive Matter & Simulation, Đại Thiên Địa, Phi hành, Mở rộng & Hợp nhất) chưa được triển khai và chỉ bắt đầu sau khi người dùng trực tiếp duyệt Giai đoạn A.

## Quick Start (Clean Build & Test)

```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev      # Local dev server (http://localhost:5173)
npm run preview  # Serve production dist/ (http://localhost:4173)
```

## 7 Foundational Matter Families & 6 Distinct Volumetric Methods

| Code | Family | Specimen | Volumetric Generation Method |
|------|--------|----------|------------------------------|
| `A-01` | Địa chất & Nền | **Thanh Vân Đoạn Nhai** | Stratified 3D Volumetric Density Field + Dual Surface Nets with Newton iso-projection & 3D field-raytraced Volumetric AO |
| `A-02` | Khoáng vật & Tinh thể | **Huyền Ngọc Tinh Quặng** | Anisotropic Analytical Cleavage-Plane Faceted Crystal SDF + Sharp-Crease Polygonal Extractor fused with Volcanic Basalt Host Field |
| `A-03` | Thực vật sinh trưởng | **Cổ Tùng Bàn Căn** | Hormonal Tropism Vascular Growth Graph → Continuous Smooth-Min (`smin`) Convolution 3D Field + Phyllotactic Layered Canopy Clusters |
| `A-04` | Sinh cơ huyền ảo | **Linh San Hô Quỳnh Liên** | 3D Differential Morphogenesis (Wave-Interference Lamellar Buckling) + Braided Helical Filament Volume Extraction |
| `A-05` | Chất lỏng & Thủy văn | **Phi Bộc Lưu Tuyền** | Real-Time 2D Shallow-Water Wave & Velocity Simulation (60 Hz fixed-timestep) + Ballistic Gravitational Stream-Tube Volume + Depth-Buffer Beer-Lambert Optical Refraction |
| `A-06` | Chất khí & Khí quyển | **Vân Hải Khí Lưu** | 3D Curl-Advected Orographic Cloud Density Volume (`TEXTURE_3D`) + Depth-Aware WebGL2 Volumetric Raymarching with Henyey-Greenstein Silver-Lining Scattering |
| `A-07` | Linh khí & Nguyên tố | **Ngưng Linh Huyền Mạch** | 3D Coupled Elemental Potential & Helical Curl Field (`TEXTURE_3D`) driving Physical Crystallizing Rime Spires & Equilibrium Levitating Mineral Shards |

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Matter / Form / Renderer 3-layer separation, data structures, and shader pipeline.
- [docs/STAGE_A_LAB_REPORT.md](docs/STAGE_A_LAB_REPORT.md) — Quantitative measurements, failed/rejected approaches, visual bug fixes, and honest verification status (including iPhone 15 Pro Max acceptance status).
- [docs/REGRESSION_PRESETS.json](docs/REGRESSION_PRESETS.json) — Locked Stage A seeds, camera presets, lighting configs, and method signatures for regression tracking.
- [docs/HANDOVER.md](docs/HANDOVER.md) — Clean continuation guide for any human or AI taking over after Stage A approval.
