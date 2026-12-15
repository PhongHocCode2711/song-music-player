# Sóng · B · Giữ danh sách đang phát khi thêm nhạc

**Cả hai phiên bản đều đạt 4/4 lượt.** Khi nhập nhạc, giao diện chuyển sang mục **Từ máy**. Các nút chuyển bài vẫn đi theo danh sách đã chọn trước đó.

## Kết quả

Cả hai kích thước màn hình cho cùng kết quả. Sau khi nhập tệp, bài đang nghe tiếp tục phát ở cả hai phiên bản.

| Tình huống | Phiên bản | Bài đang phát | Bấm Bài sau lần 1 | Bấm Bài sau lần 2 |
| --- | --- | --- | --- | --- |
| B1 · Tìm theo thể loại | Gốc | Rừng trong mây | Dưới ánh trăng | Rừng trong mây |
| B1 · Tìm theo thể loại | Sửa | Rừng trong mây | Dưới ánh trăng | Rừng trong mây |
| B2 · Một bài yêu thích | Gốc | Mưa Sài Gòn | Mưa Sài Gòn | Mưa Sài Gòn |
| B2 · Một bài yêu thích | Sửa | Mưa Sài Gòn | Mưa Sài Gòn | Mưa Sài Gòn |

## B1 · Tìm hai bài theo thể loại

1. Nhập `Ambient` vào ô tìm kiếm. Kiểm tra hai kết quả theo thứ tự **Rừng trong mây** và **Dưới ánh trăng**.
2. Chọn **Rừng trong mây**. Khi nhạc đã phát, chọn **Thêm nhạc** rồi mở `Ban-thu-2.mp3`.
3. Kiểm tra mục **Từ máy** hiển thị **Ban-thu-2** và trình phát vẫn đang phát **Rừng trong mây**.
4. Bấm **Bài sau** hai lần. Sau mỗi lần, chờ nhạc phát và ghi tên bài.

**Kỳ vọng** lần đầu chuyển sang **Dưới ánh trăng**, lần sau quay lại **Rừng trong mây**. Thao tác thêm tệp không làm thay đổi hai bài đã chọn để nghe.

## B2 · Thử với danh sách yêu thích chỉ có một bài

1. Trong một phiên mới, bấm trái tim cạnh **Mưa Sài Gòn**.
2. Mở mục **Yêu thích**, kiểm tra chỉ có một bài rồi chọn bài đó để phát.
3. Thêm `Ban-thu-2.mp3` khi nhạc đang phát. Để nguyên mục **Từ máy** vừa mở.
4. Bấm **Bài sau** hai lần và ghi nhận bài phát sau mỗi lần bấm.

**Kỳ vọng** bài duy nhất trong hàng đợi vẫn là **Mưa Sài Gòn**. Nếu **Ban-thu-2** tự phát, hàng đợi đã bị thay đổi ngoài ý muốn.

Phép thử dùng nút chuyển bài thủ công. Hành vi tự động khi bài phát hết nằm ngoài phạm vi này.

## Môi trường kiểm thử

- Codex thực hiện kiểm thử tự động ngày 15/12/2026 bằng Playwright 1.62.1 với Chrome 158.0.8127.108 trên Windows.
- Mỗi tình huống chạy trên cả `Song-original.html` và `Song-preview.html`, ở hai kích thước 1300 × 870 và 390 × 870 pixel. Cả hai kích thước đều được mô phỏng trên máy tính.
- Mỗi lượt bắt đầu với dữ liệu trình duyệt riêng, sáu bài có sẵn và chế độ phát ngẫu nhiên đã tắt. Hai phiên bản chạy từ tệp trên máy.
- Sau mỗi lần chuyển bài, chương trình kiểm tra tên bài, trạng thái phát và thời gian phát vượt 0,1 giây. Phép thử không đánh giá chất lượng âm thanh.
