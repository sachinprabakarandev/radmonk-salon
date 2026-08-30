package com.salon.salonapp.dto;

import lombok.Data;

@Data
public class SubServiceDTO {
    private String name;
    private double price;
    private int durationMinutes;
    private boolean active;
}

