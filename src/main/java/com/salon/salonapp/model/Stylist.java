package com.salon.salonapp.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;

@Document(collection = "STYLIST")
@Data
public class Stylist {

    @Id
    private String id;

    private String name;
    private int age;
    private String address;
    private String phone;
    private String gender;
    private double rating;

    private String shiftStart;
    private String shiftEnd;

    private String status;
    private List<Feedback> feedbacks;
}