package com.salon.salonapp.dto;

import lombok.Data;


@Data
public class BookingCancellationDTO {

    private String userName;
    private String email;
    private String stylistName;
    private String date;
    private String time;
}