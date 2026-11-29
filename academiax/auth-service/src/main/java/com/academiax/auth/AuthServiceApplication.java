package com.academiax.auth;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import com.academiax.auth.entity.Role;
import com.academiax.auth.entity.User;
import com.academiax.auth.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;

@EnableDiscoveryClient
@SpringBootApplication
public class AuthServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(AuthServiceApplication.class, args);
    }

    // Seeds a couple of demo accounts so the app is usable immediately
    @Bean
    CommandLineRunner seedUsers(UserRepository repo, PasswordEncoder encoder) {
        return args -> {
            if (repo.count() == 0) {
                User admin = new User();
                admin.setUsername("Rajiv");
                admin.setPassword(encoder.encode("Rajiv@01060"));
                admin.setEmail("rajiv@academiax.edu");
                admin.setFullName("Rajiv");
                admin.setRole(Role.ADMIN);
                repo.save(admin);

                User student = new User();
                student.setUsername("student1");
                student.setPassword(encoder.encode("password123"));
                student.setEmail("student1@academiax.edu");
                student.setFullName("Ava Martinez");
                student.setRole(Role.STUDENT);
                repo.save(student);

                User instructor = new User();
                instructor.setUsername("instructor1");
                instructor.setPassword(encoder.encode("password123"));
                instructor.setEmail("instructor1@academiax.edu");
                instructor.setFullName("Dr. Alan Brooks");
                instructor.setRole(Role.INSTRUCTOR);
                repo.save(instructor);
            }
        };
    }
}
