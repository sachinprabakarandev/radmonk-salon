package com.salon.salonapp.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "USER")
@Data
public class User {

    @Id
    private String id;

    private String name;
    private String email;
    private String phone;
    private String password;
    private String role;
    private int loyaltyPoints;
}