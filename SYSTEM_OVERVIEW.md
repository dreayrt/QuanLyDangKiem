# Hệ Thống Quản Lý Đăng Kiểm - Tổng Quan Kỹ Thuật

## Mục Lục

1. [Kiến Trúc Hệ Thống](#kiến-trúc-hệ-thống)
2. [Database Schema](#database-schema)
3. [Models (Models)](#models)
4. [Controllers & Methods](#controllers--methods)
5. [API Endpoints](#api-endpoints)
6. [Middleware](#middleware)
7. [Quan Hệ Giữa Các Bảng](#quan-hệ-giữa-các-bảng)

---

## Kiến Trúc Hệ Thống

```
QuanLyDangKiem/
├── backend/
│   ├── config/
│   │   └── db.js              # Kết nối Sequelize với MySQL
│   ├── controllers/           # Logic xử lý nghiệp vụ
│   │   ├── admin.controller.js
│   │   ├── auth.controller.js
│   │   ├── center.controller.js
│   │   ├── inspection.controller.js
│   │   ├── notification.controller.js
│   │   ├── payment.controller.js
│   │   ├── schedule.controller.js
│   │   ├── stats.controller.js
│   │   └── vehicle.controller.js
│   ├── middleware/
│   │   ├── auth.js            # Xác thực JWT token
│   │   └── roleCheck.js       # Kiểm tra quyền role
│   ├── models/               # Định nghĩa Sequelize models
│   │   ├── index.js          # Associations & exports
│   │   ├── User.js
│   │   ├── Vehicle.js
│   │   ├── VehicleType.js
│   │   ├── InspectionCenter.js
│   │   ├── Schedule.js
│   │   ├── TimeSlot.js
│   │   ├── InspectionResult.js
│   │   ├── Payment.js
│   │   ├── PaymentHistory.js
│   │   ├── Price.js
│   │   └── Notification.js
│   ├── routes/               # Định nghĩa API routes
│   │   ├── admin.routes.js
│   │   ├── auth.routes.js
│   │   ├── center.routes.js
│   │   ├── inspection.routes.js
│   │   ├── notification.routes.js
│   │   ├── payment.routes.js
│   │   ├── schedule.routes.js
│   │   ├── stats.routes.js
│   │   └── vehicle.routes.js
│   ├── utils/
│   │   └── scheduler.js      # Cron job xử lý schedule tự động
│   └── server.js              # Entry point Express app
└── frontend/                  # React + Vite frontend
```

---

## Database Schema

### 1. Users (Người Dùng)

| Thuộc Tính   | Kiểu Dữ Liệu                   | Mô Tả                       |
| ------------ | ------------------------------ | --------------------------- |
| `id`         | INTEGER                        | Primary Key, Auto Increment |
| `name`       | VARCHAR(100)                   | Họ tên người dùng           |
| `email`      | VARCHAR(100)                   | Email (Unique)              |
| `phone`      | VARCHAR(20)                    | Số điện thoại               |
| `password`   | VARCHAR(255)                   | Mật khẩu (bcrypt hash)      |
| `role`       | ENUM('USER', 'STAFF', 'ADMIN') | Vai trò người dùng          |
| `deleted_at` | DATE                           | Soft delete timestamp       |
| `created_at` | TIMESTAMP                      | Thời gian tạo               |

**Roles:**

- `USER` - Người dùng thông thường (đặt lịch, quản lý xe)
- `STAFF` - Nhân viên đăng kiểm (kiểm tra xe, xác nhận thanh toán)
- `ADMIN` - Quản trị viên (quản lý toàn bộ hệ thống)

---

### 2. Vehicle (Phương Tiện)

| Thuộc Tính             | Kiểu Dữ Liệu              | Mô Tả                       |
| ---------------------- | ------------------------- | --------------------------- |
| `id`                   | INTEGER                   | Primary Key, Auto Increment |
| `user_id`              | INTEGER                   | Foreign Key → Users         |
| `plate_number`         | VARCHAR(20)               | Biển số xe (Unique)         |
| `vehicle_type_id`      | INTEGER                   | Foreign Key → VehicleTypes  |
| `manufacture_year`     | INTEGER                   | Năm sản xuất                |
| `last_inspection_date` | DATE                      | Ngày kiểm định gần nhất     |
| `next_inspection_date` | DATE                      | Ngày kiểm định tiếp theo    |
| `status`               | ENUM('ACTIVE', 'EXPIRED') | Trạng thái đăng kiểm        |

---

### 3. VehicleType (Loại Phương Tiện)

| Thuộc Tính                | Kiểu Dữ Liệu | Mô Tả                            |
| ------------------------- | ------------ | -------------------------------- |
| `id`                      | INTEGER      | Primary Key, Auto Increment      |
| `name`                    | VARCHAR(100) | Tên loại xe (VD: Ô tô con 4 chỗ) |
| `inspection_cycle_months` | INTEGER      | Chu kỳ kiểm định (tháng)         |

---

### 4. Price (Bảng Giá)

| Thuộc Tính        | Kiểu Dữ Liệu  | Mô Tả                       |
| ----------------- | ------------- | --------------------------- |
| `id`              | INTEGER       | Primary Key, Auto Increment |
| `vehicle_type_id` | INTEGER       | Foreign Key → VehicleTypes  |
| `price`           | DECIMAL(10,2) | Giá kiểm định (VND)         |

---

### 5. InspectionCenter (Trung Tâm Đăng Kiểm)

| Thuộc Tính      | Kiểu Dữ Liệu | Mô Tả                              |
| --------------- | ------------ | ---------------------------------- |
| `id`            | INTEGER      | Primary Key, Auto Increment        |
| `name`          | VARCHAR(255) | Tên trung tâm                      |
| `address`       | TEXT         | Địa chỉ                            |
| `working_hours` | VARCHAR(100) | Giờ làm việc (VD: "08:00 - 17:00") |
| `created_at`    | TIMESTAMP    | Thời gian tạo                      |

---

### 6. TimeSlot (Khung Giờ)

| Thuộc Tính     | Kiểu Dữ Liệu | Mô Tả                              |
| -------------- | ------------ | ---------------------------------- |
| `id`           | INTEGER      | Primary Key, Auto Increment        |
| `center_id`    | INTEGER      | Foreign Key → InspectionCenters    |
| `slot_time`    | DATETIME     | Thời gian bắt đầu slot             |
| `max_capacity` | INTEGER      | Số lượng đặt tối đa (mặc định: 10) |
| `booked_count` | INTEGER      | Số lượng đã đặt                    |

---

### 7. Schedule (Lịch Hẹn)

| Thuộc Tính         | Kiểu Dữ Liệu                                                | Mô Tả                           |
| ------------------ | ----------------------------------------------------------- | ------------------------------- |
| `id`               | INTEGER                                                     | Primary Key, Auto Increment     |
| `vehicle_id`       | INTEGER                                                     | Foreign Key → Vehicles          |
| `center_id`        | INTEGER                                                     | Foreign Key → InspectionCenters |
| `slot_id`          | INTEGER                                                     | Foreign Key → TimeSlots         |
| `appointment_time` | DATETIME                                                    | Thời gian hẹn (lấy từ slot)     |
| `status`           | ENUM('BOOKED', 'CANCELLED', 'COMPLETED', 'LATE', 'NO_SHOW') | Trạng thái lịch hẹn             |
| `created_at`       | TIMESTAMP                                                   | Thời gian tạo                   |

**Statuses:**

- `BOOKED` - Đã đặt lịch
- `CANCELLED` - Đã hủy
- `COMPLETED` - Hoàn thành kiểm định
- `LATE` - Đến muộn
- `NO_SHOW` - Không đến

---

### 8. InspectionResult (Kết Quả Kiểm Định)

| Thuộc Tính             | Kiểu Dữ Liệu         | Mô Tả                                 |
| ---------------------- | -------------------- | ------------------------------------- |
| `id`                   | INTEGER              | Primary Key, Auto Increment           |
| `schedule_id`          | INTEGER              | Foreign Key → Schedules (Unique)      |
| `staff_id`             | INTEGER              | Foreign Key → Users (Staff thực hiện) |
| `result`               | ENUM('PASS', 'FAIL') | Kết quả kiểm định                     |
| `next_inspection_date` | DATE                 | Ngày kiểm định tiếp theo              |
| `notes`                | TEXT                 | Ghi chú kiểm định                     |
| `created_at`           | TIMESTAMP            | Thời gian tạo                         |

---

### 9. Payment (Thanh Toán)

| Thuộc Tính         | Kiểu Dữ Liệu                                   | Mô Tả                            |
| ------------------ | ---------------------------------------------- | -------------------------------- |
| `id`               | INTEGER                                        | Primary Key, Auto Increment      |
| `schedule_id`      | INTEGER                                        | Foreign Key → Schedules (Unique) |
| `amount`           | DECIMAL(10,2)                                  | Số tiền thanh toán               |
| `method`           | ENUM('CASH', 'BANK_TRANSFER', 'VNPAY', 'MOMO') | Phương thức thanh toán           |
| `status`           | ENUM('PENDING', 'SUCCESS', 'FAILED')           | Trạng thái thanh toán            |
| `transaction_code` | VARCHAR(100)                                   | Mã giao dịch                     |
| `currency`         | VARCHAR(10)                                    | Đơn vị tiền tệ (mặc định: VND)   |
| `paid_at`          | DATETIME                                       | Thời gian thanh toán thành công  |
| `created_at`       | TIMESTAMP                                      | Thời gian tạo                    |

---

### 10. PaymentHistory (Lịch Sử Thanh Toán)

| Thuộc Tính   | Kiểu Dữ Liệu                         | Mô Tả                       |
| ------------ | ------------------------------------ | --------------------------- |
| `id`         | INTEGER                              | Primary Key, Auto Increment |
| `payment_id` | INTEGER                              | Foreign Key → Payments      |
| `status`     | ENUM('PENDING', 'SUCCESS', 'FAILED') | Trạng thái                  |
| `note`       | TEXT                                 | Ghi chú thay đổi            |
| `created_at` | TIMESTAMP                            | Thời gian tạo               |

---

### 11. Notification (Thông Báo)

| Thuộc Tính   | Kiểu Dữ Liệu                         | Mô Tả                             |
| ------------ | ------------------------------------ | --------------------------------- |
| `id`         | INTEGER                              | Primary Key, Auto Increment       |
| `user_id`    | INTEGER                              | Foreign Key → Users               |
| `vehicle_id` | INTEGER                              | Foreign Key → Vehicles (nullable) |
| `message`    | TEXT                                 | Nội dung thông báo                |
| `type`       | ENUM('REMINDER', 'RESULT', 'SYSTEM') | Loại thông báo                    |
| `status`     | ENUM('SENT', 'FAILED')               | Trạng thái gửi                    |
| `created_at` | TIMESTAMP                            | Thời gian tạo                     |

---

## Models

### Model.user.js

```javascript
sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: true },
    email: { type: DataTypes.STRING(100), unique: true, allowNull: true },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    password: { type: DataTypes.STRING(255), allowNull: true },
    role: {
      type: DataTypes.ENUM("USER", "STAFF", "ADMIN"),
      defaultValue: "USER",
    },
    deleted_at: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: "users",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  },
);
```

**Methods:**

- `User.hasMany(Vehicle, { foreignKey: 'user_id', as: 'vehicles' })`
- `User.hasMany(InspectionResult, { foreignKey: 'staff_id', as: 'inspections' })`
- `User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' })`

---

### Model.Vehicle.js

```javascript
sequelize.define(
  "Vehicle",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: true },
    plate_number: { type: DataTypes.STRING(20), unique: true, allowNull: true },
    vehicle_type_id: { type: DataTypes.INTEGER, allowNull: true },
    manufacture_year: { type: DataTypes.INTEGER, allowNull: true },
    last_inspection_date: { type: DataTypes.DATEONLY, allowNull: true },
    next_inspection_date: { type: DataTypes.DATEONLY, allowNull: true },
    status: {
      type: DataTypes.ENUM("ACTIVE", "EXPIRED"),
      defaultValue: "ACTIVE",
    },
  },
  { tableName: "vehicles", timestamps: false },
);
```

**Methods:**

- `Vehicle.belongsTo(User, { foreignKey: 'user_id', as: 'owner' })`
- `Vehicle.belongsTo(VehicleType, { foreignKey: 'vehicle_type_id', as: 'vehicleType' })`
- `Vehicle.hasMany(Schedule, { foreignKey: 'vehicle_id', as: 'schedules' })`
- `Vehicle.hasMany(Notification, { foreignKey: 'vehicle_id', as: 'notifications' })`

---

### Model.VehicleType.js

```javascript
sequelize.define(
  "VehicleType",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: true },
    inspection_cycle_months: { type: DataTypes.INTEGER, allowNull: false },
  },
  { tableName: "vehicle_types", timestamps: false },
);
```

**Methods:**

- `VehicleType.hasOne(Price, { foreignKey: 'vehicle_type_id', as: 'price' })`
- `VehicleType.hasMany(Vehicle, { foreignKey: 'vehicle_type_id', as: 'vehicles' })`

---

### Model.InspectionCenter.js

```javascript
sequelize.define(
  "InspectionCenter",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(255), allowNull: true },
    address: { type: DataTypes.TEXT, allowNull: true },
    working_hours: { type: DataTypes.STRING(100), allowNull: true },
  },
  {
    tableName: "inspection_centers",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  },
);
```

**Methods:**

- `InspectionCenter.hasMany(TimeSlot, { foreignKey: 'center_id', as: 'timeSlots' })`
- `InspectionCenter.hasMany(Schedule, { foreignKey: 'center_id', as: 'schedules' })`

---

### Model.TimeSlot.js

```javascript
sequelize.define(
  "TimeSlot",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    center_id: { type: DataTypes.INTEGER, allowNull: true },
    slot_time: { type: DataTypes.DATE, allowNull: true },
    max_capacity: { type: DataTypes.INTEGER, allowNull: true },
    booked_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { tableName: "time_slots", timestamps: false },
);
```

**Methods:**

- `TimeSlot.belongsTo(InspectionCenter, { foreignKey: 'center_id', as: 'center' })`
- `TimeSlot.hasMany(Schedule, { foreignKey: 'slot_id', as: 'schedules' })`

---

### Model.Schedule.js

```javascript
sequelize.define(
  "Schedule",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    vehicle_id: { type: DataTypes.INTEGER, allowNull: true },
    center_id: { type: DataTypes.INTEGER, allowNull: true },
    slot_id: { type: DataTypes.INTEGER, allowNull: true },
    appointment_time: { type: DataTypes.DATE, allowNull: true },
    status: {
      type: DataTypes.ENUM(
        "BOOKED",
        "CANCELLED",
        "COMPLETED",
        "LATE",
        "NO_SHOW",
      ),
      defaultValue: "BOOKED",
    },
  },
  {
    tableName: "schedules",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  },
);
```

**Methods:**

- `Schedule.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' })`
- `Schedule.belongsTo(InspectionCenter, { foreignKey: 'center_id', as: 'center' })`
- `Schedule.belongsTo(TimeSlot, { foreignKey: 'slot_id', as: 'timeSlot' })`
- `Schedule.hasOne(InspectionResult, { foreignKey: 'schedule_id', as: 'inspectionResult' })`
- `Schedule.hasOne(Payment, { foreignKey: 'schedule_id', as: 'payment' })`

---

### Model.InspectionResult.js

```javascript
sequelize.define(
  "InspectionResult",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    schedule_id: { type: DataTypes.INTEGER, unique: true, allowNull: true },
    staff_id: { type: DataTypes.INTEGER, allowNull: true },
    result: { type: DataTypes.ENUM("PASS", "FAIL"), allowNull: true },
    next_inspection_date: { type: DataTypes.DATEONLY, allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    tableName: "inspection_results",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  },
);
```

**Methods:**

- `InspectionResult.belongsTo(Schedule, { foreignKey: 'schedule_id', as: 'schedule' })`
- `InspectionResult.belongsTo(User, { foreignKey: 'staff_id', as: 'staff' })`

---

### Model.Payment.js

```javascript
sequelize.define(
  "Payment",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    schedule_id: { type: DataTypes.INTEGER, unique: true, allowNull: true },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    method: {
      type: DataTypes.ENUM("CASH", "BANK_TRANSFER", "VNPAY", "MOMO"),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("PENDING", "SUCCESS", "FAILED"),
      defaultValue: "PENDING",
    },
    transaction_code: { type: DataTypes.STRING(100), allowNull: true },
    currency: { type: DataTypes.STRING(10), defaultValue: "VND" },
    paid_at: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: "payments",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  },
);
```

**Methods:**

- `Payment.belongsTo(Schedule, { foreignKey: 'schedule_id', as: 'schedule' })`
- `Payment.hasMany(PaymentHistory, { foreignKey: 'payment_id', as: 'history' })`

---

### Model.PaymentHistory.js

```javascript
sequelize.define(
  "PaymentHistory",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    payment_id: { type: DataTypes.INTEGER, allowNull: true },
    status: {
      type: DataTypes.ENUM("PENDING", "SUCCESS", "FAILED"),
      allowNull: true,
    },
    note: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    tableName: "payment_history",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  },
);
```

**Methods:**

- `PaymentHistory.belongsTo(Payment, { foreignKey: 'payment_id', as: 'payment' })`

---

### Model.Price.js

```javascript
sequelize.define(
  "Price",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    vehicle_type_id: { type: DataTypes.INTEGER, allowNull: true },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  },
  { tableName: "prices", timestamps: false },
);
```

**Methods:**

- `Price.belongsTo(VehicleType, { foreignKey: 'vehicle_type_id', as: 'vehicleType' })`

---

### Model.Notification.js

```javascript
sequelize.define(
  "Notification",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: true },
    vehicle_id: { type: DataTypes.INTEGER, allowNull: true },
    message: { type: DataTypes.TEXT, allowNull: true },
    type: {
      type: DataTypes.ENUM("REMINDER", "RESULT", "SYSTEM"),
      allowNull: true,
    },
    status: { type: DataTypes.ENUM("SENT", "FAILED"), defaultValue: "SENT" },
  },
  {
    tableName: "notifications",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  },
);
```

**Methods:**

- `Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' })`
- `Notification.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' })`

---

## Controllers & Methods

### auth.controller.js

| Method               | Mô Tả                       | Parameters                     | Return                     |
| -------------------- | --------------------------- | ------------------------------ | -------------------------- |
| `register(req, res)` | Đăng ký tài khoản mới       | `name, email, phone, password` | `{ message, token, user }` |
| `login(req, res)`    | Đăng nhập                   | `email, password`              | `{ message, token, user }` |
| `getMe(req, res)`    | Lấy thông tin user hiện tại | -                              | `{ user }`                 |

---

### admin.controller.js

**User Management:**

| Method                 | Mô Tả                  | Parameters                                          | Return              |
| ---------------------- | ---------------------- | --------------------------------------------------- | ------------------- |
| `getUsers(req, res)`   | Lấy danh sách users    | `role` (query filter)                               | `{ users }`         |
| `createUser(req, res)` | Tạo user mới           | `name, email, phone, password, role`                | `{ message, user }` |
| `updateUser(req, res)` | Cập nhật user          | `id` (params), `name, email, phone, role, password` | `{ message, user }` |
| `deleteUser(req, res)` | Xóa user (soft delete) | `id` (params)                                       | `{ message }`       |

**Vehicle Type Management:**

| Method                        | Mô Tả                 | Parameters                                   | Return                     |
| ----------------------------- | --------------------- | -------------------------------------------- | -------------------------- |
| `getVehicleTypes(req, res)`   | Lấy danh sách loại xe | -                                            | `{ vehicleTypes }`         |
| `createVehicleType(req, res)` | Tạo loại xe mới       | `name, inspection_cycle_months, price`       | `{ message, vehicleType }` |
| `updateVehicleType(req, res)` | Cập nhật loại xe      | `id`, `name, inspection_cycle_months, price` | `{ message, vehicleType }` |
| `deleteVehicleType(req, res)` | Xóa loại xe           | `id`                                         | `{ message }`              |

---

### vehicle.controller.js

| Method                      | Mô Tả                          | Parameters                                                              | Return                 |
| --------------------------- | ------------------------------ | ----------------------------------------------------------------------- | ---------------------- |
| `getMyVehicles(req, res)`   | Lấy danh sách xe của user      | -                                                                       | `{ vehicles }`         |
| `getVehicle(req, res)`      | Lấy thông tin 1 xe             | `id` (params)                                                           | `{ vehicle }`          |
| `createVehicle(req, res)`   | Thêm xe mới                    | `plate_number, vehicle_type_id, manufacture_year, last_inspection_date` | `{ message, vehicle }` |
| `updateVehicle(req, res)`   | Cập nhật xe                    | `id`, các trường cần update                                             | `{ message, vehicle }` |
| `deleteVehicle(req, res)`   | Xóa xe                         | `id`                                                                    | `{ message }`          |
| `getVehicleTypes(req, res)` | Lấy danh sách loại xe (public) | -                                                                       | `{ vehicleTypes }`     |

---

### center.controller.js

**Center Management:**

| Method                   | Mô Tả                            | Parameters                     | Return                |
| ------------------------ | -------------------------------- | ------------------------------ | --------------------- |
| `getCenters(req, res)`   | Lấy danh sách trung tâm (public) | -                              | `{ centers }`         |
| `getCenter(req, res)`    | Lấy thông tin 1 trung tâm        | `id` (params)                  | `{ center }`          |
| `createCenter(req, res)` | Tạo trung tâm mới (Admin)        | `name, address, working_hours` | `{ message, center }` |
| `updateCenter(req, res)` | Cập nhật trung tâm               | `id`, các trường               | `{ message, center }` |
| `deleteCenter(req, res)` | Xóa trung tâm                    | `id`                           | `{ message }`         |

**TimeSlot Management:**

| Method                       | Mô Tả                   | Parameters                           | Return                   |
| ---------------------------- | ----------------------- | ------------------------------------ | ------------------------ |
| `getTimeSlots(req, res)`     | Lấy slots của trung tâm | `centerId`, `date` (query)           | `{ timeSlots }`          |
| `createTimeSlot(req, res)`   | Tạo 1 slot              | `center_id, slot_time, max_capacity` | `{ message, timeSlot }`  |
| `updateTimeSlot(req, res)`   | Cập nhật slot           | `id`, `slot_time, max_capacity`      | `{ message, timeSlot }`  |
| `deleteTimeSlot(req, res)`   | Xóa slot                | `id`                                 | `{ message }`            |
| `generateDaySlots(req, res)` | Tạo slots cho 1 ngày    | `center_id, date, max_capacity`      | `{ message, timeSlots }` |

---

### schedule.controller.js

| Method                      | Mô Tả                         | Parameters                        | Return                  |
| --------------------------- | ----------------------------- | --------------------------------- | ----------------------- |
| `bookAppointment(req, res)` | Đặt lịch hẹn                  | `vehicle_id, center_id, slot_id`  | `{ message, schedule }` |
| `getMySchedules(req, res)`  | Lấy lịch hẹn của user         | -                                 | `{ schedules }`         |
| `cancelSchedule(req, res)`  | Hủy lịch hẹn                  | `id` (params)                     | `{ message }`           |
| `getAllSchedules(req, res)` | Lấy tất cả lịch (Staff/Admin) | `date, status, center_id` (query) | `{ schedules }`         |

---

### inspection.controller.js

| Method                        | Mô Tả                           | Parameters                   | Return                          |
| ----------------------------- | ------------------------------- | ---------------------------- | ------------------------------- |
| `submitResult(req, res)`      | Nhân viên gửi kết quả kiểm định | `schedule_id, result, notes` | `{ message, inspectionResult }` |
| `getVehicleHistory(req, res)` | Lấy lịch sử kiểm định xe        | `vehicleId` (params)         | `{ history }`                   |
| `getAllResults(req, res)`     | Lấy tất cả kết quả (Admin)      | -                            | `{ results }`                   |

---

### payment.controller.js

| Method                            | Mô Tả                           | Parameters                 | Return                 |
| --------------------------------- | ------------------------------- | -------------------------- | ---------------------- |
| `createPayment(req, res)`         | Tạo thanh toán cho lịch hẹn     | `schedule_id, method`      | `{ message, payment }` |
| `confirmPayment(req, res)`        | Xác nhận thanh toán (Staff)     | `id` (params), `note`      | `{ message, payment }` |
| `onlinePaymentCallback(req, res)` | Callback thanh toán online      | `transaction_code, status` | `{ message, payment }` |
| `getPaymentBySchedule(req, res)`  | Lấy payment theo schedule       | `scheduleId`               | `{ payment }`          |
| `getMyPayments(req, res)`         | Lấy lịch sử thanh toán của user | -                          | `{ payments }`         |

---

### notification.controller.js

| Method                         | Mô Tả                  | Parameters    | Return              |
| ------------------------------ | ---------------------- | ------------- | ------------------- |
| `getMyNotifications(req, res)` | Lấy thông báo của user | -             | `{ notifications }` |
| `getUnreadCount(req, res)`     | Đếm thông báo chưa đọc | -             | `{ unreadCount }`   |
| `deleteNotification(req, res)` | Xóa thông báo          | `id` (params) | `{ message }`       |

---

### stats.controller.js

| Method                        | Mô Tả                   | Parameters     | Return                  |
| ----------------------------- | ----------------------- | -------------- | ----------------------- |
| `getDashboardStats(req, res)` | Thống kê dashboard      | -              | `{ stats }`             |
| `getCenterStats(req, res)`    | Thống kê theo trung tâm | -              | `{ centerStats }`       |
| `getMonthlyStats(req, res)`   | Thống kê theo tháng     | `year` (query) | `{ year, monthlyData }` |

---

## API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint    | Auth | Role | Mô Tả                       |
| ------ | ----------- | ---- | ---- | --------------------------- |
| POST   | `/register` | No   | -    | Đăng ký tài khoản           |
| POST   | `/login`    | No   | -    | Đăng nhập                   |
| GET    | `/me`       | Yes  | All  | Lấy thông tin user hiện tại |

---

### Vehicle Routes (`/api/vehicles`)

| Method | Endpoint | Auth | Role  | Mô Tả                     |
| ------ | -------- | ---- | ----- | ------------------------- |
| GET    | `/types` | No   | -     | Lấy danh sách loại xe     |
| GET    | `/`      | Yes  | All   | Lấy danh sách xe của user |
| GET    | `/:id`   | Yes  | Owner | Lấy thông tin 1 xe        |
| POST   | `/`      | Yes  | USER  | Thêm xe mới               |
| PUT    | `/:id`   | Yes  | Owner | Cập nhật xe               |
| DELETE | `/:id`   | Yes  | Owner | Xóa xe                    |

---

### Center Routes (`/api/centers`)

| Method | Endpoint           | Auth | Role  | Mô Tả                      |
| ------ | ------------------ | ---- | ----- | -------------------------- |
| GET    | `/`                | No   | -     | Lấy danh sách trung tâm    |
| GET    | `/:id`             | No   | -     | Lấy thông tin 1 trung tâm  |
| GET    | `/:centerId/slots` | Yes  | All   | Lấy slots của trung tâm    |
| POST   | `/`                | Yes  | ADMIN | Tạo trung tâm mới          |
| PUT    | `/:id`             | Yes  | ADMIN | Cập nhật trung tâm         |
| DELETE | `/:id`             | Yes  | ADMIN | Xóa trung tâm              |
| POST   | `/slots`           | Yes  | ADMIN | Tạo slot thủ công          |
| POST   | `/slots/generate`  | Yes  | ADMIN | Tạo slots tự động cho ngày |
| PUT    | `/slots/:id`       | Yes  | ADMIN | Cập nhật slot              |
| DELETE | `/slots/:id`       | Yes  | ADMIN | Xóa slot                   |

---

### Schedule Routes (`/api/schedules`)

| Method | Endpoint      | Auth | Role         | Mô Tả                |
| ------ | ------------- | ---- | ------------ | -------------------- |
| POST   | `/`           | Yes  | USER         | Đặt lịch hẹn         |
| GET    | `/my`         | Yes  | USER         | Lấy lịch hẹn của tôi |
| PUT    | `/:id/cancel` | Yes  | USER         | Hủy lịch hẹn         |
| GET    | `/all`        | Yes  | STAFF, ADMIN | Lấy tất cả lịch hẹn  |

---

### Inspection Routes (`/api/inspections`)

| Method | Endpoint              | Auth | Role         | Mô Tả                    |
| ------ | --------------------- | ---- | ------------ | ------------------------ |
| POST   | `/result`             | Yes  | STAFF, ADMIN | Gửi kết quả kiểm định    |
| GET    | `/history/:vehicleId` | Yes  | All          | Lấy lịch sử kiểm định xe |
| GET    | `/all`                | Yes  | ADMIN        | Lấy tất cả kết quả       |

---

### Payment Routes (`/api/payments`)

| Method | Endpoint                | Auth | Role         | Mô Tả                      |
| ------ | ----------------------- | ---- | ------------ | -------------------------- |
| POST   | `/`                     | Yes  | USER         | Tạo thanh toán             |
| GET    | `/my`                   | Yes  | USER         | Lấy thanh toán của tôi     |
| GET    | `/schedule/:scheduleId` | Yes  | All          | Lấy payment theo schedule  |
| PUT    | `/:id/confirm`          | Yes  | STAFF, ADMIN | Xác nhận thanh toán        |
| POST   | `/callback`             | No   | -            | Callback thanh toán online |

---

### Notification Routes (`/api/notifications`)

| Method | Endpoint        | Auth | Role  | Mô Tả                  |
| ------ | --------------- | ---- | ----- | ---------------------- |
| GET    | `/`             | Yes  | All   | Lấy thông báo của tôi  |
| GET    | `/unread-count` | Yes  | All   | Đếm thông báo chưa đọc |
| DELETE | `/:id`          | Yes  | Owner | Xóa thông báo          |

---

### Stats Routes (`/api/stats`)

| Method | Endpoint     | Auth | Role  | Mô Tả                   |
| ------ | ------------ | ---- | ----- | ----------------------- |
| GET    | `/dashboard` | Yes  | ADMIN | Thống kê dashboard      |
| GET    | `/centers`   | Yes  | ADMIN | Thống kê theo trung tâm |
| GET    | `/monthly`   | Yes  | ADMIN | Thống kê theo tháng     |

---

### Admin Routes (`/api/admin`)

**User Management:**

| Method | Endpoint     | Auth | Role  | Mô Tả               |
| ------ | ------------ | ---- | ----- | ------------------- |
| GET    | `/users`     | Yes  | ADMIN | Lấy danh sách users |
| POST   | `/users`     | Yes  | ADMIN | Tạo user mới        |
| PUT    | `/users/:id` | Yes  | ADMIN | Cập nhật user       |
| DELETE | `/users/:id` | Yes  | ADMIN | Xóa user            |

**Vehicle Type Management:**

| Method | Endpoint             | Auth | Role  | Mô Tả                 |
| ------ | -------------------- | ---- | ----- | --------------------- |
| GET    | `/vehicle-types`     | Yes  | ADMIN | Lấy danh sách loại xe |
| POST   | `/vehicle-types`     | Yes  | ADMIN | Tạo loại xe mới       |
| PUT    | `/vehicle-types/:id` | Yes  | ADMIN | Cập nhật loại xe      |
| DELETE | `/vehicle-types/:id` | Yes  | ADMIN | Xóa loại xe           |

---

## Middleware

### auth.js

Xác thực JWT token từ header `Authorization: Bearer <token>`

```javascript
const auth = async (req, res, next) => {
  // 1. Lấy token từ header
  const token = req.header("Authorization")?.replace("Bearer ", "");

  // 2. Verify token bằng JWT_SECRET
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // 3. Tìm user trong database
  const user = await User.findByPk(decoded.id, {
    attributes: { exclude: ["password"] },
  });

  // 4. Kiểm tra user tồn tại và không bị xóa
  if (!user || user.deleted_at) {
    return res.status(401).json({ message: "Token không hợp lệ" });
  }

  // 5. Gán user vào request
  req.user = user;
  next();
};
```

---

### roleCheck.js

Kiểm tra quyền truy cập theo role

```javascript
const roleCheck = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Chưa xác thực" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Không có quyền truy cập" });
    }
    next();
  };
};
```

**Usage:**

- `roleCheck('ADMIN')` - Chỉ Admin
- `roleCheck('STAFF', 'ADMIN')` - Staff hoặc Admin
- `roleCheck('USER', 'STAFF', 'ADMIN')` - Tất cả roles

---

## Quan Hệ Giữa Các Bảng

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    User     │──1:N──│   Vehicle   │──N:1──│ VehicleType │
│  (owner)    │       │             │       │             │
└─────────────┘       └─────────────┘       └──────┬──────┘
       │                                           │
       │                                           │
       │ N:1                                N:1    │
       ▼                                      ▼     │
┌─────────────┐                           ┌────────┐ │
│ Notification│                           │ Price  │ │
└─────────────┘                           └────────┘ │
                                                   │
┌─────────────┐       ┌─────────────┐              │
│VehicleType  │──1:N──│   Vehicle   │              │
└─────────────┘       └──────┬──────┘              │
                            │                     │
                     ┌──────┴──────┐              │
                     │             │              │
                     ▼             ▼              │
              ┌───────────┐  ┌───────────┐       │
              │  Schedule │  │ Vehicle   │◄──────┘
              └─────┬─────┘  │ (trong    │
                    │        │ Schedule) │
          ┌─────────┼─────────┼─────────┐ │
          │         │         │         │ │
          ▼         ▼         ▼         │
    ┌───────────┐ ┌───────────┐ ┌───────────┐
    │Inspection │ │  Payment  │ │  TimeSlot │
    │  Result   │ │           │ │           │
    └─────┬─────┘ └─────┬─────┘ └─────┬─────┘
          │            │             │
          │ N:1        │ 1:N         │ N:1
          ▼            ▼             ▼
    ┌───────────┐ ┌───────────┐ ┌───────────────┐
    │   User    │ │Payment    │ │Inspection     │
    │  (staff)  │ │History    │ │Center         │
    └───────────┘ └───────────┘ └───────────────┘
```

---

## Luồng Nghiệp Vụ Chính

### 1. Luồng Đặt Lịch Kiểm Định

```
1. User đăng nhập → Nhận JWT token
2. User thêm xe (plate_number, vehicle_type_id, ...)
3. User xem trung tâm đăng kiểm → Chọn trung tâm
4. User xem slots trống của trung tâm theo ngày
5. User đặt lịch → Tạo Schedule, tăng booked_count
6. User tạo thanh toán → Tạo Payment (PENDING)
7. User/Sstaff xác nhận thanh toán → Payment (SUCCESS)
8. User đến trung tâm đúng giờ
```

### 2. Luồng Kiểm Định

```
1. Staff đăng nhập
2. Staff xem danh sách lịch hẹn trong ngày
3. Staff chọn lịch → Nhập kết quả kiểm định (PASS/FAIL)
4. Hệ thống tự động:
   - Cập nhật schedule.status = 'COMPLETED'
   - Cập nhật vehicle.last_inspection_date
   - Tính next_inspection_date mới
   - Tạo notification cho chủ xe
```

### 3. Luồng Thanh Toán

```
1. User đặt lịch thành công
2. User tạo payment → Method: CASH/VNPAY/MOMO/BANK_TRANSFER
3. Thanh toán CASH:
   - Staff xác nhận trực tiếp → SUCCESS
4. Thanh toán Online:
   - User chuyển khoản qua VNPAY/MOMO
   - Hệ thống nhận callback → Cập nhật status
```

---

## Công Nghệ Sử Dụng

| Layer            | Công Nghệ             |
| ---------------- | --------------------- |
| Backend          | Node.js + Express.js  |
| Database         | MySQL + Sequelize ORM |
| Authentication   | JWT (jsonwebtoken)    |
| Password Hashing | bcryptjs              |
| Frontend         | React + Vite          |
| State Management | React Context         |
| HTTP Client      | Axios                 |
| UI Components    | Custom Components     |

---

## Biến Môi Trường (.env)

| Variable         | Mô Tả                            |
| ---------------- | -------------------------------- |
| `PORT`           | Port chạy server (default: 5000) |
| `JWT_SECRET`     | Secret key cho JWT               |
| `JWT_EXPIRES_IN` | Thời gian hết hạn token          |
| `DB_HOST`        | Host MySQL                       |
| `DB_USER`        | Username MySQL                   |
| `DB_PASSWORD`    | Password MySQL                   |
| `DB_NAME`        | Database name                    |
| `DB_DIALECT`     | Dialect (mysql)                  |

---

## Tài Liệu Này Được Tạo Tự Động

- Ngày tạo: 2026-04-17
- Nguồn: Phân tích codebase tự động
- Models: 11
- Controllers: 9
- API Endpoints: ~50+
