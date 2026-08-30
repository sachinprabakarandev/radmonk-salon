package com.salon.salonapp.dto;
import lombok.Data;

@Data
public class AppointmentReminderDTO {

    private String userName;
    private String email;
    private String appointmentDateTime;
}