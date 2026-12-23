package com.restoran.controller;

import com.restoran.model.Reservation;
import com.restoran.repository.ReservationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    @Autowired
    private ReservationRepository reservationRepository;

    /**
     * POST /api/reservations
     * Create a new table reservation
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> createReservation(@Valid @RequestBody Reservation reservation) {
        Map<String, Object> response = new HashMap<>();

        Reservation saved = reservationRepository.save(reservation);

        response.put("success", true);
        response.put("message", "Table booked successfully! We'll see you soon.");
        response.put("reservationId", saved.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * GET /api/reservations
     * Get all reservations (for admin dashboard)
     */
    @GetMapping
    public ResponseEntity<List<Reservation>> getAllReservations() {
        return ResponseEntity.ok(reservationRepository.findAllByOrderByCreatedAtDesc());
    }

    /**
     * GET /api/reservations/customer/{email}
     * Get all reservations for a specific customer by email
     */
    @GetMapping("/customer/{email}")
    public ResponseEntity<List<Reservation>> getReservationsByEmail(@PathVariable String email) {
        return ResponseEntity.ok(reservationRepository.findByEmailOrderByCreatedAtDesc(email));
    }
}
