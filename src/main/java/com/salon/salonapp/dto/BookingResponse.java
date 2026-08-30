package com.salon.salonapp.dto;

import lombok.Data;

@Data
public class BookingResponse {

    private String id;

    private String userName;
    private String userPhone;   // ✅ added

    private String stylistName;

    private String date;
    private String startTime;

    private String status;
}