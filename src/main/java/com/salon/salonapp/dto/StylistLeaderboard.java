package com.salon.salonapp.dto;

import lombok.Data;

@Data
public class StylistLeaderboard {

    private int rank;

    private String stylistId;

    private String stylistName;

    private long customersAttended;

    private double rating;
}