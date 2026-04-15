package com.hotel.controller;

import com.hotel.model.Booking;
import com.hotel.model.User;
import com.hotel.model.Room;
import com.hotel.service.BookingService;
import com.hotel.service.UserService;
import com.hotel.service.RoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private RoomService roomService;

    @GetMapping
    public ResponseEntity<List<Booking>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Booking>> getUserBookings(@PathVariable Long userId) {
        return ResponseEntity.ok(bookingService.getUserBookings(userId));
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody Map<String, Object> payload) {
        try {
            Long userId = Long.valueOf(payload.get("userId").toString());
            Long roomId = Long.valueOf(payload.get("roomId").toString());
            LocalDate checkInDate = LocalDate.parse(payload.get("checkInDate").toString());
            LocalDate checkOutDate = LocalDate.parse(payload.get("checkOutDate").toString());

            Optional<User> userStr = userService.getUserById(userId);
            Optional<Room> roomStr = roomService.getRoomById(roomId);

            if (userStr.isPresent() && roomStr.isPresent()) {
                Booking booking = new Booking();
                booking.setUser(userStr.get());
                booking.setRoom(roomStr.get());
                booking.setCheckInDate(checkInDate);
                booking.setCheckOutDate(checkOutDate);

                Booking createdBooking = bookingService.createBooking(booking);
                return ResponseEntity.ok(createdBooking);
            }
            return ResponseEntity.badRequest().body("User or Room not found");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error creating booking: " + e.getMessage());
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> statusObj) {
        try {
            String status = statusObj.get("status");
            Booking updatedBooking = bookingService.updateBookingStatus(id, status);
            return ResponseEntity.ok(updatedBooking);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error updating status: " + e.getMessage());
        }
    }
}
