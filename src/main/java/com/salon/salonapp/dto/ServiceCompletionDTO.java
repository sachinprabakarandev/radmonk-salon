package com.salon.salonapp.dto;

import lombok.Data;

@Data
public class ServiceCompletionDTO {

    private String userName;
    private String email;

    private int pointsEarned;
    private int totalPoints;

    private boolean rewardUnlocked;
    private String rewardName;
}