package com.restoran.controller;

import com.restoran.model.Feedback;
import com.restoran.repository.FeedbackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    @Autowired
    private FeedbackRepository feedbackRepository;

    /**
     * POST /api/feedback
     * Submit a new feedback/review
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> submitFeedback(@Valid @RequestBody Feedback feedback) {
        Map<String, Object> response = new HashMap<>();

        Feedback saved = feedbackRepository.save(feedback);

        response.put("success", true);
        response.put("message", "Thank you for your feedback!");
        response.put("feedbackId", saved.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * GET /api/feedback
     * Get all feedback (admin view)
     */
    @GetMapping
    public ResponseEntity<List<Feedback>> getAllFeedback() {
        return ResponseEntity.ok(feedbackRepository.findAllByOrderByCreatedAtDesc());
    }

    /**
     * GET /api/feedback/good
     * Get good reviews only (rating >= 4) — public view
     */
    @GetMapping("/good")
    public ResponseEntity<List<Feedback>> getGoodFeedback() {
        return ResponseEntity.ok(feedbackRepository.findByRatingGreaterThanEqualOrderByCreatedAtDesc(4));
    }

    /**
     * GET /api/feedback/bad
     * Get bad reviews only (rating < 4) — admin only
     */
    @GetMapping("/bad")
    public ResponseEntity<List<Feedback>> getBadFeedback() {
        return ResponseEntity.ok(feedbackRepository.findByRatingLessThanOrderByCreatedAtDesc(4));
    }

    /**
     * GET /api/feedback/stats
     * Get feedback statistics
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = new HashMap<>();
        List<Feedback> all = feedbackRepository.findAll();

        long total = all.size();
        double avgRating = all.stream().mapToInt(Feedback::getRating).average().orElse(0.0);
        long goodCount = all.stream().filter(f -> f.getRating() >= 4).count();
        long badCount = all.stream().filter(f -> f.getRating() < 4).count();

        // Rating distribution
        Map<Integer, Long> distribution = new HashMap<>();
        for (int i = 1; i <= 5; i++) {
            final int rating = i;
            distribution.put(i, all.stream().filter(f -> f.getRating() == rating).count());
        }

        stats.put("total", total);
        stats.put("avgRating", Math.round(avgRating * 10.0) / 10.0);
        stats.put("goodCount", goodCount);
        stats.put("badCount", badCount);
        stats.put("distribution", distribution);

        return ResponseEntity.ok(stats);
    }
}
