# ☭ HỆ THỐNG TIMELINE 3D - TRIẾT HỌC MARX-LENIN

Dự án này là một ứng dụng web tương tác 3D nhằm trực quan hóa dòng chảy lịch sử của chủ nghĩa Marx-Lenin. Hệ thống kết hợp công nghệ đồ họa 3D với nhận diện cử chỉ tay bằng AI để tạo ra trải nghiệm người dùng hiện đại và sống động.

---

## 🏗️ 1. KIẾN TRÚC HỆ THỐNG

Ứng dụng được xây dựng theo mô hình **Client-side duy nhất**, không cần Server phức tạp (có thể chạy bằng Python SimpleHTTPServer) với các thành phần chính:

| Tên File | Vai trò |
|----------|---------|
| `index.html` | Cấu trúc UI, Overlay, và nhúng các thư viện bên ngoài. |
| `style.css` | Giao diện, hiệu ứng chuyển cảnh, layout Overlay và Carousel. |
| `data.js` | **Cơ sở dữ liệu & Cấu hình**. Chứa toàn bộ nội dung lịch sử và thông số kỹ thuật (Physics, Zoom, Colors). |
| `script.js` | **Lõi hệ thống**. Xử lý Three.js (Scene, Camera, Timeline), Logic chuyển cảnh (View Manager). |
| `gesture.js` | **Module AI**. Xử lý nhận diện cử chỉ tay bằng MediaPipe và map vào các hành động trong 3D. |

---

## 🚀 2. CÔNG NGHỆ SỬ DỤNG

*   **Three.js (r128):** Hiển thị không gian 3D, đường cong Timeline, các hạt (Particles) và hiệu ứng phát sáng.
*   **MediaPipe Hands:** Thư viện AI do Google phát triển để theo dõi 21 khớp xương trên bàn tay qua Webcam.
*   **GSAP (GreenSock):** Xử lý các hiệu ứng hoạt họa UI mượt mà (scatter title, transitions).
*   **CSS Glassmorphism:** Tạo các lớp phủ mờ tinh tế cho giao diện người dùng.

---

## ✨ 3. CÁC TÍNH NĂNG CHÍNH

### A. Chế độ điều khiển kép (Dual Mode)
1.  **Gesture Mode:** Cho phép điều khiển từ xa qua Camera. Hệ thống tự động nhận diện bàn tay và gán các cử chỉ vào hành động.
2.  **Mouse Mode:** Chế độ truyền thống dùng chuột để kéo/phóng to và click.

### B. Cấu trúc nội dung đa tầng (Drill-down)
*   **Tầng 1 - Carousel:** Xem tổng quan các giai đoạn lớn (6 giai đoạn chính).
*   **Tầng 2 - Timeline View:** Click vào một giai đoạn để vào dòng thời gian chi tiết của giai đoạn đó.
*   **Tầng 3 - Detail View:** Click vào một node để xem bài viết chi tiết, danh sách sự kiện và các nhánh nhỏ (Sub-nodes).

### C. Cơ chế tương tác thông minh
*   **Virtual Cursor:** Con trỏ ảo hiển thị trong Gesture Mode để người dùng biết mình đang chỉ vào đâu.
*   **Edge Scrolling:** Khi giữ ngón tay ở mép màn hình, Timeline sẽ tự động cuộn (Auto-pan).
*   **Dynamic Wave:** Đường Timeline được vẽ bằng thuật toán Catmull-Rom mượt mà, thay đổi độ uốn lượn dựa trên số lượng node.

---

## 🖖 4. HƯỚNG DẪN CỬ CHỈ TAY (GESTURE LOGIC)

| Tay | Cử chỉ | Hành động tương ứng |
|-----|--------|---------------------|
| **Phải** | `☝️ 1 ngón trỏ` | Di chuyển Con trỏ ảo (Cursor). |
| **Phải** | `✌️ 2 ngón (V)` | **Chọn (Click)**: Vào Card, Mở Node, Bấm nút UI. |
| **Phải** | `✊ Nắm đấm` | **Thu nhỏ (Zoom Out)** Timeline. |
| **Phải** | `👍 Ngón cái` | **Phóng to (Zoom In)** Timeline. |
| **Phải** | `🖖 3 ngón (hoặc hơn)` | **Back**: Quay lại màn hình trước đó. |
| **Trái** | `🖐 Xòe bàn tay` | **Di chuyển (Pan)** không gian 3D hoặc **Cuộn (Scroll)** nội dung. |
| **Trái** | `👈/👉 Vuốt` | Chuyển đổi giữa các Thẻ trong Carousel. |

---

## 📈 5. CÁC USE CASE TRIỂN KHAI

1.  **Trưng bày bảo tàng số / Triển lãm:** Người dùng không cần chạm vào màn hình, chỉ cần đứng trước camera để điều khiển nội dung.
2.  **Bài giảng tương tác:** Giáo viên sử dụng Timeline để minh họa sự phát triển của các học thuyết theo thời gian một cách sống động.
3.  **Tự học trực quan:** Học sinh dễ dàng hình dung mối liên hệ giữa các sự kiện lớn và các sự kiện con thông qua cấu trúc phân cấp.

---

## 🛠️ 6. CÁCH MỞ RỘNG TIẾP THEO

1.  **Thêm nội dung:** Chỉ cần chỉnh sửa file `data.js` (Tuân theo format trong [HUONG_DAN.md](file:///d:/mln_final/mln/HUONG_DAN.md)).
2.  **Đổi âm nhạc/hình ảnh:** Thay thế file `dang.mp3` hoặc các ảnh trong folder `/image`.
3.  **Tối ưu Performance:** Có thể điều chỉnh `particleCount` trong `CONFIG` để phù hợp với các thiết bị yếu hơn.

---
© Marx-lenin by Group 8 + 5
