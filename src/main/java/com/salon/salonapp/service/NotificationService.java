package com.salon.salonapp.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import jakarta.annotation.PostConstruct;

@Service
public class NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);

    @Autowired
    private RestTemplate restTemplate;

    @PostConstruct
    public void init() {
        logger.info("***** NEW NotificationService LOADED *****");
    }

    public void sendToWebhook(String webhookUrl, Object payload) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Object> request = new HttpEntity<>(payload, headers);

            restTemplate.postForEntity(webhookUrl, request, String.class);

            logger.info("Webhook sent successfully to {}", webhookUrl);
        } catch (Exception e) {
            logger.error("Failed to send webhook to {}. Continuing without interrupting booking.", webhookUrl, e);
        }
    }
}
