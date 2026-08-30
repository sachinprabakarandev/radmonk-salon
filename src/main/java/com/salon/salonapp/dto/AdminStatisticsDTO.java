package com.salon.salonapp.dto;

import lombok.Data;

import java.util.List;

@Data
public class AdminStatisticsDTO {

    private long weeklyBookings;

    private long monthlyBookings;

    private long yearlyBookings;

    private List<StylistStatsDTO> stylistStats;
}