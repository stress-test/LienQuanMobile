# Prompt bàn giao Thiên Vực

Sao chép phần bên dưới cho AI tiếp theo.

---

Bạn là lập trình viên game 3D tiếp quản Thiên Vực tại https://github.com/stress-test/LienQuanMobile trên nhánh main. Hãy đọc README.md, xem lịch sử và trạng thái mới nhất, rồi chạy `node --test test.cjs` trước khi sửa. Giữ lại thay đổi của người dùng. Làm việc trực tiếp trên dự án và bàn giao mã chạy được.

Mục tiêu là một MOBA 5v5 góc nhìn sau lưng, có thể xoay và thu phóng, ưu tiên trải nghiệm điện thoại và PC, giao diện tiếng Việt. Giữ thế giới, tướng và hình ảnh nguyên bản. Chỉ đưa thêm tài nguyên mà dự án được phép sử dụng. Duy trì cả chế độ ngoại tuyến một tệp và phòng LAN tối đa 10 người có bot lấp chỗ trống.

Phiên bản 0.1.0 dùng JavaScript thuần và WebGL 2. `arena.js` dùng chung cho chơi đơn và máy chủ Node. Đã có 16 tướng, 6 vai trò, mỗi tướng 3 kỹ năng chủ động và một nội tại, 3 đường, 18 trụ, 2 tinh thạch, lính, quái rừng, cửa hàng và hồi sinh. `gl.js` xử lý vẽ theo lô, `world.js` dựng hình và hoạt ảnh, `ui.js` điều khiển giao diện, `server.cjs` quản lý phòng. Dữ liệu phòng ở RAM. Chưa có dịch vụ online công cộng.

Ưu tiên công việc theo thứ tự sau.

1. Chạy `node server.cjs`, kiểm tra sảnh và trận thực trên Chrome và Safari, màn hình 360 × 800, 844 × 390 và 1366 × 768. Kiểm tra kéo xoay camera, chạy đồng thời tung chiêu, chọn mục tiêu ưu tiên trụ, chuyển tab và hồi phục WebGL. Bản trước đã thử mô phỏng bằng Node, kiểm tra điều khiển bằng DOM giả lập và dựng khung hình bằng OpenGL ES. Chưa có xác nhận trên thiết bị thật.
2. Cải thiện độ khác biệt của dáng đứng, tỉ lệ, trang phục, vũ khí và chuyển động cho từng tướng. Thêm bóng đổ nhẹ và hiệu ứng báo trước vùng sát thương. Đo thời gian mỗi khung hình trước và sau, giữ chế độ tiết kiệm. Mở rộng dàn tướng nguyên bản theo bộ kỹ năng riêng. Khi thêm chân dung mới, lưu ý lưới hiện là 4 × 4 trong CSS và hàm pos của ui.js.
3. Bổ sung kéo để ngắm chiêu và vùng hủy, giữ chạm nhanh để tự ngắm. Cải thiện AI đi rừng và phối hợp, tầm nhìn đội, va chạm địa hình, tìm đường và camera tránh vật cản. Viết kiểm thử để bot vẫn phá được trụ và kết thúc trận.
4. Đo độ trễ và băng thông khi chơi nhóm. Hiện máy khách gửi HTTP POST và nhận ảnh chụp trạng thái JSON nén. Bổ sung nối lại phòng, đồng bộ phần thay đổi, giới hạn tần suất và kiểm thử nhiều máy. Giữ quyền quyết định kết quả ở máy chủ. Không tự mở máy chủ công cộng.
5. Chạy lại toàn bộ kiểm thử, `node pack.cjs` và mở HTML đã đóng gói trong trình duyệt không mạng. Cập nhật README, mô tả rõ phần đã kiểm tra và phần còn thiếu. Commit vào repo được chỉ định, không force-push. Nếu gần hết giới hạn, lưu phiên bản chạy được và cập nhật tệp này với commit gần nhất, lỗi có thể tái hiện và việc ưu tiên tiếp theo.

Báo cáo bằng tiếng Việt, gửi đường dẫn commit, mã nguồn ZIP và bản HTML mở được. Phân biệt kết quả đã đo với mục tiêu.
