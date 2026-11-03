# 🚇 Underground Metro Station 3D FPS Simulation

> **Mô phỏng kiến trúc 3D tương tác góc nhìn thứ nhất (FPS) Ga tàu điện ngầm theo bản vẽ kỹ thuật kỹ thuật số với đoàn tàu 5 toa Alstom Metropolis.**

Ứng dụng mô phỏng chi tiết không gian kiến trúc ngầm của tuyến đường sắt đô thị (Hanoi Metro Tuyến 3 - Nhổn - Ga Hà Nội), từ vỉa hè mặt đất, lối vào nhà ga kính, sảnh trung chuyển soát vé AFC, giếng thông tầng khổng lồ, ke ga ngầm với cửa chắn tự động PSD, cho đến đoàn tàu 5 toa Alstom Metropolis lăn bánh qua thung lũng thiên nhiên đến Ga Cầu Giấy và cửa hàng tiện ích Metro Mart 24/7.

---

## 🌟 Tính Năng Nổi Bật (Key Features)

- **Chuẩn xác theo hồ sơ bản vẽ kỹ thuật (Architectural Blueprint Accuracy):**
  - Tái hiện chính xác các mốc cao độ kỹ thuật theo bản vẽ mặt cắt 1-1, 2-2, 3-3:
    - `±0.000m`: Mặt đường & vỉa hè đô thị 8 làn xe.
    - `+0.600m`: Gian đón khách kết cấu khung thép & vách kính cường lực chống ngập.
    - `-4.000m`: Cầu thang bộ và thang cuốn có mái che dẫn vào lòng đất.
    - `-10.000m`: Sảnh trung chuyển (Concourse $5.600\,\text{m}^2$), hệ thống cổng soát vé tự động AFC, phòng vé và khoảng thông tầng giếng trời ($800\,\text{m}^2$).
    - `-16.750m`: Sàn kè ga trung tâm ($5.200\,\text{m}^2$, dài $110\,\text{m}$) phục vụ tàu 5 toa.
    - `-19.500m`: Bản đáy bê tông cốt thép hầm ga ngầm.
- **Đoàn tàu Alstom Metropolis 5 toa hoàn chỉnh:**
  - Thiết kế ngoại thất & nội thất mô phỏng đoàn tàu Alstom Metropolis thực tế.
  - Hệ thống cửa điện tự động đồng bộ thời gian thực với cửa chắn ke ga (PSD - Platform Screen Doors).
  - Ghế hành khách có thể tương tác ngồi xuống (`E`) ngắm cảnh qua cửa sổ khi tàu di chuyển.
- **Hành trình mở rộng (Scenic Nature Journey):**
  - Tàu rời ga ngầm tiến vào thung lũng thiên nhiên ngoài trời với núi đá, cây xanh, suối nước và ánh nắng tự nhiên.
  - Cập bến Ga tiếp theo (Ga Cầu Giấy), dẫn lên tầng trung chuyển có siêu thị tiện ích Metro Mart 24/7 và thang bộ/cuốn lên mặt đất Đường Cầu Giấy.
- **3 Chế độ Camera linh hoạt:**
  - **FPS (First-Person Perspective, 90° FOV):** Trải nghiệm góc nhìn thứ nhất chân thực, có kiểm soát trọng lực, leo cầu thang mượt mà, phát hiện va chạm tường/cột/vách ngăn và ngồi ghế.
  - **Drone Orbit:** Góc quay bao quát tự do từ trên cao cho phép ngắm nhìn toàn bộ cấu trúc quy hoạch ga và cảnh quan.
  - **Auto Tour (Cinematic Walkthrough):** Chế độ hướng dẫn viên tự động đưa người xem qua 10 chặng tham quan từ mặt đất đến ke ga và hành trình trên tàu.
- **Hệ thống âm thanh sống động (Web Audio API Synthesizer):**
  - Tổng hợp âm thanh không gian không cần file tải ngoài: tiếng bánh sắt rít trên ray thép, tiếng động cơ biến tần VVVF tăng/giảm tốc, chuông cảnh báo đóng/mở cửa, tiếng quạt gió thông gió đường hầm và tiếng bước chân.
- **Hệ thống NPC hành khách:**
  - Mô phỏng hành khách di chuyển, chờ tàu tại ke ga và lên/xuống tàu khi mở cửa.
- **Bản vẽ kỹ thuật tương tác (Interactive Blueprint Overlay):**
  - Tích hợp sẵn bộ bản vẽ mặt bằng và mặt cắt kỹ thuật (Images 0 - 6) kèm chức năng phóng to/thu nhỏ và dịch chuyển tức thời (teleport) đến từng cao độ.

---

## 🎮 Hướng Dẫn Điều Khiển (Controls)

| Phím / Thao tác | Chức năng |
| :--- | :--- |
| **W, A, S, D** hoặc **Phím mũi tên** | Di chuyển (Tiến / Lùi / Trái / Phải) |
| **Di chuột (Mouse Look)** | Xoay góc nhìn (Click "Mouse Look" để khóa con trỏ) |
| **E** | Ngồi xuống ghế ngắm cảnh / Đứng dậy khi ở trên tàu |
| **Shift** | Chạy nhanh (Sprint) |
| **Space** | Nhảy (Jump) |
| **C** | Cúi người (Crouch) |
| **F** | Bật / Tắt đèn pin chiếu sáng (Flashlight) |
| **M** | Mở / Đóng bảng bản vẽ kỹ thuật (Blueprint Overlay) |
| **Dock Điều Khiển Bên Dưới** | Đổi chế độ Camera, Chuyển cảnh (Teleport), Kích hoạt tàu chạy, Bật/tắt âm thanh |

