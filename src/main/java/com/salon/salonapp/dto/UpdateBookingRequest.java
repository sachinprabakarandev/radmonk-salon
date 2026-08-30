package com.salon.salonapp.dto;

import lombok.Data;
import java.util.List;

@Data
public class UpdateBookingRequest {

    private String paymentStatus;
    private List<String> addOns;
    private boolean rewardUsed;
}