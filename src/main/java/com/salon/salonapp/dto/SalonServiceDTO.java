package com.salon.salonapp.dto;

import lombok.Data;

import java.util.List;

@Data
public class SalonServiceDTO {

    private String id;

    private String serviceName;

    private String description;

    private double price;

    private int durationMinutes;

    private List<SubServiceDTO> subServices;
}