package com.salon.salonapp.repository;

import com.salon.salonapp.model.Booking;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface BookingRepository extends MongoRepository<Booking, String> {

    List<Booking> findByUserId(String userId);

    List<Booking> findByStylistId(String stylistId);

    List<Booking> findByStylistIdAndDateAndStartTime(String stylistId, String date, String startTime);

    List<Booking> findByStylistIdAndDate(String stylistId, String date);

    List<Booking> findByStatus(String status);

    long countByStylistIdAndStatus(
            String stylistId,
            String status
    );
}