package com.salon.salonapp.repository;

import com.salon.salonapp.model.SalonService;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SalonServiceRepository
        extends MongoRepository<SalonService, String> {
}