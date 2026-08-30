package com.salon.salonapp.repository;

import com.salon.salonapp.model.Reward;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface RewardRepository extends MongoRepository<Reward, String> {

    List<Reward> findByUserId(String userId);
}