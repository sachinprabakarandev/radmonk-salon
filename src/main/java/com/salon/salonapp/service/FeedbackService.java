package com.salon.salonapp.service;

import com.salon.salonapp.dto.FeedbackRequest;
import com.salon.salonapp.model.Booking;
import com.salon.salonapp.model.Feedback;
import com.salon.salonapp.model.Stylist;
import com.salon.salonapp.repository.BookingRepository;
import com.salon.salonapp.repository.StylistRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;

@Service
public class FeedbackService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private StylistRepository stylistRepository;

    public String submitFeedback(FeedbackRequest request) {
        try {
            // ✅ Validate booking
            Booking booking = bookingRepository.findById(request.getBookingId())
                    .orElseThrow(() -> new RuntimeException("Booking not found"));

            if (!"COMPLETED".equals(booking.getStatus())) {
                throw new RuntimeException("Feedback allowed only after completion");
            }

            if (booking.isFeedbackGiven()) {
                throw new RuntimeException("Feedback already submitted");
            }

            Stylist stylist = stylistRepository.findById(request.getStylistId())
                    .orElseThrow(() -> new RuntimeException("Stylist not found"));

            Feedback feedback = new Feedback();
            feedback.setUserId(request.getUserId());
            feedback.setComment(request.getComment());
            feedback.setRating(request.getRating());
            feedback.setBookingId(request.getBookingId());
            feedback.setCreatedAt(LocalDateTime.now());

            if (stylist.getFeedbacks() == null) {
                stylist.setFeedbacks(new ArrayList<>());
            }
            stylist.getFeedbacks().add(feedback);

            if (stylist.getFeedbacks().size() > 20) {
                stylist.setFeedbacks(
                        stylist.getFeedbacks().subList(
                                stylist.getFeedbacks().size() - 20,
                                stylist.getFeedbacks().size()
                        )
                );
            }

            stylistRepository.save(stylist);

            booking.setFeedbackGiven(true);
            bookingRepository.save(booking);

            return "Feedback submitted";

        } catch (RuntimeException e) {
            // ⚠️ Instead of crashing, return a safe message
            return "Error: " + e.getMessage();
        }
    }
}