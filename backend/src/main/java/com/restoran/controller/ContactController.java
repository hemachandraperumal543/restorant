package com.restoran.controller;

import com.restoran.model.ContactMessage;
import com.restoran.repository.ContactMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    @Autowired
    private ContactMessageRepository contactMessageRepository;

    /**
     * POST /api/contact
     * Submit a contact message
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> sendMessage(@Valid @RequestBody ContactMessage contactMessage) {
        Map<String, Object> response = new HashMap<>();

        contactMessageRepository.save(contactMessage);

        response.put("success", true);
        response.put("message", "Message sent successfully! We'll get back to you soon.");
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * GET /api/contact
     * Get all contact messages (admin)
     */
    @GetMapping
    public ResponseEntity<List<ContactMessage>> getAllMessages() {
        return ResponseEntity.ok(contactMessageRepository.findAllByOrderByCreatedAtDesc());
    }
}
