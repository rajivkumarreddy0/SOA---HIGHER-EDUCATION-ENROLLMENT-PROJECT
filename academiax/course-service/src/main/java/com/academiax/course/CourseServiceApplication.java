package com.academiax.course;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.context.annotation.Bean;
import com.academiax.course.entity.Course;
import com.academiax.course.repository.CourseRepository;

import java.time.LocalDate;

@EnableDiscoveryClient
@SpringBootApplication
public class CourseServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(CourseServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedCourses(CourseRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                repo.save(build("CS101", "Introduction to Computer Science", "Dr. Alan Brooks",
                        "Foundations of programming, algorithms and computational thinking.",
                        40, 349.00, LocalDate.now().plusDays(21), "Fall 2026"));
                repo.save(build("MATH201", "Calculus II", "Dr. Elena Fischer",
                        "Integral calculus, sequences, series and applications.",
                        35, 299.00, LocalDate.now().plusDays(14), "Fall 2026"));
                repo.save(build("BUS150", "Principles of Marketing", "Prof. Sarah Kim",
                        "Core marketing concepts, consumer behavior and digital strategy.",
                        50, 279.00, LocalDate.now().plusDays(30), "Fall 2026"));
                repo.save(build("PHY220", "Modern Physics", "Dr. Rajiv Menon",
                        "Relativity, quantum mechanics and modern experimental physics.",
                        25, 389.00, LocalDate.now().plusDays(10), "Fall 2026"));
                repo.save(build("ART110", "Digital Design Fundamentals", "Prof. Maria Gonzalez",
                        "UI/UX foundations, color theory and design systems.",
                        30, 259.00, LocalDate.now().plusDays(18), "Fall 2026"));
                repo.save(build("DS310", "Data Structures & Algorithms", "Dr. Alan Brooks",
                        "Advanced data structures, complexity analysis and problem solving.",
                        3, 399.00, LocalDate.now().plusDays(5), "Fall 2026"));
            }
        };
    }

    private Course build(String code, String title, String instructor, String desc,
                          int capacity, double price, LocalDate deadline, String semester) {
        Course c = new Course();
        c.setCode(code);
        c.setTitle(title);
        c.setInstructor(instructor);
        c.setDescription(desc);
        c.setCapacity(capacity);
        c.setEnrolledCount(0);
        c.setPrice(price);
        c.setEnrollmentDeadline(deadline);
        c.setSemester(semester);
        return c;
    }
}
