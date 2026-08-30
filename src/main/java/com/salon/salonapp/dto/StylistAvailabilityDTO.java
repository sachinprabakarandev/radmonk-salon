package com.salon.salonapp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class StylistAvailabilityDTO {

    private String stylistId;

    private String name;

    private Double rating;

    private List<String> availableSlots;
}
