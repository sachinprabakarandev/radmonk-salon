package com.salon.salonapp.model;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;



@Document(collection = "REWARD_CATALOG")
@Data
public class RewardCatalog {

    @Id
    private String id;
    private String serviceId;

    private String rewardName;
    private int pointsRequired;
    private String description;
    private boolean active;
}
