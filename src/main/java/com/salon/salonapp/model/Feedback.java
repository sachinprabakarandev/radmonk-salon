package com.salon.salonapp.model;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class Feedback {

    private String userId;
    private String comment;
    private int rating;
    private String bookingId;
    private LocalDateTime createdAt;
}