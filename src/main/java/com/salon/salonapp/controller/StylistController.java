package com.salon.salonapp.controller;

import com.salon.salonapp.model.Stylist;
import com.salon.salonapp.service.StylistService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stylists")
@CrossOrigin
public class StylistController {

    @Autowired
    private StylistService stylistService;

    @GetMapping
    public List<Stylist> getAllStylists() {
        return stylistService.getAllStylists();
    }
}