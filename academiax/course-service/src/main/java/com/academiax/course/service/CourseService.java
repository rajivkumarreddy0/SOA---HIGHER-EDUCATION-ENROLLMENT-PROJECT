package com.academiax.course.service;

import com.academiax.course.dto.CourseRequest;
import com.academiax.course.entity.Course;
import com.academiax.course.exception.CourseNotFoundException;
import com.academiax.course.exception.EnrollmentClosedException;
import com.academiax.course.exception.SeatUnavailableException;
import com.academiax.course.repository.CourseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;

    public List<Course> listAll() {
        return courseRepository.findAll();
    }

    public Course getById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new CourseNotFoundException("Course not found: " + id));
    }

    public Course create(CourseRequest request) {
        Course c = new Course();
        applyRequest(c, request);
        c.setEnrolledCount(0);
        return courseRepository.save(c);
    }

    public Course update(Long id, CourseRequest request) {
        Course c = getById(id);
        applyRequest(c, request);
        return courseRepository.save(c);
    }

    public void delete(Long id) {
        Course c = getById(id);
        courseRepository.delete(c);
    }

    private void applyRequest(Course c, CourseRequest request) {
        c.setCode(request.getCode());
        c.setTitle(request.getTitle());
        c.setInstructor(request.getInstructor());
        c.setDescription(request.getDescription());
        c.setCapacity(request.getCapacity());
        c.setPrice(request.getPrice());
        c.setEnrollmentDeadline(request.getEnrollmentDeadline());
        c.setSemester(request.getSemester());
    }

    /**
     * Atomically reserves one seat for a course. Called by enrollment-service
     * BEFORE payment is processed, using a pessimistic DB lock so concurrent
     * enrollment requests can never over-allocate seats (booking collisions).
     */
    @Transactional
    public Course reserveSeat(Long courseId) {
        Course c = courseRepository.findByIdForUpdate(courseId)
                .orElseThrow(() -> new CourseNotFoundException("Course not found: " + courseId));

        if (c.getEnrollmentDeadline() != null && LocalDate.now().isAfter(c.getEnrollmentDeadline())) {
            throw new EnrollmentClosedException("Enrollment deadline has passed for course " + c.getCode());
        }
        if (c.seatsAvailable() <= 0) {
            throw new SeatUnavailableException("No seats available for course " + c.getCode());
        }
        c.setEnrolledCount(c.getEnrolledCount() + 1);
        return courseRepository.save(c);
    }

    /**
     * Releases a previously reserved seat, used for compensating rollback
     * if payment fails after a seat was tentatively held.
     */
    @Transactional
    public Course releaseSeat(Long courseId) {
        Course c = courseRepository.findByIdForUpdate(courseId)
                .orElseThrow(() -> new CourseNotFoundException("Course not found: " + courseId));
        if (c.getEnrolledCount() > 0) {
            c.setEnrolledCount(c.getEnrolledCount() - 1);
        }
        return courseRepository.save(c);
    }
}
