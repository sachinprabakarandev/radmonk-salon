package com.salon.salonapp.service;


import com.salon.salonapp.dto.BookingRequest;
import com.salon.salonapp.dto.BookingResponse;
import com.salon.salonapp.dto.StylistAvailabilityDTO;
import com.salon.salonapp.dto.StylistLeaderboard;
import com.salon.salonapp.model.Booking;
import com.salon.salonapp.model.Reward;
import com.salon.salonapp.model.Stylist;
import com.salon.salonapp.model.User;
import com.salon.salonapp.repository.BookingRepository;
import com.salon.salonapp.repository.UserRepository;
import com.salon.salonapp.repository.StylistRepository;
import com.salon.salonapp.repository.RewardRepository;
import com.salon.salonapp.model.RewardCatalog;
import com.salon.salonapp.repository.RewardCatalogRepository;
import com.salon.salonapp.dto.BookingNotificationDTO;
import com.salon.salonapp.dto.BookingCancellationDTO;
import com.salon.salonapp.dto.AppointmentReminderDTO;
import com.salon.salonapp.dto.ServiceCompletionDTO;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class BookingService {

    @Autowired
    private RewardCatalogRepository rewardCatalogRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StylistRepository stylistRepository;

    @Autowired
    private RewardRepository rewardRepository;

    @Autowired
    private NotificationService notificationService;

    @Value("${n8n.booking.webhook}")
    private String bookingWebhook;

    @Value("${n8n.cancellation.webhook}")
    private String cancellationWebhook;

    @Value("${n8n.reminder.webhook}")
    private String reminderWebhook;

    @Value("${n8n.service.webhook}")
    private String serviceWebhook;



    // ✅ USER BOOKING (DTO VERSION)
    public Booking createBooking(BookingRequest request) {
        List<Booking> existing = bookingRepository
                .findByStylistIdAndDateAndStartTime(
                        request.getStylistId(),
                        request.getDate(),
                        request.getStartTime()
                );

        if (!existing.isEmpty()) {
            throw new RuntimeException("Stylist already booked for this slot");
        }

        // 🔎 Fetch user to get phone number
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Booking booking = new Booking();
        booking.setUserId(request.getUserId());
        booking.setStylistId(request.getStylistId());
        booking.setDate(request.getDate());
        booking.setStartTime(request.getStartTime());
        booking.setEndTime(request.getEndTime());
        booking.setServiceType(request.getServiceType());
        booking.setStatus("CONFIRMED");
        booking.setCreatedAt(LocalDateTime.now());

        // 🔥 NEW FIELDS
        booking.setPaymentStatus("PENDING");

        if (request.getRewardId() != null &&
                !request.getRewardId().isBlank()) {

              
                booking.setRewardUsed(true);
                booking.setRewardId(request.getRewardId());
                booking.setRewardName(request.getRewardName());

        } else {

                booking.setRewardUsed(false);
                booking.setRewardId(null);
                booking.setRewardName(null);
        }

        // 📞 Add phone number from User
        booking.setUserPhone(user.getPhone());

        Booking savedBooking =
                bookingRepository.save(booking);

        BookingNotificationDTO dto =
                new BookingNotificationDTO();

        dto.setUserName(
                user.getName());

        dto.setEmail(
                user.getEmail());

        dto.setDate(
                savedBooking.getDate());

        dto.setTime(
                savedBooking.getStartTime());

        Stylist stylist =
                stylistRepository.findById(
                                savedBooking.getStylistId())
                        .orElse(null);

        if (stylist != null) {
            dto.setStylistName(
                    stylist.getName());
        }
        notificationService.sendToWebhook(
                bookingWebhook,
                dto
        );

        AppointmentReminderDTO reminderDTO =
                new AppointmentReminderDTO();

        reminderDTO.setUserName(
                user.getName());

        reminderDTO.setEmail(
                user.getEmail());

        reminderDTO.setAppointmentDateTime(
                savedBooking.getDate() +
                        "T" +
                        savedBooking.getStartTime()
        );

        notificationService.sendToWebhook(
                reminderWebhook,
                reminderDTO
        );
        return savedBooking;
    }



    // ✅ USER - CANCEL BOOKING (must be at least 30 mins before slot start)
    public Booking cancelBooking(String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!"CONFIRMED".equals(booking.getStatus())) {
            throw new RuntimeException("Only confirmed bookings can be cancelled");
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime slotStart = LocalDateTime.of(
                LocalDate.parse(booking.getDate()),
                LocalTime.parse(booking.getStartTime())
        );

        // Check if current time is at least 30 minutes before slot start
        if (now.isAfter(slotStart.minusMinutes(30))) {
            throw new RuntimeException("Cannot cancel booking less than 30 minutes before slot");
        }

        booking.setStatus("CANCELLED");
        booking.setCancelledAt(now);

        Booking savedBooking =
                bookingRepository.save(booking);
        BookingCancellationDTO dto =
                new BookingCancellationDTO();

        User user =
                userRepository.findById(
                                savedBooking.getUserId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"));

        dto.setUserName(
                user.getName());

        dto.setEmail(
                user.getEmail());

        dto.setDate(
                savedBooking.getDate());

        dto.setTime(
                savedBooking.getStartTime());

        Stylist stylist =
                stylistRepository.findById(
                                savedBooking.getStylistId())
                        .orElse(null);

        if (stylist != null) {

            dto.setStylistName(
                    stylist.getName());
        }
        notificationService.sendToWebhook(
                cancellationWebhook,
                dto
        );
        return savedBooking;
    }


    // ✅ USER - VIEW ALL BOOKINGS
    public List<Booking> getUserBookings(String userId) {
        return bookingRepository.findByUserId(userId);
    }

    // ✅ USER - CURRENT BOOKINGS
    public List<Booking> getCurrentBookings(String userId) {
        return bookingRepository.findByUserId(userId)
                .stream()
                .filter(b -> "CONFIRMED".equals(b.getStatus()))
                .toList();
    }

    // ✅ USER - PAST BOOKINGS
    public List<Booking> getPastBookings(String userId) {
        return bookingRepository.findByUserId(userId)
                .stream()
                .filter(b ->
                        "COMPLETED".equals(b.getStatus()) ||
                                "CANCELLED".equals(b.getStatus()))
                .toList();
    }

    // ✅ ADMIN - VIEW ALL BOOKINGS
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    // ✅ ADMIN - VIEW BY STYLIST
    public List<Booking> getBookingsByStylist(String stylistId) {
        return bookingRepository.findByStylistId(stylistId);
    }

    // ✅ ADMIN - MARK COMPLETED
    public Booking markCompleted(String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        System.out.println("DEBUG STATUS = " + booking.getStatus());

        if ("COMPLETED".equals(booking.getStatus())) {
            throw new RuntimeException("Already completed");
        }

        booking.setStatus("COMPLETED");
        return bookingRepository.save(booking);
    }

    // 🚀 ✅ NEW ADMIN UPDATE METHOD
    public Booking updateBookingByAdmin(String bookingId,
                                        String paymentStatus,
                                        List<String> addOns,
                                        boolean rewardUsed) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        String oldPaymentStatus = booking.getPaymentStatus();

        booking.setPaymentStatus(paymentStatus);
        booking.setAddOns(addOns);
        booking.setRewardUsed(rewardUsed);

        if ("COMPLETED".equals(paymentStatus) &&
                !"COMPLETED".equals(oldPaymentStatus)) {

            booking.setPaymentCompletedAt(LocalDateTime.now());
            booking.setStatus("COMPLETED");

            User user = userRepository.findById(booking.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            // ✅ Accumulate points
            int pointsEarned = 50;

            user.setLoyaltyPoints(
                    user.getLoyaltyPoints() + pointsEarned
            );

            userRepository.save(user);
            userRepository.save(user);

            ServiceCompletionDTO dto =
                    new ServiceCompletionDTO();

            dto.setUserName(user.getName());
            dto.setEmail(user.getEmail());

            dto.setPointsEarned(pointsEarned);

            dto.setTotalPoints(
                    user.getLoyaltyPoints()
            );

// Reward Logic Here

            boolean rewardUnlocked = false;
            String unlockedRewardName = "";

            List<RewardCatalog> rewardCatalogs =
                    rewardCatalogRepository.findAll();

            RewardCatalog bestReward = null;

            for (RewardCatalog rewardCatalog : rewardCatalogs) {

                if (rewardCatalog.isActive()
                        && user.getLoyaltyPoints()
                        >= rewardCatalog.getPointsRequired()) {

                    if (bestReward == null
                            || rewardCatalog.getPointsRequired()
                            > bestReward.getPointsRequired()) {

                        bestReward = rewardCatalog;
                    }
                }
            }

            if (bestReward != null) {

                rewardUnlocked = true;
                unlockedRewardName =
                        bestReward.getRewardName();
            }

            dto.setRewardUnlocked(
                    rewardUnlocked);

            dto.setRewardName(
                    unlockedRewardName);

            notificationService.sendToWebhook(
                    serviceWebhook,
                    dto
            );

        }

        return bookingRepository.save(booking);
    }

    // ✅ ADMIN - DETAILED VIEW
    public List<BookingResponse> getAllBookingsDetailed() {
        return bookingRepository.findAll().stream().map(b -> {
            BookingResponse res = new BookingResponse();

            res.setId(b.getId());
            res.setDate(b.getDate());
            res.setStartTime(b.getStartTime());
            res.setStatus(b.getStatus());

            // USER DETAILS
            userRepository.findById(b.getUserId()).ifPresent(u -> {
                res.setUserName(u.getName());
                res.setUserPhone(u.getPhone());
            });

            // STYLIST DETAILS
            stylistRepository.findById(b.getStylistId())
                    .ifPresent(s -> res.setStylistName(s.getName()));

            return res;
        }).toList();
    }

    public Reward redeemReward(
            String userId,
            String rewardCatalogId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        RewardCatalog rewardCatalog =
                rewardCatalogRepository.findById(
                                rewardCatalogId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Reward not found"));

        if (user.getLoyaltyPoints()
                < rewardCatalog.getPointsRequired()) {

            throw new RuntimeException(
                    "Not enough loyalty points");
        }

        // Deduct required points
        user.setLoyaltyPoints(
                user.getLoyaltyPoints()
                        - rewardCatalog.getPointsRequired());

        userRepository.save(user);

        Reward reward = new Reward();
        reward.setUserId(userId);

        // Store reward name from catalog
        reward.setType(
                rewardCatalog.getRewardName());

        reward.setStatus("UNAVAILED");
        reward.setCreatedAt(LocalDateTime.now());

        return rewardRepository.save(reward);
    }

    // ✅ SLOT API (Dynamic hourly slots)
    public List<String> getAvailableSlots(String stylistId, String date) {
        var stylist = stylistRepository.findById(stylistId)
                .orElseThrow(() -> new RuntimeException("Stylist not found"));

        LocalTime start = LocalTime.parse(stylist.getShiftStart());
        LocalTime end = LocalTime.parse(stylist.getShiftEnd());

        List<String> allSlots = new ArrayList<>();
        for (LocalTime time = start; time.isBefore(end); time = time.plusHours(1)) {
            allSlots.add(time.toString());
        }

        List<String> bookedSlots = bookingRepository
                .findByStylistIdAndDate(stylistId, date)
                .stream()
                .filter(b -> {
                        // Cancelled bookings should NOT block slots
                        if ("CANCELLED".equals(b.getStatus())) {
                                return false;
                        }
                    LocalTime slotStart = LocalTime.parse(b.getStartTime());

                    if (!"COMPLETED".equals(b.getStatus())) {
                        return true;
                    }

                    if (b.getPaymentCompletedAt() == null) {
                        return true;
                    }

                    LocalTime completedTime = b.getPaymentCompletedAt().toLocalTime();
                    return completedTime.isAfter(slotStart.plusMinutes(20));
                })
                .map(b -> LocalTime.parse(b.getStartTime()).toString())
                .toList();

        return allSlots.stream()
                .filter(slot -> !bookedSlots.contains(slot))
                .toList();
    }

    // ✅ Available stylists with slots
    public List<StylistAvailabilityDTO> getAvailableStylists(LocalDate date) {
        List<Stylist> stylists = stylistRepository.findAll();
        List<StylistAvailabilityDTO> result = new ArrayList<>();

        for (Stylist stylist : stylists) {
            List<String> slots = getAvailableSlots(stylist.getId(), date.toString());

            StylistAvailabilityDTO dto = new StylistAvailabilityDTO();
            dto.setStylistId(stylist.getId());
            dto.setName(stylist.getName());
            dto.setRating(stylist.getRating());
            dto.setAvailableSlots(slots);

            result.add(dto);
        }

        return result;
    }

    // ✅ Today's bookings
    public List<Booking> getTodayBookings(String todayDate) {
        return bookingRepository.findAll()
                .stream()
                .filter(b -> todayDate.equals(b.getDate()))
                .toList();
    }

    public List<StylistLeaderboard> getStylistLeaderboard() {
        List<Stylist> stylists =
                stylistRepository.findAll();

        List<StylistLeaderboard> leaderboard =
                new ArrayList<>();

        for (Stylist stylist : stylists) {

            long customersAttended =
                    bookingRepository.countByStylistIdAndStatus(
                            stylist.getId(),
                            "COMPLETED"
                    );

            StylistLeaderboard dto =
                    new StylistLeaderboard();

            dto.setStylistId(
                    stylist.getId()
            );

            dto.setStylistName(
                    stylist.getName()
            );

            dto.setCustomersAttended(
                    customersAttended
            );

            dto.setRating(
                    stylist.getRating()
            );

            leaderboard.add(dto);
        }

        leaderboard.sort((a, b) -> {

            int customerCompare =
                    Long.compare(
                            b.getCustomersAttended(),
                            a.getCustomersAttended()
                    );

            if (customerCompare != 0) {
                return customerCompare;
            }

            return Double.compare(
                    b.getRating(),
                    a.getRating()
            );
        });

        for (int i = 0; i < leaderboard.size(); i++) {

            leaderboard.get(i)
                    .setRank(i + 1);
        }

        return leaderboard;
    }
}
