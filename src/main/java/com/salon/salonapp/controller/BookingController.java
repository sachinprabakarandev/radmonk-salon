package com.salon.salonapp.controller;

import com.salon.salonapp.dto.BookingRequest;
import com.salon.salonapp.dto.BookingResponse;
import com.salon.salonapp.model.Booking;
import com.salon.salonapp.service.BookingService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;   // ✅ Added
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;                  // ✅ Added
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin
public class BookingController {

    @Autowired
    private BookingService bookingService;

    // ✅ USER - BOOK STYLIST
    @PostMapping
    public Booking createBooking(@RequestBody BookingRequest request) {
       
        return bookingService.createBooking(request);
    }

    // ✅ USER - VIEW ALL BOOKINGS
    @GetMapping("/user/{userId}")
    public List<Booking> getUserBookings(@PathVariable String userId) {
        return bookingService.getUserBookings(userId);
    }

    // ✅ USER - CURRENT BOOKINGS
    @GetMapping("/user/{userId}/current")
    public List<Booking> current(@PathVariable String userId) {
        return bookingService.getCurrentBookings(userId);
    }

    // ✅ USER - BOOKING HISTORY
    @GetMapping("/user/{userId}/history")
    public List<Booking> history(@PathVariable String userId) {
        return bookingService.getPastBookings(userId);
    }

    // ✅ ADMIN - VIEW ALL BOOKINGS
    @GetMapping
    public List<Booking> getAllBookings() {
        return bookingService.getAllBookings();
    }

    // ✅ ADMIN - VIEW BY STYLIST
    @GetMapping("/stylist/{stylistId}")
    public List<Booking> getByStylist(@PathVariable String stylistId) {
        return bookingService.getBookingsByStylist(stylistId);
    }

    // ✅ ADMIN - DETAILED VIEW (NEW 🔥)
    @GetMapping("/admin/detailed")
    public List<BookingResponse> getAllDetailed() {
        return bookingService.getAllBookingsDetailed();
    }

    // ✅ ADMIN - MARK COMPLETED
    @PutMapping("/{id}/complete")
    public Booking completeBooking(@PathVariable String id) {
        return bookingService.markCompleted(id);
    }

    // ✅ USER - CANCEL BOOKING
    @PutMapping("/{bookingId}/cancel")
    public Booking cancelBooking(
            @PathVariable String bookingId) {

        return bookingService.cancelBooking(bookingId);
    }

    // ✅ SLOT API (FOR FRONTEND UI 🔥)
    @GetMapping("/slots")
    public List<String> getSlots(
            @RequestParam String stylistId,
            @RequestParam String date) {

        return bookingService.getAvailableSlots(stylistId, date);
    }

    @GetMapping("/stylists/availability")
    public ResponseEntity<?> getAvailableStylists(
            @RequestParam String date){

        return ResponseEntity.ok(
                bookingService.getAvailableStylists(
                        LocalDate.parse(date)
                )
        );
    }
}
