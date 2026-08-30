package com.salon.salonapp.dto;

import lombok.Data;

@Data
public class BookingRequest {

    private String userId;
    private String stylistId;

    private String date;
    private String startTime;
    private String endTime;

    private String serviceType;
    private String userPhone;

    private String rewardId;
    private String rewardName;
}