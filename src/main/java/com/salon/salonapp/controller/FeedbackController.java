package com.salon.salonapp.controller;

import com.salon.salonapp.dto.FeedbackRequest;
import com.salon.salonapp.service.FeedbackService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/feedback")
@CrossOrigin
public class FeedbackController {

    @Autowired
    private FeedbackService feedbackService;

    @PostMapping
    public String submit(@RequestBody FeedbackRequest request) {
        return feedbackService.submitFeedback(request);
    }
}