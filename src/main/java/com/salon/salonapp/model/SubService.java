package com.salon.salonapp.model;

import lombok.Data;

@Data
public class SubService {
    private String name;
    private double price;
    private int durationMinutes;
    private boolean active;
}
