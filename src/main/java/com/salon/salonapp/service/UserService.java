package com.salon.salonapp.service;

import com.salon.salonapp.dto.LoginRequest;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder; // password hash spring security feature
import com.salon.salonapp.dto.RegisterRequest;
import com.salon.salonapp.model.User;
import com.salon.salonapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.salon.salonapp.dto.UserRewardsResponseDTO;
import com.salon.salonapp.dto.RewardSummaryDTO;

import com.salon.salonapp.model.Reward;
import com.salon.salonapp.model.RewardCatalog;

import com.salon.salonapp.repository.RewardRepository;
import com.salon.salonapp.repository.RewardCatalogRepository;

import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public User register(RegisterRequest request) {

        // ✅ Duplicate email check
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Account already exists");
        }

        // ✅ Confirm password check
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Passwords do not match");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setPassword(passwordEncoder.encode(request.getPassword())); // ✅ hash here
        user.setRole("USER");
        user.setRole("USER");
        user.setLoyaltyPoints(50);

        return userRepository.save(user);
    }

    @Autowired
    private RewardRepository rewardRepository;

    @Autowired
    private RewardCatalogRepository rewardCatalogRepository;


    public UserRewardsResponseDTO getUserRewardsSummary(
            String userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        List<Reward> ownedRewards =
                rewardRepository.findByUserId(userId);

        List<RewardCatalog> catalog =
                rewardCatalogRepository.findAll();

        List<RewardSummaryDTO> availableRewards =
                catalog.stream()
                        .filter(RewardCatalog::isActive)
                        .map(reward -> {

                            RewardSummaryDTO dto =
                                    new RewardSummaryDTO();

                            dto.setRewardId(
                                    reward.getId());

                            dto.setRewardName(
                                    reward.getRewardName());

                            dto.setDescription(
                                    reward.getDescription());

                            dto.setPointsRequired(
                                    reward.getPointsRequired());

                            dto.setEligible(
                                    user.getLoyaltyPoints()
                                            >= reward.getPointsRequired());

                            return dto;
                        })
                        .toList();

        UserRewardsResponseDTO response =
                new UserRewardsResponseDTO();

        response.setLoyaltyPoints(
                user.getLoyaltyPoints());

        response.setRewardsOwnedCount(
                ownedRewards.size());

        response.setOwnedRewards(
                ownedRewards);

        response.setAvailableRewards(
                availableRewards);

        return response;
    }



    public User login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                throw new RuntimeException("Invalid email or password");
        }

        return user;
    }
}