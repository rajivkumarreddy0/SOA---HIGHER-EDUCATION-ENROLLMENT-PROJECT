package com.academiax.course.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.time.LocalDate;

@Data
public class CourseRequest {
    @NotBlank
    private String code;
    @NotBlank
    private String title;
    private String instructor;
    private String description;
    @NotNull @Positive
    private Integer capacity;
    private Double price;
    @NotNull
    private LocalDate enrollmentDeadline;
    private String semester;
}
