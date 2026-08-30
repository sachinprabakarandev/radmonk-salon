package com.salon.salonapp.service;

import com.salon.salonapp.dto.SalonServiceDTO;
import com.salon.salonapp.dto.SubServiceDTO;
import com.salon.salonapp.model.SalonService;
import com.salon.salonapp.model.SubService;
import com.salon.salonapp.repository.SalonServiceRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SalonServiceService {

    @Autowired
    private SalonServiceRepository salonServiceRepository;

    public List<SalonServiceDTO> getAllServices() {

        return salonServiceRepository.findAll()
                .stream()
                .filter(SalonService::isActive)
                .map(service -> {

                    SalonServiceDTO dto =
                            new SalonServiceDTO();

                    dto.setId(service.getId());
                    dto.setServiceName(service.getServiceName());
                    dto.setDescription(service.getDescription());
                    dto.setPrice(service.getPrice());
                    dto.setDurationMinutes(
                            service.getDurationMinutes());

                    dto.setSubServices(

                            service.getSubServices() == null
                                    ? List.of()
                                    : service.getSubServices()
                                    .stream()
                                    .filter(SubService::isActive)
                                    .map(sub -> {

                                        SubServiceDTO subDto =
                                                new SubServiceDTO();

                                        subDto.setName(
                                                sub.getName());

                                        subDto.setPrice(
                                                sub.getPrice());

                                        subDto.setDurationMinutes(
                                                sub.getDurationMinutes());

                                        subDto.setActive(
                                                sub.isActive());

                                        return subDto;
                                    })
                                    .collect(Collectors.toList())
                    );

                    return dto;
                })
                .collect(Collectors.toList());
    }
}