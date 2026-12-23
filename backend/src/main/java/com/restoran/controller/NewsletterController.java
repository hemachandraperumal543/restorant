package com.restoran.controller;

import com.restoran.model.Newsletter;
import com.restoran.repository.NewsletterRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/newsletter")
public class NewsletterController {

    @Autowired
    private NewsletterRepository newsletterRepository;

    /**
     * POST /api/newsletter
     * Subscribe to newsletter
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> subscribe(@RequestBody Map<String, String> body) {
        Map<String, Object> response = new HashMap<>();

        String email = body.get("email");

        if (email == null || email.trim().isEmpty()) {
            response.put("success", false);
            response.put("message", "Email is required.");
            return ResponseEntity.badRequest().body(response);
        }

        // Check if already subscribed
        if (newsletterRepository.existsByEmail(email.trim())) {
            response.put("success", false);
            response.put("message", "You are already subscribed!");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
        }

        Newsletter newsletter = new Newsletter(email.trim());
        newsletterRepository.save(newsletter);

        response.put("success", true);
        response.put("message", "Subscribed successfully! Thank you.");
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * GET /api/newsletter
     * Get all subscribers (admin)
     */
    @GetMapping
    public ResponseEntity<List<Newsletter>> getAllSubscribers() {
        return ResponseEntity.ok(newsletterRepository.findAll());
    }
}
