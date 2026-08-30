package com.salon.salonapp.dto;

import lombok.Data;

@Data
public class FeedbackRequest {

    private String bookingId;
    private String userId;
    private String stylistId;
    private String comment;
    private int rating;
}