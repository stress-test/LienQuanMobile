# Thiên Vực · MOBA 3D 5v5

Bản thử nghiệm 0.1.0 chạy trên trình duyệt hỗ trợ WebGL 2. Bạn có thể xoay camera sau lưng tướng, nhìn từ trên cao hoặc thu phóng tự do. Thiên Vực là dự án độc lập có nhân vật và mỹ thuật nguyên bản.

![Thiên Vũ trên cầu đường giữa](docs/duong-giua.webp)

*Hình dựng từ cảnh 3D của game ở đường giữa, đã ẩn lớp điều khiển.*

## Chơi ngay

1. [Tải mã nguồn ZIP](https://github.com/stress-test/LienQuanMobile/archive/refs/heads/main.zip), giải nén và mở `index.html` bằng Chrome, Edge hoặc Safari có WebGL 2.
2. Chọn một trong 16 tướng, bấm từng biểu tượng để xem ba chiêu chủ động và một nội tại. Bấm **Vào trận** để đánh cùng 9 bot.
3. Theo lính, phá ba trụ trên cùng một đường rồi phá tinh thạch đối phương. Trụ có dấu ◆ còn được bảo vệ. Vòng đỏ biểu thị tầm đánh của trụ địch.

Muốn một tệp duy nhất, chạy `node pack.cjs`. Mở `Thien-Vuc-3D.html` trong trình duyệt để chơi ngoại tuyến. Tệp đã nhúng cả hai ảnh, CSS và JavaScript.

## Phòng bạn bè

Máy chủ cần Node.js 20 trở lên. Dự án không phụ thuộc gói npm bên ngoài.

```sh
node server.cjs
```

Mở [trang chơi trên máy chủ](http://localhost:8080). Các máy khác trong mạng nội bộ dùng địa chỉ LAN hiện ở cửa sổ lệnh. Chọn tướng trước, sau đó mở **Phòng bạn bè**. Chủ phòng tạo mã 6 ký tự, bạn bè nhập mã, chủ phòng bấm **Bắt đầu 5v5**. Chỗ trống sẽ do bot chơi. Nếu có hai người chọn cùng một tướng, họ phải ở hai đội khác nhau. Máy chủ tự xếp đội và xử lý sát thương, hồi chiêu, vàng, vật phẩm và kết quả.

Phòng chạy trong bộ nhớ, phù hợp mạng nội bộ tin cậy. Khi mất kết nối quá 20 giây, bot tiếp quản. Máy chủ dừng thì phòng đóng. Có thể đặt biến môi trường `PORT` và `HOST`. Dịch vụ lưu trữ trang tĩnh chỉ hỗ trợ đấu với máy. Chưa có máy chủ Internet vận hành sẵn.

## Điều khiển

| Thao tác | Máy tính | Điện thoại |
|---|---|---|
| Di chuyển | WASD | Cần trái |
| Xoay camera | Kéo chuột hoặc phím trái/phải | Vuốt vùng trống |
| Đánh thường | Giữ Space hoặc chuột trái | Giữ nút kiếm |
| Ưu tiên đánh công trình trong tầm | Giữ F | Giữ nút trụ |
| Dùng chiêu | Q, E, R | Chạm từng nút kỹ năng |
| Biến về | B, đứng yên 4 giây | Chạm nút nhà |
| Đổi góc nhìn | V, cuộn để thu phóng | Nút camera |
| Nhìn thẳng về phía địch | C | Nút tâm ngắm |
| Mua trang bị | P | Chạm số vàng |
| Xem thành tích | Giữ Tab | Chạm tỉ số |
| Cài đặt | Esc | Nút tạm dừng |

Nếu máy yếu, mở **Cài đặt** và chọn đồ họa **Tiết kiệm**. Trên điện thoại nên xoay ngang. Mở menu sẽ tạm dừng trận chơi đơn. Phòng nhiều người vẫn tiếp tục.

## Cơ chế

- Ba đường, mỗi đội có 9 trụ và 1 tinh thạch. Mỗi đợt lính cách nhau 16 giây.
- Vàng và kinh nghiệm đến từ lính gần bạn, hạ gục, hỗ trợ, phá trụ và quái. Tướng đạt tối đa cấp 15. Có 6 trang bị, mỗi món mua một lần.
- Năm hộ vệ cho tăng sát thương cá nhân trong 25 giây. Cự linh ở sông tăng 22% sát thương cho cả đội trong 42 giây.
- Mỗi tướng có một nội tại riêng. Ba chiêu chủ động kết hợp từ các cơ chế dùng chung. Kỹ năng tự chọn mục tiêu. Hướng lướt theo hướng di chuyển hoặc hướng nhìn.
- Bản thử nghiệm dùng mô hình low-poly tạo bằng mã. Cây và đá trang trí chưa chặn đường, bản đồ nhỏ hiển thị cả hai đội. Chưa có tài khoản, xếp hạng, lưu tiến trình hoặc chống gian lận cho máy chủ công cộng.

## Phát triển và kiểm tra

| Tệp | Nhiệm vụ |
|---|---|
| `arena.js` | Mô phỏng 30 bước/giây, AI, kỹ năng, công trình, cửa hàng |
| `gl.js` | WebGL 2, lưới hình học, vật liệu, phép chiếu |
| `world.js` | Tướng, chuyển động, địa hình, trụ và hiệu ứng 3D |
| `ui.js`, `style.css`, `index.html` | Sảnh, điều khiển, HUD, bản đồ nhỏ và kết nối phòng |
| `server.cjs` | Máy chủ HTTP, phòng, kiểm tra lệnh, đồng bộ trạng thái |
| `pack.cjs` | Đóng gói bản ngoại tuyến một tệp |
| `test.cjs` | Kiểm thử bằng Node.js |

Chạy `node --test test.cjs`. Bộ kiểm thử gồm 8 trường hợp cho kỹ năng, nội tại, thứ tự phá trụ, mua đồ, biến về, hồi sinh, trận AI hoàn chỉnh và giao thức phòng. Xem [prompt bàn giao](PROMPT.md) để tiếp tục dự án.

Chân dung trong `heroes.webp` và nền sảnh `sky.webp` được tạo bằng AI cho dự án. Mô hình 3D được dựng từ hình học trong mã. Âm thanh phản hồi thao tác do Web Audio tổng hợp.
