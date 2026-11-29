
package com.academiax.enrollment.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;

import java.util.Map;

@FeignClient(name = "COURSE-SERVICE")
public interface CourseClient {

    @GetMapping("/api/courses/{id}")
    Map<String, Object> getCourse(
            @PathVariable("id") Long id,
            @RequestHeader("Authorization") String authorization
    );

    @PostMapping("/api/courses/{id}/reserve-seat")
    Map<String, Object> reserveSeat(
            @PathVariable("id") Long id,
            @RequestHeader("Authorization") String authorization
    );

    @PostMapping("/api/courses/{id}/release-seat")
    Map<String, Object> releaseSeat(
            @PathVariable("id") Long id,
            @RequestHeader("Authorization") String authorization
    );
}
