package com.salon.salonapp.controller;

import com.salon.salonapp.dto.SalonServiceDTO;
import com.salon.salonapp.service.SalonServiceService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/services")
@CrossOrigin
public class SalonServiceController {

    @Autowired
    private SalonServiceService salonServiceService;

    @GetMapping
    public List<SalonServiceDTO> getAllServices() {

        return salonServiceService.getAllServices();
    }
}
