
package com.academiax.enrollment.controller;

import com.academiax.enrollment.dto.EnrollmentRequest;
import com.academiax.enrollment.entity.Enrollment;
import com.academiax.enrollment.service.EnrollmentService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/enrollments")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    @PostMapping
    public ResponseEntity<Enrollment> enroll(
            @Valid @RequestBody EnrollmentRequest request,
            HttpServletRequest httpRequest,
            @RequestHeader("Authorization") String authorization) {

        Object userIdAttribute = httpRequest.getAttribute("userId");
        Object usernameAttribute = httpRequest.getAttribute("username");

        if (!(userIdAttribute instanceof Number)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Missing or invalid userId in authentication context");
        }

        if (!(usernameAttribute instanceof String)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Missing username in authentication context");
        }

        Long studentId = ((Number) userIdAttribute).longValue();
        String username = (String) usernameAttribute;

        Enrollment enrollment = enrollmentService.enroll(
                studentId,
                username,
                request,
                authorization);

        return ResponseEntity.status(HttpStatus.CREATED).body(enrollment);
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Enrollment>> getByStudent(
            @PathVariable Long studentId) {

        return ResponseEntity.ok(
                enrollmentService.getByStudent(studentId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Enrollment> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                enrollmentService.getById(id));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<Enrollment> cancel(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authorization) {

        return ResponseEntity.ok(
                enrollmentService.cancel(id, authorization));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(
                Map.of(
                        "status", "UP",
                        "service", "ENROLLMENT-SERVICE"));
    }
}
