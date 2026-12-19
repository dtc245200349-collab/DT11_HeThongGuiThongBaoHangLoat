# NotifyLab · Đề tài 11 · Hệ thống gửi thông báo hàng loạt

Lưu Quang Lực · dtc245200349 · CNTT K23E

| Mốc | Phần mới | Cách kiểm tra |
|---|---|---|
| [Tuần 1](Lưu%20Quang%20Lực%20-%20dtc245200349/DuAn/DT11_HeThongGuiThongBaoHangLoat/Tuan1/README.md) | Phân tích, sơ đồ kiến trúc, 5 MEP | Đọc luồng và tiêu chí nghiệm thu |
| [Tuần 2](Lưu%20Quang%20Lực%20-%20dtc245200349/DuAn/DT11_HeThongGuiThongBaoHangLoat/Tuan2/README.md) | REST và PostgreSQL | 4 địa chỉ đầu vào còn 3, thử gửi lại |
| [Tuần 3](Lưu%20Quang%20Lực%20-%20dtc245200349/DuAn/DT11_HeThongGuiThongBaoHangLoat/Tuan3/README.md) | SignalR | Quan sát Progress theo mã chiến dịch |
| [Tuần 4](Lưu%20Quang%20Lực%20-%20dtc245200349/DuAn/DT11_HeThongGuiThongBaoHangLoat/Tuan4/README.md) | GraphQL | So sánh hai tập trường và truy vấn sai |
| [Tuần 5](Lưu%20Quang%20Lực%20-%20dtc245200349/DuAn/DT11_HeThongGuiThongBaoHangLoat/Tuan5/README.md) | gRPC | Thử tiêu đề 151 ký tự |
| [Tuần 6](Lưu%20Quang%20Lực%20-%20dtc245200349/DuAn/DT11_HeThongGuiThongBaoHangLoat/Tuan6/README.md) | RabbitMQ, hai worker, Mailpit | Xem thư, worker và kết quả từng địa chỉ |

Đây là các phiên bản thực hành được dựng lại theo trình tự môn học. Mỗi thư mục tự chạy, không cần sao chép mã từ tuần trước. Dùng Docker Desktop, SDK .NET 10 và PowerShell 7. Mở thư mục tuần 2–6, nhấn Chay.cmd và đợi Docker hoàn tất. Tuần 2–5 tạo chiến dịch mẫu khi chạy. Tuần 6 mở giao diện web để bạn tự tạo chiến dịch. Để dừng, mở terminal trong đúng thư mục tuần và chạy `docker compose down`. Dữ liệu PostgreSQL vẫn còn trong volume.

Tuần 6 có cả NotifyLab Studio và client console. Các cổng API lần lượt từ 18102 đến 18106. Chỉ dùng cục bộ với dữ liệu giả, chưa có xác thực. Tuần 6 dùng Mailpit, không cần mật khẩu email. Khi nộp, dùng riêng thư mục tuần theo yêu cầu của lớp.

## Cấu trúc dự án

`Lưu Quang Lực - dtc245200349/DuAn/DT11_HeThongGuiThongBaoHangLoat/` chứa các thư mục `Tuan1` đến `Tuan6`. Mỗi tuần có README riêng.

## Chạy bản tích hợp

Nhấn đúp **ChayTong.cmd** để chạy tuần mới nhất có Chay.ps1. Muốn xem đến tuần 4, chạy `.\ChayTong.cmd 4` ngay trong thư mục này. Chương trình chỉ khởi động phiên bản đã tích hợp các tuần trước. Tuần 6 mở [NotifyLab Studio](http://127.0.0.1:18106/). Mỗi tuần có dữ liệu riêng. Tuần 1 chỉ hiển thị tài liệu.
Khi đã build và chưa sửa mã, dùng `.\ChayTong.cmd -Nhanh` để dùng lại bản đã biên dịch.

