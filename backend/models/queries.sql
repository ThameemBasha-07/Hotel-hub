-- Hotel Booking System Database Schema

-- Create Database
CREATE DATABASE IF NOT EXISTS hotel_booking;
USE hotel_booking;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    phone VARCHAR(20),
    role ENUM('customer', 'hotel_owner', 'admin') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email)
);

-- Hotels Table
CREATE TABLE IF NOT EXISTS hotels (
    id INT AUTO_INCREMENT PRIMARY KEY,
    owner_id INT,
    name VARCHAR(200) NOT NULL,
    location VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image VARCHAR(500),
    amenities TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_location (location),
    INDEX idx_price (price)
);

-- Room Types Table
CREATE TABLE IF NOT EXISTS room_types (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hotel_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    additional_price DECIMAL(10, 2) DEFAULT 0,
    availability INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
    INDEX idx_hotel_id (hotel_id)
);

-- Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    hotel_id INT NOT NULL,
    room_type_id INT NOT NULL,
    booking_reference VARCHAR(50) UNIQUE NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('card', 'upi', 'cash') DEFAULT 'card',
    payment_status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
    status ENUM('confirmed', 'cancelled', 'completed') DEFAULT 'confirmed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
    FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_booking_reference (booking_reference),
    INDEX idx_check_in (check_in),
    INDEX idx_check_out (check_out)
);

-- Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    hotel_id INT NOT NULL,
    booking_id INT,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_hotel_id (hotel_id),
    INDEX idx_rating (rating)
);

-- Insert Sample Admin User (password: basha)
INSERT INTO users (username, email, password, full_name, role) VALUES 
('admin', 'admin@hotelhub.com', '$2a$10$XQZ8JvKGvXcPqWx9Z0vZ1.E5rVGx5tGZhR8qRZ0vZ1.E5rVGx5tGZ', 'Admin User', 'admin');

-- Insert Sample Hotels
INSERT INTO hotels (owner_id, name, location, description, price, image, amenities) VALUES
(1, 'Azure Horizon', 'Maldives', 'Luxury overwater villas with private infinity pools and 24/7 service.', 35000, 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800', 'WiFi, Pool, Spa, Restaurant, Room Service'),
(1, 'Summit Peak', 'Zermatt, Switzerland', 'The ultimate alpine retreat with breathtaking Matterhorn vistas.', 28000, 'https://images.unsplash.com/photo-1502784444187-359ac186c5bb?w=800', 'WiFi, Spa, Restaurant, Skiing, Mountain View'),
(1, 'Neon Urban', 'Tokyo, Japan', 'High-tech minimalist luxury in the heart of Shinjuku.', 18000, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 'WiFi, Gym, Restaurant, City View'),
(1, 'Sahara Gold', 'Merzouga, Morocco', 'Glamping under a billion stars with traditional Moroccan hospitality.', 12000, 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800', 'WiFi, Desert Tours, Traditional Cuisine'),
(1, 'The Grand Venetian', 'Venice, Italy', 'Historic palace stay overlooking the world-famous Grand Canal.', 32000, 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=800', 'WiFi, Restaurant, Canal View, Historical'),
(1, 'Jungle Sanctuary', 'Bali, Indonesia', 'Immersive deep-jungle villas with private waterfall access.', 14000, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800', 'WiFi, Pool, Spa, Jungle View, Yoga'),
(1, 'Manhattan Sky-Loft', 'New York, USA', 'Sleek sky-apartments with 360-degree views of the NYC skyline.', 45000, 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', 'WiFi, Gym, City View, Rooftop Bar'),
(1, 'Santorini Pearl', 'Oia, Greece', 'Iconic white-domed luxury with caldera sunset panoramas.', 38000, 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800', 'WiFi, Pool, Restaurant, Sunset View');

-- Insert Sample Room Types
INSERT INTO room_types (hotel_id, name, description, additional_price, availability) VALUES
(1, 'Standard Room', 'Queen bed, high-speed WiFi, city view.', 0, 4),
(1, 'Deluxe Suite', 'King bed, balcony, luxury interiors.', 8500, 2),
(1, 'Premium Wing', 'Private butler, terrace, top-floor luxury.', 25000, 1),
(2, 'Standard Room', 'Queen bed, high-speed WiFi, city view.', 0, 4),
(2, 'Deluxe Suite', 'King bed, balcony, luxury interiors.', 8500, 2),
(2, 'Premium Wing', 'Private butler, terrace, top-floor luxury.', 25000, 1),
(3, 'Standard Room', 'Queen bed, high-speed WiFi, city view.', 0, 4),
(3, 'Deluxe Suite', 'King bed, balcony, luxury interiors.', 8500, 2),
(3, 'Premium Wing', 'Private butler, terrace, top-floor luxury.', 25000, 1),
(4, 'Standard Room', 'Queen bed, high-speed WiFi, city view.', 0, 4),
(4, 'Deluxe Suite', 'King bed, balcony, luxury interiors.', 8500, 2),
(4, 'Premium Wing', 'Private butler, terrace, top-floor luxury.', 25000, 1),
(5, 'Standard Room', 'Queen bed, high-speed WiFi, city view.', 0, 4),
(5, 'Deluxe Suite', 'King bed, balcony, luxury interiors.', 8500, 2),
(5, 'Premium Wing', 'Private butler, terrace, top-floor luxury.', 25000, 1),
(6, 'Standard Room', 'Queen bed, high-speed WiFi, city view.', 0, 4),
(6, 'Deluxe Suite', 'King bed, balcony, luxury interiors.', 8500, 2),
(6, 'Premium Wing', 'Private butler, terrace, top-floor luxury.', 25000, 1),
(7, 'Standard Room', 'Queen bed, high-speed WiFi, city view.', 0, 4),
(7, 'Deluxe Suite', 'King bed, balcony, luxury interiors.', 8500, 2),
(7, 'Premium Wing', 'Private butler, terrace, top-floor luxury.', 25000, 1),
(8, 'Standard Room', 'Queen bed, high-speed WiFi, city view.', 0, 4),
(8, 'Deluxe Suite', 'King bed, balcony, luxury interiors.', 8500, 2),
(8, 'Premium Wing', 'Private butler, terrace, top-floor luxury.', 25000, 1);

-- Insert Sample Reviews
INSERT INTO reviews (user_id, hotel_id, rating, comment) VALUES
(1, 1, 5, 'Heaven on earth. The butler service was impeccable and the coral reefs are right under your feet.'),
(1, 2, 5, 'Waking up to the Matterhorn is a memory I will cherish forever. The spa is world-class.'),
(1, 3, 5, 'Best location in Tokyo. The automated room controls are fascinating.'),
(1, 4, 5, 'The desert silence is magical. The tents are more luxurious than most 5-star hotels.'),
(1, 5, 4, 'Antique charm with modern comfort. Seeing gondolas from the window is priceless.'),
(1, 6, 5, 'Complete peace. The private pool overlooking the ravine was the highlight.'),
(1, 7, 4, 'Central to everything. Views from the 50th floor are dizzying but beautiful.'),
(1, 8, 5, 'The most romantic spot on earth. Everything is pristine white and blue.');