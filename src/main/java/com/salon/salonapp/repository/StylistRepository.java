package com.salon.salonapp.repository;

import com.salon.salonapp.model.Stylist;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface StylistRepository extends MongoRepository<Stylist, String> {
}
