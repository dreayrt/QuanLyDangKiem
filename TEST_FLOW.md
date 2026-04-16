# Quy trình Kiểm thử (Test Flow) - Hệ thống Quản lý Đăng kiểm (Vehicle Inspection System)

Tài liệu này mô tả chi tiết quy trình kiểm thử (test flow) cho tất cả các chức năng chính trong hệ thống quản lý đăng kiểm từ góc độ của các vai trò người dùng (Admin, User/Chủ xe, Staff/Nhân viên).

---

## 1. Authentication & Authorization (Xác thực và Phân quyền)
**Mục tiêu:** Đảm bảo người dùng có thể đăng nhập, đăng ký và truy cập đúng quyền hạn.

*   **TC1.1 - Đăng ký tài khoản (Register):**
    *   Truy cập trang đăng ký.
    *   Nhập thông tin hợp lệ (Email, Mật khẩu, Số điện thoại, Tên) -> *Kết quả: Đăng ký thành công, tạo tài khoản mới với role mặc định là `User`.*
    *   Nhập email đã tồn tại -> *Kết quả: Báo lỗi trùng email.*
*   **TC1.2 - Đăng nhập (Login):**
    *   Nhập đúng thông tin tài khoản -> *Kết quả: Đăng nhập thành công, nhận token, chuyển hướng đến Dashboard tương ứng với Role.*
    *   Nhập sai thông tin (email hoặc mật khẩu) -> *Kết quả: Báo lỗi sai thông tin.*
*   **TC1.3 - Phân quyền (Role Check):**
    *   User cố gắng truy cập trang của Admin/Staff (`/admin`, `/staff`) -> *Kết quả: Bị từ chối quyền truy cập (403 Forbidden hoặc redirect).*
    *   Staff truy cập trang Admin -> *Kết quả: Từ chối.*
*   **TC1.4 - Đăng xuất (Logout):**
    *   Click Đăng xuất -> *Kết quả: Xóa token, chuyển về trang chủ/đăng nhập.*

---

## 2. Test Flow - Dành cho User (Chủ Phương Tiện)
**Mục tiêu:** Đảm bảo User có thể quản lý thông tin xe, đặt lịch và xem kết quả.

*   **TC2.1 - Quản lý xe (Vehicle Management):**
    *   **Thêm xe mới - Hợp lệ:** Cung cấp đủ thông tin. Hệ thống tự động tính `next_inspection_date` (Ngày hết hạn sắp tới) = `last_inspection_date` + `Chu kỳ đăng kiểm của loại xe`. Tiếp đó đánh giá: nếu hạn < Ngày hiện tại -> gán `Status = EXPIRED`, ngược lại -> `Status = ACTIVE` -> *Kết quả: Lưu thành công vào danh sách xe của User.*
    *   **Thêm xe mới - Ngoại lệ:** 
        * Trùng biển số -> *Kết quả: Báo lỗi "Biển số xe đã tồn tại trong hệ thống".*
        * Mã Loại xe không tồn tại -> *Kết quả: Báo lỗi "Loại xe không hợp lệ".*
    *   **Xem danh sách xe:** -> *Kết quả: Hiển thị đúng các xe thuộc sở hữu kèm theo trạng thái ACTIVE / EXPIRED.*
    *   **Chỉnh sửa/Xóa xe:** -> *Kết quả: Cập nhật thông tin (cũng check trùng lặp) hoặc xóa xe thành công.*
*   **TC2.2 - Đặt lịch hẹn (Appointment Booking):**
    *   **Chọn trung tâm:** Xem danh sách trung tâm đăng kiểm. -> *Kết quả: Hiển thị danh sách trung tâm.*
    *   **Tạo lịch hẹn:** Chọn xe, chọn trung tâm, chọn ngày giờ trống (Schedule). -> *Kết quả: Lịch hẹn được tạo ở trạng thái Chờ xác nhận/Chờ thanh toán.*
    *   **Ràng buộc:** Đặt trùng giờ hoặc ngoài giờ làm việc -> *Kết quả: Báo lỗi không khả dụng.*
*   **TC2.3 - Thanh toán (Payment):**
    *   **Thanh toán phí hẹn:** Chuyển từ trạng thái Chờ thanh toán -> *Kết quả: Thanh toán thành công, lịch được Xác nhận.*
*   **TC2.4 - Xem lịch hẹn (My Appointments):**
    *   Xem danh sách các lịch hẹn (Sắp tới, Đã qua, Hủy) -> *Kết quả: Hiển thị chính xác trạng thái.*
    *   **Hủy lịch hẹn:** (Các lịch chưa bắt đầu) -> *Kết quả: Chuyển trạng thái sang Đã Hủy.*
*   **TC2.5 - Quản lý thông báo (Notifications):**
    *   User nhận được thông báo khi lịch hẹn được duyệt, sắp tới hạn, hoặc có kết quả đăng kiểm.
*   **TC2.6 - Xem kết quả (Inspection Results):**
    *   Xem chi tiết kết quả (Đậu/Rớt, Lỗi nếu có) của các lần đăng kiểm đã qua.

