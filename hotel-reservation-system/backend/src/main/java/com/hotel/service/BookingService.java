package com.hotel.service;

import com.hotel.model.Booking;
import com.hotel.model.Room;
import com.hotel.repository.BookingRepository;
import com.hotel.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private RoomRepository roomRepository;

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public List<Booking> getUserBookings(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public Booking createBooking(Booking booking) {
        Optional<Room> optionalRoom = roomRepository.findById(booking.getRoom().getId());
        if (optionalRoom.isPresent()) {
            Room room = optionalRoom.get();

            // Calculate total price based on dates
            long daysBetween = ChronoUnit.DAYS.between(booking.getCheckInDate(), booking.getCheckOutDate());
            if (daysBetween <= 0) {
                throw new IllegalArgumentException("Check-out date must be after check-in date");
            }
            
            BigDecimal totalPrice = room.getPrice().multiply(BigDecimal.valueOf(daysBetween));
            booking.setTotalPrice(totalPrice);
            booking.setStatus("CONFIRMED");

            // Mark room as unavailable (simplification, real system would check overlapping dates)
            room.setIsAvailable(false);
            roomRepository.save(room);

            return bookingRepository.save(booking);
        }
        throw new IllegalArgumentException("Room not found");
    }

    public Optional<Booking> getBookingById(Long id) {
        return bookingRepository.findById(id);
    }
    
    public Booking updateBookingStatus(Long id, String status) {
        Optional<Booking> optionalBooking = bookingRepository.findById(id);
        if (optionalBooking.isPresent()) {
            Booking booking = optionalBooking.get();
            booking.setStatus(status);
            
            if ("CANCELLED".equals(status)) {
                // Free up the room
                Room room = booking.getRoom();
                room.setIsAvailable(true);
                roomRepository.save(room);
            }
            return bookingRepository.save(booking);
        }
        throw new IllegalArgumentException("Booking not found");
    }
}
