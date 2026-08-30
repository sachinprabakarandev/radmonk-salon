package com.salon.salonapp.repository;

import com.salon.salonapp.model.RewardCatalog;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RewardCatalogRepository
        extends MongoRepository<RewardCatalog, String> {
}