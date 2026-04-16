USE car_inspection;

-- Password: 123456 (bcrypt hash)
INSERT INTO users (name, email, phone, password, role) VALUES
('Nguyen Van Admin', 'admin@gmail.com', '0901000001', '$2a$10$/6Urw173VOKrqEQdn7Ge0O4mjpOurhrVwhtQ5t3Zv16yK7IDH6.Dq', 'ADMIN'),
('Tran Thi Staff', 'staff@gmail.com', '0901000002', '$2a$10$/6Urw173VOKrqEQdn7Ge0O4mjpOurhrVwhtQ5t3Zv16yK7IDH6.Dq', 'STAFF'),
('Le Van User', 'user@gmail.com', '0901000003', '$2a$10$/6Urw173VOKrqEQdn7Ge0O4mjpOurhrVwhtQ5t3Zv16yK7IDH6.Dq', 'USER'),
('Pham Minh User2', 'user2@gmail.com', '0901000004', '$2a$10$/6Urw173VOKrqEQdn7Ge0O4mjpOurhrVwhtQ5t3Zv16yK7IDH6.Dq', 'USER');

-- Vehicle types with inspection cycles
INSERT INTO vehicle_types (name, inspection_cycle_months) VALUES
('Xe con (dưới 9 chỗ)', 24),
('Xe tải nhẹ (dưới 3.5 tấn)', 18),
('Xe tải nặng (trên 3.5 tấn)', 12),
('Xe khách (trên 9 chỗ)', 6),
('Xe chuyên dụng', 12);

-- Prices per vehicle type
INSERT INTO prices (vehicle_type_id, price) VALUES
(1, 340000.00),
(2, 350000.00),
(3, 450000.00),
(4, 500000.00),
(5, 400000.00);

-- Inspection centers
INSERT INTO inspection_centers (name, address, working_hours) VALUES
('Trung tâm Đăng kiểm 50-01S', '1 Nguyễn Hữu Thọ, Quận 7, TP.HCM', '07:30 - 16:30'),
('Trung tâm Đăng kiểm 50-03S', '100 Quang Trung, Gò Vấp, TP.HCM', '07:30 - 16:30'),
('Trung tâm Đăng kiểm 29-01S', '18 Phạm Hùng, Cầu Giấy, Hà Nội', '07:30 - 16:30'),
('Trung tâm Đăng kiểm 43-02S', '200 Nguyễn Văn Linh, Đà Nẵng', '08:00 - 17:00');

-- Sample vehicles
INSERT INTO vehicles (user_id, plate_number, vehicle_type_id, manufacture_year, last_inspection_date, next_inspection_date, status) VALUES
(3, '51A-12345', 1, 2020, '2025-06-15', '2026-06-15', 'ACTIVE'),
(3, '51B-67890', 2, 2018, '2025-01-10', '2026-04-20', 'ACTIVE'),
(4, '30A-11111', 1, 2015, '2025-03-20', '2026-03-20', 'EXPIRED'),
(4, '30B-22222', 3, 2019, '2025-08-10', '2026-08-10', 'ACTIVE');

-- Time slots for centers (next 7 days)
INSERT INTO time_slots (center_id, slot_time, max_capacity, booked_count) VALUES
(1, '2026-04-15 08:00:00', 10, 2),
(1, '2026-04-15 09:00:00', 10, 5),
(1, '2026-04-15 10:00:00', 10, 0),
(1, '2026-04-15 13:00:00', 10, 3),
(1, '2026-04-15 14:00:00', 10, 0),
(1, '2026-04-16 08:00:00', 10, 0),
(1, '2026-04-16 09:00:00', 10, 1),
(2, '2026-04-15 08:00:00', 8, 0),
(2, '2026-04-15 09:00:00', 8, 4),
(2, '2026-04-16 08:00:00', 8, 0),
(3, '2026-04-15 08:00:00', 12, 3),
(3, '2026-04-15 09:00:00', 12, 6),
(3, '2026-04-16 08:00:00', 12, 0);

-- Sample schedules
INSERT INTO schedules (vehicle_id, center_id, slot_id, appointment_time, status) VALUES
(1, 1, 1, '2026-04-15 08:00:00', 'BOOKED'),
(2, 1, 2, '2026-04-15 09:00:00', 'BOOKED');

-- Sample notifications
INSERT INTO notifications (user_id, vehicle_id, message, type, status) VALUES
(3, 2, 'Xe 51B-67890 sắp hết hạn đăng kiểm vào ngày 20/04/2026. Vui lòng đặt lịch kiểm định.', 'REMINDER', 'SENT'),
(4, 3, 'Xe 30A-11111 đã hết hạn đăng kiểm. Vui lòng đăng kiểm ngay.', 'REMINDER', 'SENT');
