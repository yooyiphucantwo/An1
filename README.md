# Happy Birthday, Moaw ♥ — Build 1/8

Bản nền chạy trực tiếp trên GitHub Pages, không có bước build và không cần GitHub Actions.

## Công nghệ

- HTML/CSS/JavaScript modules.
- Three.js `0.188.0` (r188), được ghim trong import map ở `index.html`.
- Render 3D qua WebGL.
- Điều khiển cảm ứng bằng Pointer Events.

## Chạy

Mở `index.html` qua GitHub Pages hoặc một static web server. Không mở trực tiếp bằng `file://` vì trình duyệt chặn JavaScript modules.

## Điều khiển

- Cần trái: di chuyển.
- Nút Chạy: bật/tắt chạy nhanh.
- Nút Nhảy: nhảy.
- Nút Đấm: hoạt ảnh đấm.
- Vuốt nửa phải màn hình: xoay camera.
- `+10 phút`: bỏ qua 10 phút trong thời gian game.

Đồng hồ bắt đầu lúc 23:00 ngày 24/01/2027 (giờ Việt Nam), thời gian game chạy nhanh gấp 2,5 lần thời gian thực.

## Lưu ý

Nhân vật và môi trường trong Build 1 là hình khối placeholder để kiểm tra engine, va chạm và điều khiển. Đây chưa phải chất lượng anime 3D cuối cùng. Three.js được tải từ jsDelivr nên lần đầu mở game cần có kết nối Internet.

Xem `assets/ASSET_GUIDE.md` để biết vị trí đặt tài nguyên cho các Build tiếp theo.
