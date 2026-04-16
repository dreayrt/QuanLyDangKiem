CREATE DATABASE IF NOT EXISTS car_inspection;
USE car_inspection;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    password VARCHAR(255),
    role ENUM('USER', 'STAFF', 'ADMIN') DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME
);

CREATE TABLE vehicle_types (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    inspection_cycle_months INT NOT NULL
);

CREATE TABLE prices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_type_id INT,
    price DECIMAL(10,2),
    FOREIGN KEY (vehicle_type_id) REFERENCES vehicle_types(id) ON DELETE CASCADE
);

CREATE TABLE vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    plate_number VARCHAR(20) UNIQUE,
    vehicle_type_id INT,
    manufacture_year INT,
    last_inspection_date DATE,
    next_inspection_date DATE,
    status ENUM('ACTIVE', 'EXPIRED') DEFAULT 'ACTIVE',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (vehicle_type_id) REFERENCES vehicle_types(id)
);

CREATE TABLE inspection_centers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    address TEXT,
    working_hours VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE time_slots (
    id INT AUTO_INCREMENT PRIMARY KEY,
    center_id INT,
    slot_time DATETIME,
    max_capacity INT,
    booked_count INT DEFAULT 0,
    FOREIGN KEY (center_id) REFERENCES inspection_centers(id) ON DELETE CASCADE,
    UNIQUE (center_id, slot_time)
);

CREATE TABLE schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT,
    center_id INT,
    slot_id INT,
    appointment_time DATETIME,
    status ENUM('BOOKED', 'CANCELLED', 'COMPLETED') DEFAULT 'BOOKED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    FOREIGN KEY (center_id) REFERENCES inspection_centers(id),
    FOREIGN KEY (slot_id) REFERENCES time_slots(id),
    UNIQUE (vehicle_id, appointment_time)
);

CREATE TABLE inspection_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    schedule_id INT UNIQUE,
    staff_id INT,
    result ENUM('PASS', 'FAIL'),
    next_inspection_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES users(id)
);

CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    vehicle_id INT,
    message TEXT,
    type ENUM('REMINDER', 'RESULT', 'SYSTEM'),
    status ENUM('SENT', 'FAILED') DEFAULT 'SENT',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    schedule_id INT UNIQUE,
    amount DECIMAL(10,2),
    method ENUM('CASH', 'BANK_TRANSFER', 'VNPAY', 'MOMO'),
    status ENUM('PENDING', 'SUCCESS', 'FAILED') DEFAULT 'PENDING',
    transaction_code VARCHAR(100),
    currency VARCHAR(10) DEFAULT 'VND',
    paid_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE
);

CREATE TABLE payment_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    payment_id INT,
    status ENUM('PENDING', 'SUCCESS', 'FAILED'),
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE CASCADE
);
