package com.academiax.course.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "courses")
@Data
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String code;

    @Column(nullable = false)
    private String title;

    private String instructor;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private Integer capacity;

    @Column(nullable = false)
    private Integer enrolledCount = 0;

    private Double price;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate enrollmentDeadline;

    private String semester;

    @Version
    private Long version; // optimistic locking to prevent seat over-allocation races

    public int seatsAvailable() {
        return capacity - enrolledCount;
    }
}
