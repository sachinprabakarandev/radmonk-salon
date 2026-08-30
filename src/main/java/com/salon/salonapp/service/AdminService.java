package com.salon.salonapp.service;

import com.salon.salonapp.dto.LoginRequest;
import com.salon.salonapp.model.Admin;
import com.salon.salonapp.repository.AdminRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

    @Autowired
    private AdminRepository adminRepository;

    public Admin login(LoginRequest request) {

        adminRepository.findAll().forEach(a -> System.out.println(a.getEmail()));

        Admin admin = adminRepository.findByEmail(request.getEmail())
        .orElseThrow(() -> new RuntimeException("Invalid admin credentials"));

        if (!admin.getPassword().equals(request.getPassword())) {
            throw new RuntimeException("Invalid admin credentials");
        }

        return admin;
    }
}
