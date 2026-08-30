package com.salon.salonapp.dto;

import com.salon.salonapp.model.Reward;
import lombok.Data;

import java.util.List;

@Data
public class UserRewardsResponseDTO {

    private int loyaltyPoints;

    private int rewardsOwnedCount;

    private List<Reward> ownedRewards;

    private List<RewardSummaryDTO> availableRewards;
}