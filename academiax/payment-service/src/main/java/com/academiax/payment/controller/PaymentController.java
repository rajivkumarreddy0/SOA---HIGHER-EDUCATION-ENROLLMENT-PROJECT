package com.academiax.payment.controller;

import com.academiax.payment.entity.Payment;
import com.academiax.payment.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/process")
    public ResponseEntity<Payment> processPayment(@RequestBody Map<String, Object> request) {
        return ResponseEntity.ok(paymentService.processPayment(request));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Payment>> getByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(paymentService.getByStudent(studentId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Payment> getById(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.getById(id));
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok(Map.of("status", "UP", "service", "PAYMENT-SERVICE"));
    }
}
