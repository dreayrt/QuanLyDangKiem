# Hệ thống quản lý đăng kiểm xe ô tô

## 1. MÔ TẢ TỔNG QUAN HỆ THỐNG 

Hệ thống đăng kiểm xe ô tô trực tuyến được xây dựng nhằm hỗ trợ chủ phương tiện theo dõi thời hạn đăng kiểm, nhận thông báo nhắc lịch tự động và thực hiện đặt lịch đăng kiểm online tại các trung tâm đăng kiểm. 

Hệ thống cho phép cơ quan quản lý đăng kiểm quản lý thông tin trung tâm đăng kiểm, quy định kiểm định, danh sách phương tiện và toàn bộ dữ liệu liên quan. Đồng thời hỗ trợ nhân viên đăng kiểm thực hiện kiểm định và cập nhật kết quả lên hệ thống. 

## 2. CÁC TÁC NHÂN (ACTORS) 

- **Chủ phương tiện (User)**
- **Nhân viên đăng kiểm (Staff)**
- **Quản trị hệ thống (Admin)**
- **Hệ thống gửi thông báo (Email/SMS Service – External System)**

## 3. MÔ TẢ NGHIỆP VỤ CHI TIẾT 

### 3.1. Quản lý thông tin hệ thống (Admin) 

- Quản trị viên đăng nhập vào hệ thống  
- Cập nhật:  
  - Danh sách trung tâm đăng kiểm  
  - Thời gian làm việc  
  - Quy định đăng kiểm  
  - Loại phương tiện và chu kỳ đăng kiểm  
- Quản lý tài khoản người dùng và nhân viên  

### 3.2. Đăng ký và đăng nhập (User) 

- Người dùng đăng ký tài khoản bằng email/số điện thoại  
- Hệ thống xác thực và lưu thông tin  
- Người dùng đăng nhập để sử dụng dịch vụ  

### 3.3. Quản lý phương tiện (User) 

- Người dùng khai báo thông tin phương tiện:  
  - Biển số xe  
  - Loại xe  
  - Năm sản xuất  
  - Ngày đăng kiểm gần nhất  
- Hệ thống tự động:  
  - Tính toán thời hạn đăng kiểm tiếp theo  
  - Lưu trữ và theo dõi trạng thái  

### 3.4. Nhắc lịch đăng kiểm tự động 

- Hệ thống định kỳ kiểm tra dữ liệu  
- Trước khi hết hạn (ví dụ: 7–15–30 ngày):  
  - Gửi thông báo qua Email/SMS  
- Nội dung gồm:  
  - Thông tin xe  
  - Thời hạn đăng kiểm  
  - Gợi ý đặt lịch  

### 3.5. Đặt lịch đăng kiểm online (User) 

- Người dùng chọn:  
  - Trung tâm đăng kiểm  
  - Ngày giờ phù hợp  
- Hệ thống kiểm tra:  
  - Slot còn trống  
- Nếu hợp lệ:  
  - Lưu lịch hẹn  
  - Gửi xác nhận  
- Người dùng có thể:  
  - Hủy lịch  
  - Đổi lịch  

### 3.6. Thực hiện đăng kiểm (Staff) 

- Nhân viên đăng nhập hệ thống  
- Xem danh sách lịch hẹn  
- Kiểm tra thông tin phương tiện  
- Tiến hành kiểm định  

### 3.7. Cập nhật kết quả đăng kiểm 

- Sau khi kiểm định:  
  - Cập nhật:  
    - Kết quả (Đạt / Không đạt)  
    - Thời hạn đăng kiểm tiếp theo  
    - Ghi chú  
  - Hệ thống gửi kết quả cho người dùng  

### 3.8. Tra cứu và theo dõi (User) 

- Người dùng có thể:  
  - Xem trạng thái đăng kiểm  
  - Xem lịch sử đăng kiểm  
  - Nhận thông báo kết quả  

### 3.9. Báo cáo và thống kê (Admin) 

- Thống kê:  
  - Số lượng xe đăng kiểm  
  - Tỷ lệ đạt / không đạt  
  - Hiệu suất trung tâm đăng kiểm  

### 3.10. Thanh toán phí đăng kiểm 

- Sau khi đặt lịch đăng kiểm thành công, người dùng thực hiện thanh toán phí đăng kiểm thông qua hệ thống. Hệ thống hỗ trợ các phương thức thanh toán: 
  - Thanh toán trực tiếp tại trung tâm đăng kiểm (CASH)  
  - Thanh toán trực tuyến qua ngân hàng hoặc ví điện tử  
- Đối với thanh toán trực tuyến: 
  - Hệ thống chuyển hướng người dùng đến cổng thanh toán  
  - Sau khi thanh toán thành công, hệ thống cập nhật trạng thái giao dịch  
- Đối với thanh toán trực tiếp: 
  - Người dùng thanh toán tại trung tâm  
  - Nhân viên xác nhận thanh toán trên hệ thống  
- Người dùng có thể theo dõi trạng thái thanh toán trong hệ thống. 

## 4. CÁC TÌNH HUỐNG NGOẠI LỆ 

- Người dùng nhập sai thông tin xe  
- Xe đã hết hạn đăng kiểm  
- Trung tâm hết lịch trống  
- Người dùng hủy lịch  
- Nhân viên cập nhật sai kết quả  
- Hệ thống gửi thông báo thất bại  

## 5. QUY TẮC NGHIỆP VỤ (BUSINESS RULES) 

- Mỗi lịch hẹn phải có một giao dịch thanh toán  
- Chỉ khi thanh toán thành công thì lịch hẹn mới được xác nhận hoàn tất  
- Thanh toán online cần xác nhận từ hệ thống ngân hàng  
- Thanh toán trực tiếp cần xác nhận từ nhân viên 
- Mỗi phương tiện chỉ có 1 lịch hẹn tại một thời điểm  
- Không được đặt lịch trong quá khứ  
- Chu kỳ đăng kiểm phụ thuộc:  
  - Loại xe  
  - Năm sản xuất  
- Thông báo nhắc lịch gửi trước: 7 / 15 / 30 ngày  
- Kết quả đăng kiểm phải được cập nhật ngay sau khi kiểm định 
