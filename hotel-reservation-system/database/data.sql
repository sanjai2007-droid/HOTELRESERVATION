USE hotel_db;

-- Insert Admin User (Password is 'admin123')
INSERT INTO users (username, password, role, email) VALUES 
('admin', 'admin123', 'ADMIN', 'admin@hotel.com');

-- Insert Sample Users (Password is 'user123')
INSERT INTO users (username, password, role, email) VALUES 
('john_doe', 'user123', 'USER', 'john@example.com'),
('jane_smith', 'user123', 'USER', 'jane@example.com');

-- Insert Sample Rooms
INSERT INTO rooms (room_number, type, price, capacity, description, image_url, is_available) VALUES 
('101', 'Standard', 100.00, 2, 'Cozy standard room with a city view.', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&q=80', TRUE),
('102', 'Standard', 100.00, 2, 'Comfortable standard room.', 'https://images.unsplash.com/photo-1598928506311-c55dd58022a9?auto=format&fit=crop&q=80', TRUE),
('201', 'Deluxe', 180.00, 3, 'Spacious deluxe room with a king-size bed.', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80', TRUE),
('202', 'Deluxe', 180.00, 3, 'Premium deluxe room perfectly suited for families.', 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&q=80', TRUE),
('301', 'Suite', 350.00, 4, 'Luxury suite featuring a private balcony and jacuzzi.', 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80', TRUE);

-- Insert Sample Bookings
INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, total_price, status) VALUES 
(2, 1, '2026-05-01', '2026-05-05', 400.00, 'CONFIRMED'),
(3, 3, '2026-05-10', '2026-05-12', 360.00, 'PENDING');
