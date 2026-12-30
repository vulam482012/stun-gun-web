# Volt-X9 — Mô phỏng súng chích điện giải trí

Ứng dụng web tĩnh (PWA) mô phỏng súng chích điện giải trí chạy mượt trên điện thoại (ưu tiên màn hình dọc) và máy tính, **không sử dụng bất kỳ file âm thanh hay ảnh bên ngoài nào**.

## Tính năng chính
- **Tia hồ quang điện thời gian thực 60fps** vẽ bằng `<canvas>` (thuật toán midpoint displacement, glow nhiều lớp, tia lửa bắn ra xung quanh, hỗ trợ màn hình HiDPI).
- **Âm thanh điện giật tổng hợp** hoàn toàn bằng Web Audio API (Sawtooth + Square oscillators biến điệu + White Noise qua BiquadFilterNode).
- **Rung phần cứng + fallback CSS jitter**: dùng `navigator.vibrate` trên thiết bị hỗ trợ và tự động rung giật khung máy bằng CSS cho desktop/iOS.
- **Đèn Flash camera thật (Torch API) + Screen Strobe**: tùy chọn bật đèn Flash sau trên trình duyệt hỗ trợ, tự giải phóng camera khi tắt hoặc rời tab, kèm chớp màn hình fallback.
- **Điều khiển đầy đủ**: công tắc khóa an toàn (Safety Switch), 3 chế độ (`Giữ` / `Khóa` / `Xung`), 3 cường độ (`Nhẹ` / `Mạnh` / `Quá tải`), 3 bộ skin (`Tactical` / `Volt` / `Plasma`), màn hình LED điện áp và tụ điện giả lập.
- **Chống kẹt trạng thái**: tự ngắt âm thanh, rung, chớp và đèn flash khi nhả tay ngoài nút, `pointercancel`, `blur`, `visibilitychange` hoặc `pagehide`.
- **Hỗ trợ PWA**: cài đặt ra màn hình chính và mở offline nhờ `manifest.json` và `sw.js`.

## Cách chạy cục bộ (Local)
Mở terminal trong thư mục `D:\StunGunWeb`:

- Với Python:
  ```bash
  py -m http.server 8000
  ```
- Hoặc với Node.js:
  ```bash
  npx --yes http-server -p 8000
  ```

Truy cập `http://localhost:8000` (lưu ý: Camera Torch API và Service Worker yêu cầu `localhost` hoặc `HTTPS`).

## Cách public qua GitHub Pages
1. Tạo một repository public mới trên GitHub (ví dụ: `stun-gun-web`).
2. Liên kết và đẩy mã nguồn từ `D:\StunGunWeb`:
   ```bash
   git remote add origin https://github.com/<username>/stun-gun-web.git
   git branch -M main
   git push -u origin main
   ```
3. Vào **Settings → Pages** của repo:
   - Source: **Deploy from a branch**
   - Branch: **`main`** / folder **`/(root)`**
   - Nhấn **Save**.
4. Chờ 1–2 phút, truy cập URL public: `https://<username>.github.io/stun-gun-web/`.

## Lưu ý tương thích Android / iOS
| Tính năng | Android Chrome | iOS Safari | Máy tính |
|---|---|---|---|
| Tia sét Canvas 60fps | Hỗ trợ đầy đủ | Hỗ trợ đầy đủ | Hỗ trợ đầy đủ |
| Âm thanh Web Audio | Hỗ trợ (mở khóa ở lần chạm đầu) | Hỗ trợ (nhớ tắt nút gạt im lặng iPhone) | Hỗ trợ đầy đủ |
| Rung phần cứng (`navigator.vibrate`) | Hỗ trợ | Không hỗ trợ (tự fallback rung CSS) | Không hỗ trợ (tự fallback rung CSS) |
| Đèn Flash camera (Torch API) | Hỗ trợ trên hầu hết máy (cần HTTPS & quyền Camera) | Không hỗ trợ (tự fallback chớp màn hình) | Không hỗ trợ (tự fallback chớp màn hình) |
| Cài ra màn hình chính (PWA) | Chrome menu → Thêm vào MH chính | Safari Share → Thêm vào MH chính | Chrome/Edge Install |

> Lưu ý: Ứng dụng chỉ mang tính giải trí mô phỏng, **không tạo điện thật**. Không dùng hiệu ứng chớp màn hình/âm thanh lớn gần người nhạy cảm ánh sáng hoặc bệnh tim.
