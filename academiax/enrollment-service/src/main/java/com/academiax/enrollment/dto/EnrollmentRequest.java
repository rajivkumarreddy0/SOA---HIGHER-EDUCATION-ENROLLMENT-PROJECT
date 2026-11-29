package com.academiax.enrollment.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class EnrollmentRequest {
    @NotNull
    private Long courseId;
    private String paymentMethod; // e.g. CREDIT_CARD, DEBIT_CARD, WALLET
    private String cardLast4;
}
