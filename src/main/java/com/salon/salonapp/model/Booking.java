package com.salon.salonapp.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "BOOKING")
@Data
public class Booking {

    @Id
    private String id;
    private LocalDateTime paymentCompletedAt;

    private String userId;
    private String stylistId;

    private String date;
    private String startTime;
    private String endTime;

    private String status; // CONFIRMED, COMPLETED, CANCELLED

    private String serviceType;

    private LocalDateTime createdAt;

    private String paymentStatus; // PENDING / COMPLETED
    private List<String> addOns;
    private boolean rewardUsed;
    private String rewardId;
    private String rewardName;
    private boolean feedbackGiven;
    private String userPhone;

    // 🆕 Add this field for cancellation tracking
    private LocalDateTime cancelledAt;
}
