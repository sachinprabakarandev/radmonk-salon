package com.salon.salonapp.dto;

import lombok.Data;

@Data
public class RewardSummaryDTO {

    private String rewardId;
    private String rewardName;
    private String description;
    private int pointsRequired;

    // Can user redeem?
    private boolean eligible;
}