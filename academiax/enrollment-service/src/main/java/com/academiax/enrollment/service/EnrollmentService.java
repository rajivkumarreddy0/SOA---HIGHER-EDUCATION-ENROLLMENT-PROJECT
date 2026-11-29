
package com.academiax.enrollment.service;

import com.academiax.enrollment.client.CourseClient;
import com.academiax.enrollment.client.PaymentClient;
import com.academiax.enrollment.dto.EnrollmentRequest;
import com.academiax.enrollment.entity.Enrollment;
import com.academiax.enrollment.entity.EnrollmentStatus;
import com.academiax.enrollment.exception.EnrollmentException;
import com.academiax.enrollment.repository.EnrollmentRepository;

import feign.FeignException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseClient courseClient;
    private final PaymentClient paymentClient;

    public Enrollment enroll(
            Long studentId,
            String studentUsername,
            EnrollmentRequest request,
            String authorization) {

        // Step 1: Fetch course details
        Map<String, Object> course;

        try {
            course = courseClient.getCourse(
                    request.getCourseId(), authorization);
        } catch (FeignException.NotFound e) {
            throw new EnrollmentException(
                    "Course not found: " + request.getCourseId());
        }

        String courseCode = (String) course.get("code");
        String courseTitle = (String) course.get("title");

        Double price = course.get("price") == null
                ? 0.0
                : ((Number) course.get("price")).doubleValue();

        // Step 2: Reserve a seat
        try {
            courseClient.reserveSeat(
                    request.getCourseId(), authorization);
        } catch (FeignException.Conflict e) {
            throw new EnrollmentException(
                    "Seat reservation failed: course is full or enrollment closed");
        }

        // Step 3: Process payment
        Map<String, Object> paymentResult;

        try {
            paymentResult = paymentClient.processPayment(Map.of(
                    "studentId", studentId,
                    "courseId", request.getCourseId(),
                    "amount", price,
                    "method", request.getPaymentMethod() == null
                            ? "CREDIT_CARD"
                            : request.getPaymentMethod(),
                    "cardLast4", request.getCardLast4() == null
                            ? "0000"
                            : request.getCardLast4()
            ));
        } catch (Exception e) {
            releaseSeatSafely(request.getCourseId(), authorization);

            throw new EnrollmentException(
                    "Payment failed; seat release attempted: "
                            + e.getMessage());
        }

        boolean paymentSuccess =
                "SUCCESS".equals(paymentResult.get("status"));

        Long paymentId = paymentResult.get("id") == null
                ? null
                : ((Number) paymentResult.get("id")).longValue();

        // Step 4: Save enrollment
        Enrollment enrollment = new Enrollment();

        enrollment.setStudentId(studentId);
        enrollment.setStudentUsername(studentUsername);
        enrollment.setCourseId(request.getCourseId());
        enrollment.setCourseCode(courseCode);
        enrollment.setCourseTitle(courseTitle);
        enrollment.setAmountPaid(price);
        enrollment.setEnrollmentDate(LocalDateTime.now());
        enrollment.setPaymentId(paymentId);

        if (paymentSuccess) {
            enrollment.setStatus(EnrollmentStatus.CONFIRMED);
        } else {
            enrollment.setStatus(EnrollmentStatus.PAYMENT_FAILED);
            releaseSeatSafely(request.getCourseId(), authorization);
        }

        return enrollmentRepository.save(enrollment);
    }

    private void releaseSeatSafely(Long courseId, String authorization) {
        try {
            courseClient.releaseSeat(courseId, authorization);
        } catch (Exception e) {
            // Preserve the original failure; log this in production.
            System.err.println(
                    "WARNING: Failed to release seat for course "
                            + courseId + ": " + e.getMessage());
        }
    }

    public List<Enrollment> getByStudent(Long studentId) {
        return enrollmentRepository.findByStudentId(studentId);
    }

    public Enrollment getById(Long id) {
        return enrollmentRepository.findById(id)
                .orElseThrow(() -> new EnrollmentException(
                        "Enrollment not found: " + id));
    }

    public Enrollment cancel(Long id, String authorization) {
        Enrollment enrollment = getById(id);

        if (enrollment.getStatus() == EnrollmentStatus.CONFIRMED) {
            courseClient.releaseSeat(
                    enrollment.getCourseId(), authorization);
        }

        enrollment.setStatus(EnrollmentStatus.CANCELLED);
        return enrollmentRepository.save(enrollment);
    }
}