---

## 🗺️ 10 Chặng Trải Nghiệm (Walkthrough Milestones)

1. **±0.000m:** Xuất phát từ vỉa hè mặt đất & tiến vào nhà ga kính (+0.600m).
2. **-4.000m:** Đi xuống cầu thang bộ/cuốn có mái che dẫn vào lòng đất.
3. **-10.000m:** Sảnh soát vé & đi qua cửa kiểm soát vé tự động AFC.
4. **-10.000m:** Băng qua khu vực thông tầng ($S=800\,\text{m}^2$) ngắm nhìn ke ga bên dưới.
5. **-16.750m:** Đi thang cuốn xuống sàn kè ga trung tâm ($L=110\,\text{m}$, $S=5.200\,\text{m}^2$).
6. **-16.750m:** Bước vào toa tàu Alstom Metropolis qua cửa kính an toàn PSD.
7. **-16.750m ➜ Mặt đất:** Ngồi ghế ngắm phong cảnh thiên nhiên thung lũng, sông núi khi tàu chạy.
8. **-16.750m:** Tàu cập bến Ga Cầu Giấy, bước xuống sàn ke ga mới.
9. **-10.000m:** Lên tầng trung chuyển, ghé vào cửa hàng tiện ích Metro Mart 24/7.
10. **±0.000m:** Đi thang bộ/cuốn lên mặt đất Đường Cầu Giấy dưới ánh nắng và bóng cây.

---

## 🛠️ Công Nghệ Sử Dụng (Tech Stack)

- **Three.js (WebGL):** Engine dựng hình không gian 3D, chiếu sáng PBR (Physically Based Rendering), đổ bóng mềm PCF và hiệu ứng sương mù khí quyển.
- **React 19:** Quản lý giao diện người dùng (UI) và trạng thái ứng dụng.
- **Tailwind CSS v4:** Tạo kiểu giao diện HUD hiện đại, mờ nền (backdrop-blur) và bo góc công thái học.
- **Lucide React:** Bộ biểu tượng hiển thị trực quan.
- **Web Audio API:** Bộ tổng hợp âm thanh định vị âm học đường hầm thời gian thực.
- **Vite & Bun:** Công cụ đóng gói (bundler) và runtime hiệu năng cao.

---

## 📂 Cấu Trúc Thư Mục (Project Structure)

```text
├── public/                     # Tài nguyên tĩnh và hình ảnh bản vẽ kỹ thuật (Images 0-6)
├── src/
│   ├── audio/
│   │   └── soundEngine.ts      # Bộ tổng hợp âm thanh đường hầm và tàu điện ngầm
│   ├── components/
│   │   ├── BlueprintOverlay.tsx # Giao diện xem bản vẽ kỹ thuật & teleport
│   │   └── HUD.tsx              # Thanh thông tin HUD, phím tắt & thanh điều khiển
│   ├── player/
│   │   └── fpsController.ts    # Bộ điều khiển FPS, va chạm vật lý, leo dốc & ngồi ghế
│   ├── world/
│   │   ├── alstomTrain.ts      # Mô hình tàu Alstom Metropolis 5 toa & logic vận hành
│   │   ├── autoTourController.ts # Bộ điều khiển cinematic tour tự động
│   │   ├── journeyExtensionBuilder.ts # Cảnh quan thiên nhiên, Ga Cầu Giấy & Metro Mart
│   │   ├── materials.ts        # Bộ vật liệu PBR (bê tông, đá granite, kim loại, kính)
│   │   ├── metroStationBuilder.ts # Dựng kết cấu kiến trúc Ga Trung Tâm theo cote
│   │   ├── passengerNPCs.ts    # Hệ thống hành khách NPC
│   │   ├── stairBankBuilder.ts # Dựng cầu thang bộ, thang cuốn & dốc va chạm
│   │   └── textures.ts         # Khởi tạo procedural texture cho bề mặt vật liệu
│   ├── App.tsx                 # Khởi tạo Scene Three.js, game loop & ánh sáng
│   ├── types.ts                # Định nghĩa Typescript
│   └── main.tsx                # Điểm khởi chạy ứng dụng React
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy (Getting Started)

### Yêu cầu môi trường
- [Bun](https://bun.sh/) (khuyến nghị) hoặc [Node.js](https://nodejs.org/) (phiên bản 18+).

### 1. Cài đặt thư viện phụ thuộc
```bash
bun install
# hoặc nếu dùng npm:
# npm install
```

### 2. Chạy môi trường phát triển (Development Mode)
```bash
bun run dev
# hoặc:
# npm run dev
```
Mở trình duyệt tại địa chỉ: `http://localhost:3000`

### 3. Kiểm tra mã nguồn (Type Check)
```bash
bun run lint
```

### 4. Đóng gói bản phát hành (Production Build)
```bash
bun run build
```
Thư mục xuất kết quả sẽ nằm tại `./dist`.

---

## 📄 Bản Quyền & Giấy Phép (License)

Dự án được xây dựng phục vụ mục đích nghiên cứu, mô phỏng kiến trúc và chuyển giao công nghệ.
Mã nguồn phát hành theo giấy phép **Apache-2.0**.
