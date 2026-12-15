# Sóng · A · Chuyển bài sau khi tải lại trang

**Bản sửa đạt 4/4 lượt.** Bản gốc bỏ qua bài nhập từ máy trong cả 4 lượt, dù thư viện vẫn hiển thị đủ 7 bài.

## Kết quả

Cả hai kích thước màn hình cho cùng kết quả. Mỗi lượt bắt đầu chuyển bài từ **Chiều bên biển** sau khi tải lại trang.

| Tình huống | Phiên bản | Bấm Bài trước | Sau đó bấm Bài sau | Đánh giá |
| --- | --- | --- | --- | --- |
| A1 · Thêm một tệp | Gốc | Cánh buồm đỏ | Chiều bên biển | Lỗi |
| A1 · Thêm một tệp | Sửa | Ban-thu | Chiều bên biển | Đạt |
| A2 · Thêm trùng rồi gỡ một bài | Gốc | Cánh buồm đỏ | Chiều bên biển | Lỗi |
| A2 · Thêm trùng rồi gỡ một bài | Sửa | Ban-thu | Chiều bên biển | Đạt |

## A1 · Khôi phục bài vừa thêm

1. Mở phiên bản cần thử, chọn **Thêm nhạc** rồi mở `Ban-thu.mp3`.
2. Nhấn **Ctrl + R**, chờ thư viện hiển thị 7 bài. Kiểm tra **Ban-thu** ở cuối danh sách và **Chiều bên biển** đang được chọn.
3. Bấm **Bài trước**, chờ phát rồi ghi tên bài. Bấm **Bài sau** và kiểm tra lại.

**Kỳ vọng** khi lùi từ bài đầu, trình phát phải chuyển tới bài cuối của thư viện. Bấm tiến từ đó phải quay về bài đầu.

## A2 · Kiểm tra nhập trùng và gỡ bản sao

1. Trong một phiên mới, thêm cùng lúc `Ban-thu.mp3` và `Ban-thu-2.mp3`.
2. Thêm lại chính tệp `Ban-thu.mp3`. Kiểm tra mục **Từ máy** chỉ có hai bài.
3. Gỡ bản sao **Ban-thu-2** trong ứng dụng, giữ lại **Ban-thu**.
4. Tải lại trang. Từ **Chiều bên biển**, bấm **Bài trước** rồi **Bài sau**.

**Kỳ vọng** hàng đợi phải có đúng một bản **Ban-thu** và không còn **Ban-thu-2**. Bài cuối vẫn phải phát được sau khi tải lại.

Cả hai bản đều loại được tệp trùng và hiển thị đúng bài còn lại. Điểm khác biệt nằm ở hàng đợi. Bản gốc quay về bài thứ sáu, còn bản sửa phát bài thứ bảy như mong đợi.

## Môi trường kiểm thử

- Codex thực hiện kiểm thử tự động ngày 15/12/2026 bằng Playwright 1.62.1 với Chrome 158.0.8127.108 trên Windows.
- Mỗi tình huống chạy trên cả `Song-original.html` và `Song-preview.html`, ở hai kích thước 1300 × 870 và 390 × 870 pixel. Cả hai kích thước đều được mô phỏng trên máy tính.
- Mỗi lượt bắt đầu với dữ liệu trình duyệt riêng, sáu bài có sẵn và chế độ phát ngẫu nhiên đã tắt. Hai phiên bản chạy từ tệp trên máy.
- Sau mỗi lần chuyển bài, chương trình kiểm tra tên bài, trạng thái phát và thời gian phát vượt 0,1 giây. Phép thử không đánh giá chất lượng âm thanh.
