package com.salon.salonapp.controller;

import com.salon.salonapp.dto.LoginRequest;
import com.salon.salonapp.dto.RegisterRequest;
import com.salon.salonapp.dto.UserRewardsResponseDTO;
import com.salon.salonapp.model.Reward;
import com.salon.salonapp.model.User;
import com.salon.salonapp.repository.RewardRepository;
import com.salon.salonapp.repository.UserRepository;
import com.salon.salonapp.service.UserService;
import com.salon.salonapp.service.BookingService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user")
@CrossOrigin
public class UserController {


    @Autowired
    private RewardRepository rewardRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookingService bookingService;

    @Autowired
    private UserService userService;



    // ✅ REGISTER
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(userService.register(request));
    }

    // ✅ LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

    try {
        return ResponseEntity.ok(userService.login(request));
    } catch (RuntimeException e) {
        return ResponseEntity
                .status(401)
                .body(e.getMessage());
    }
}

    // ✅ REDEEM REWARD USING LOYALTY POINTS
    @PostMapping("/{userId}/redeem-reward/{rewardId}")
    public ResponseEntity<?> redeemReward(
            @PathVariable String userId,
            @PathVariable String rewardId) {

        try {

            Reward reward =
                    bookingService.redeemReward(
                            userId,
                            rewardId);

            return ResponseEntity.ok(reward);

        } catch (RuntimeException e) {

            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    @GetMapping("/{userId}/reward-summary")
    public UserRewardsResponseDTO getRewardSummary(
            @PathVariable String userId) {

        return userService
                .getUserRewardsSummary(userId);
    }

    // 🚀 ✅ GET USER LOYALTY POINTS
    @GetMapping("/{userId}/points")
    public int getLoyaltyPoints(@PathVariable String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getLoyaltyPoints();
    }



    // 🚀 ✅ GET USER REWARDS
    @GetMapping("/{userId}/rewards")
    public List<Reward> getUserRewards(@PathVariable String userId) {
        return rewardRepository.findByUserId(userId);
    }

    @GetMapping("/{id}")
    public User getUser(@PathVariable String id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}