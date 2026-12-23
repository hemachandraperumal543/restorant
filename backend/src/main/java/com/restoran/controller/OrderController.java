package com.restoran.controller;

import com.restoran.model.Order;
import com.restoran.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    /**
     * POST /api/orders
     * Place a new order
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> placeOrder(@RequestBody Order order) {
        Map<String, Object> response = new HashMap<>();
        try {
            order.setCreatedAt(LocalDateTime.now());
            if (order.getStatus() == null || order.getStatus().isEmpty()) {
                order.setStatus("PENDING");
            } else {
                order.setStatus(order.getStatus().toUpperCase());
            }
            
            Order savedOrder = orderRepository.save(order);
            
            response.put("success", true);
            response.put("message", "Order placed successfully!");
            response.put("orderId", savedOrder.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to place order: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * GET /api/orders
     * Get all orders (admin view)
     */
    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAllByOrderByCreatedAtDesc());
    }

    /**
     * GET /api/orders/customer/{email}
     * Get orders for a specific customer
     */
    @GetMapping("/customer/{email}")
    public ResponseEntity<List<Order>> getCustomerOrders(@PathVariable String email) {
        return ResponseEntity.ok(orderRepository.findByCustomerEmailOrderByCreatedAtDesc(email));
    }

    /**
     * PUT /api/orders/{id}/status
     * Update order status (admin function)
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<Map<String, Object>> updateOrderStatus(
            @PathVariable String id, 
            @RequestBody Map<String, String> statusUpdate) {
        
        Map<String, Object> response = new HashMap<>();
        String newStatus = statusUpdate.get("status");
        
        if (newStatus == null || newStatus.trim().isEmpty()) {
            response.put("success", false);
            response.put("message", "Status field is required.");
            return ResponseEntity.badRequest().body(response);
        }

        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            order.setStatus(newStatus.toUpperCase().trim());
            orderRepository.save(order);
            
            response.put("success", true);
            response.put("message", "Order status updated to " + order.getStatus());
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Order not found.");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }
}
