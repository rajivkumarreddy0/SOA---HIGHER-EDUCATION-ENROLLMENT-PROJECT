package com.academiax.payment.service;

import com.academiax.payment.entity.Payment;
import com.academiax.payment.entity.PaymentStatus;
import com.academiax.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;

    /**
     * Simulates tuition payment clearing. In a real deployment this would
     * call a payment gateway (Stripe, Razorpay, etc). Here we simulate a
     * >97% success rate so the enrollment flow can be demonstrated end to end,
     * including the compensating seat-release path on failure.
     */
    public Payment processPayment(Map<String, Object> request) {
        Long studentId = ((Number) request.get("studentId")).longValue();
        Long courseId = ((Number) request.get("courseId")).longValue();
        Double amount = request.get("amount") == null ? 0.0 : ((Number) request.get("amount")).doubleValue();
        String method = (String) request.getOrDefault("method", "CREDIT_CARD");
        String cardLast4 = (String) request.getOrDefault("cardLast4", "0000");

        Payment payment = new Payment();
        payment.setStudentId(studentId);
        payment.setCourseId(courseId);
        payment.setAmount(amount);
        payment.setMethod(method);
        payment.setCardLast4(cardLast4);
        payment.setTransactionDate(LocalDateTime.now());
        payment.setTransactionRef("TXN-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase());

        boolean success = amount >= 0 && Math.random() > 0.03;
        payment.setStatus(success ? PaymentStatus.SUCCESS : PaymentStatus.FAILED);

        return paymentRepository.save(payment);
    }

    public List<Payment> getByStudent(Long studentId) {
        return paymentRepository.findByStudentId(studentId);
    }

    public Payment getById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found: " + id));
    }
}
