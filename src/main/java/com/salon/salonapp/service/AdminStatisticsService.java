package com.salon.salonapp.service;

import com.salon.salonapp.dto.AdminStatisticsDTO;
import com.salon.salonapp.dto.StylistStatsDTO;
import com.salon.salonapp.model.Booking;
import com.salon.salonapp.model.Stylist;
import com.salon.salonapp.repository.BookingRepository;
import com.salon.salonapp.repository.StylistRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class AdminStatisticsService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private StylistRepository stylistRepository;

    public AdminStatisticsDTO getStatistics() {

        LocalDate today = LocalDate.now();

        LocalDate weekStart = today.minusDays(7);
        LocalDate monthStart = today.minusMonths(1);
        LocalDate yearStart = today.minusYears(1);

        List<Booking> bookings =
                bookingRepository.findByStatus("COMPLETED");

        AdminStatisticsDTO dto =
                new AdminStatisticsDTO();

        dto.setWeeklyBookings(
                bookings.stream()
                        .filter(b ->
                                LocalDate.parse(b.getDate())
                                        .isAfter(weekStart))
                        .count()
        );

        dto.setMonthlyBookings(
                bookings.stream()
                        .filter(b ->
                                LocalDate.parse(b.getDate())
                                        .isAfter(monthStart))
                        .count()
        );

        dto.setYearlyBookings(
                bookings.stream()
                        .filter(b ->
                                LocalDate.parse(b.getDate())
                                        .isAfter(yearStart))
                        .count()
        );

        List<StylistStatsDTO> stylistStats =
                new ArrayList<>();

        for (Stylist stylist :
                stylistRepository.findAll()) {

            StylistStatsDTO stat =
                    new StylistStatsDTO();

            stat.setStylistId(stylist.getId());
            stat.setStylistName(stylist.getName());

            stat.setWeeklyCustomers(
                    bookings.stream()
                            .filter(b ->
                                    b.getStylistId()
                                            .equals(stylist.getId()))
                            .filter(b ->
                                    LocalDate.parse(b.getDate())
                                            .isAfter(weekStart))
                            .count()
            );

            stat.setMonthlyCustomers(
                    bookings.stream()
                            .filter(b ->
                                    b.getStylistId()
                                            .equals(stylist.getId()))
                            .filter(b ->
                                    LocalDate.parse(b.getDate())
                                            .isAfter(monthStart))
                            .count()
            );

            stat.setYearlyCustomers(
                    bookings.stream()
                            .filter(b ->
                                    b.getStylistId()
                                            .equals(stylist.getId()))
                            .filter(b ->
                                    LocalDate.parse(b.getDate())
                                            .isAfter(yearStart))
                            .count()
            );

            stylistStats.add(stat);
        }

        dto.setStylistStats(stylistStats);

        return dto;
    }
}