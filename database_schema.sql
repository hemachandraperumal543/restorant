-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS restoran_db;
USE restoran_db;

-- 1. Users table (for customers and admins)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Reservations table (for table bookings)
CREATE TABLE IF NOT EXISTS reservations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    date_time VARCHAR(100),
    number_of_people INT,
    special_request TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Contact messages table (for contact form submissions)
CREATE TABLE IF NOT EXISTS contact_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Feedback table (for ratings and reviews)
CREATE TABLE IF NOT EXISTS feedbacks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    dish VARCHAR(255),
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    photo_url TEXT,
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Newsletter subscribers table
CREATE TABLE IF NOT EXISTS newsletters (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional: Insert a default admin user
-- The password here is just plain text 'admin123' to match your frontend logic.
-- In a real production app, this should be hashed (e.g., using BCrypt).
INSERT IGNORE INTO users (first_name, last_name, email, password, role) 
VALUES ('System', 'Admin', 'admin@restoran.com', 'admin123', 'admin');
