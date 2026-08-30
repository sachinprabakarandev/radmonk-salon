package com.salon.salonapp.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "REWARD")
@Data
public class    Reward {

    @Id
    private String id;

    private String userId;

    private String type; // FREE_SERVICE

    private String status; // AVAILED / UNAVAILED

    private LocalDateTime createdAt;
}