---

## 3. Test Flow - Dành cho Staff (Nhân viên đăng kiểm)
**Mục tiêu:** Cung cấp công cụ cho nhân viên xử lý lịch hẹn và thực hiện cấp kết quả.

*   **TC3.1 - Dashboard & Danh sách lịch hẹn (Appointment List):**
    *   Xem tổng quan số lượng xe đến hẹn trong ngày.
    *   Xem danh sách chi tiết các xe đã được lịch chuẩn bị đến trung tâm của Staff đó.
*   **TC3.2 - Quy trình kiểm định (Inspection Form):**
    *   **Bắt đầu xử lý:** Chọn một lịch hẹn xe đang chờ, đổi trạng thái sang `Đang kiểm tra`.
    *   **Nhập biểu mẫu kiểm tra:** Đánh giá các tiêu chí (Phanh, Khí thải, Đèn, Ngoại thất...).
    *   **Đính kèm hình ảnh minh chứng:** Tải ảnh tình trạng xe lên hệ thống.
*   **TC3.3 - Đưa ra kết quả (Submit Result):**
    *   **Xe Đạt (Pass):** Lưu kết quả, trạng thái chuyển sang Đạt, cập nhật ngày hết hạn đăng kiểm tiếp theo.
    *   **Xe Không Đạt (Fail):** Ghi rõ lý do/báo cáo lỗi, lưu kết quả Không đạt.
    *   Hệ thống gửi `Notification` tự động cho User về kết quả.

---

## 4. Test Flow - Dành cho Admin (Quản trị viên)
**Mục tiêu:** Kiểm tra khả năng giám sát và quản lý danh mục toàn hệ thống.

*   **TC4.1 - Overview Dashboard & Stats:**
    *   Xem thống kê: Tổng doanh thu, Số lượng kiểm tra Đạt/Không đạt, Số lượng người dùng, Lượt đặt lịch. -> *Kết quả: Biểu đồ và số liệu hiển thị chính xác.*
*   **TC4.2 - Quản lý Người Dùng & Nhân viên (User/Staff Management):**
    *   Xem danh sách toàn bộ người dùng.
    *   Thêm, sửa, xóa tài khoản Nhân viên (Staff).
    *   Kích hoạt hoặc khóa (Banned) tài khoản có hành vi bất thường.
*   **TC4.3 - Quản lý Trung tâm Đăng kiểm (Inspection Centers):**
    *   Thêm mới, chỉnh sửa thông tin Trung tâm (Tên, Địa chỉ, Hotline, Trạng thái hoạt động).
*   **TC4.4 - Quản lý Danh mục (Vehicle Types & Prices):**
    *   Lên kịch bản cài đặt giá phí khác nhau tùy theo `VehicleType` (Loại xe).
    *   Cập nhật bảng giá (Price) -> *Kết quả: Các lần đặt lịch mới sau khi đổi giá áp dụng mức giá mới, các lịch cũ không đổi.*

---

## 5. End-to-End Test Flow (Luồng hoàn chỉnh liên kết nhiều vai trò)
*Đây là bài test quan trọng trải dài qua toàn bộ vòng đời của hệ thống*

1.  **Admin:** Tạo 1 Trung tâm đăng kiểm mới và cài đặt bảng giá cho xe ô tô 4 chỗ. Tạo 1 tài khoản Staff cho Trung tâm đó.
2.  **User:** Đăng ký tải khoản -> Đăng nhập.
3.  **User:** Thêm vào danh sách 1 chiếc xe ô tô 4 chỗ.
4.  **User:** Đặt lịch hẹn vào 10:00 sáng mai tại Trung tâm vừa tạo -> Thanh toán thành công (Lịch hiện trạng thái: Confirmed).
5.  **Staff:** Đăng nhập vào hệ thống vào hôm sau -> Mở danh sách xếp hàng thấy có lịch hẹn của xe User trên.
6.  **Staff:** Nhấn "Bắt đầu kiểm định" -> Thực hiện điền form đánh giá trạng thái xe.
7.  **Staff:** Gửi kết quả `ĐẠT`, in phiếu.
8.  **User:** Nhận thông báo. Mở app/web lên kiểm tra mục Kết quả đăng kiểm thấy xe được chứng nhận Đạt + Ngày cần đăng kiểm tiếp.

---

## 6. Edge Cases & Khác (Trường hợp ngoại lệ)
*   **Concurrency (Xung đột thời gian):** Hai User cùng lúc chọn đặt cùng ngày/giờ/line kiểm tra ở một Trung tâm. Dữ liệu Schedule có chống bị "double-booking" hay không.
*   **Cơ sở dữ liệu (Database Init & Seed):** Kiểm tra khi chạy `init.sql` và `seed.sql` hệ thống có đầy đủ cữ liệu mẫu để phục vụ test như mong muốn ban đầu không.
*   **Bảo mật API:** Chặn các requests (PUT, DELETE) nếu thiếu token truyền trong Authorization Header (JWT validation / Auth Middleware). 
