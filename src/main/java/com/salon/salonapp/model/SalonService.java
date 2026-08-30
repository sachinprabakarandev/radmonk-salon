package com.salon.salonapp.model;
import java.util.List;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "SERVICES")
@Data
public class SalonService {

    @Id
    private String id;

    private String serviceName;

    private String description;

    private double price;

    private int durationMinutes;

    private boolean active = true;

    private List<SubService> subServices;  // new field
}
