package com.salon.salonapp.dto;

import lombok.Data;

@Data
public class StylistStatsDTO {

    private String stylistId;

    private String stylistName;

    private long weeklyCustomers;

    private long monthlyCustomers;

    private long yearlyCustomers;
}