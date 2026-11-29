package com.academiax.enrollment.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Table(name = "enrollments")
@Data
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long studentId;

    @Column(nullable = false)
    private String studentUsername;

    @Column(nullable = false)
    private Long courseId;

    private String courseCode;
    private String courseTitle;

    @Enumerated(EnumType.STRING)
    private EnrollmentStatus status;

    private Long paymentId;

    private Double amountPaid;

    private LocalDateTime enrollmentDate;
}
