package com.salon.salonapp.controller;

import com.salon.salonapp.dto.LoginRequest;
import com.salon.salonapp.dto.UpdateBookingRequest;
import com.salon.salonapp.dto.StylistLeaderboard;
import com.salon.salonapp.model.Booking;
import com.salon.salonapp.model.User;
import com.salon.salonapp.service.AdminService;
import com.salon.salonapp.service.BookingService;
import com.salon.salonapp.repository.UserRepository;
import com.salon.salonapp.service.AdminStatisticsService;
import com.salon.salonapp.dto.AdminStatisticsDTO;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private BookingService bookingService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AdminStatisticsService adminStatisticsService;


    @GetMapping("/statistics")
    public AdminStatisticsDTO getStatistics() {

        return adminStatisticsService
                .getStatistics();
    }

    // ✅ LOGIN (EXISTING)
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

    try {
        return ResponseEntity.ok(adminService.login(request));
    } catch (RuntimeException e) {
        return ResponseEntity
                .status(401)
                .body(e.getMessage());
    }
}



    // 🚀 ✅ UPDATE BOOKING (LOYALTY + REWARD LOGIC)
    @PutMapping("/booking/{id}")
    public Booking updateBooking(
            @PathVariable String id,
            @RequestBody UpdateBookingRequest request) {

        return bookingService.updateBookingByAdmin(
                id,
                request.getPaymentStatus(),
                request.getAddOns(),
                request.isRewardUsed()
        );
    }

    @GetMapping("/bookings/today")
    public List<Booking> getTodayBookings() {
        String today = LocalDate.now().toString();
        return bookingService.getTodayBookings(today);
    }

    // 🚀 ✅ SEARCH USERS
    @GetMapping("/users/search")
    public List<User> searchUsers(@RequestParam String name) {
        return userRepository.findAll()
                .stream()
                .filter(u -> u.getName().toLowerCase().contains(name.toLowerCase()))
                .toList();
    }

    @GetMapping("/leaderboard")
    public List<StylistLeaderboard>
    getLeaderboard() {

        return bookingService
                .getStylistLeaderboard();
    }
}