package com.salon.salonapp.service;

import com.salon.salonapp.model.Feedback;
import com.salon.salonapp.model.Stylist;
import com.salon.salonapp.repository.StylistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class StylistService {

    @Autowired
    private StylistRepository stylistRepository;

    public List<Stylist> getAllStylists() {
        return stylistRepository.findAll();
    }

    public Stylist addFeedback(
            String stylistId,
            Feedback feedback) {

        Stylist stylist =
                stylistRepository.findById(stylistId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Stylist not found"));

        if (stylist.getFeedbacks() == null) {
            stylist.setFeedbacks(
                    new ArrayList<>()
            );
        }

        stylist.getFeedbacks().add(feedback);

        recalculateRating(stylist);

        return stylist;
    }

    private void recalculateRating(
            Stylist stylist) {

        double averageRating =
                stylist.getFeedbacks()
                        .stream()
                        .mapToDouble(
                                Feedback::getRating
                        )
                        .average()
                        .orElse(0.0);

        stylist.setRating(
                Math.round(
                        averageRating * 10.0
                ) / 10.0
        );

        stylistRepository.save(stylist);
    }
}