
package com.academiax.course.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    @Autowired
    private JwtValidator jwtValidator;

    private final ObjectMapper mapper = new ObjectMapper();

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();
        String method = request.getMethod();

        // Public health and course catalog endpoints
        if (path.startsWith("/actuator")
                || (path.equals("/api/courses")
                    && "GET".equals(method))
                || (path.matches("/api/courses/\\d+")
                    && "GET".equals(method))) {

            filterChain.doFilter(request, response);
            return;
        }

        String header = request.getHeader("Authorization");

        // Diagnostic output: never log the token itself
        System.out.println(
                "[Course JWT Debug] method=" + method
                + ", path=" + path
                + ", headerPresent=" + (header != null)
                + ", bearerPrefix="
                + (header != null && header.startsWith("Bearer "))
        );

        if (header == null || !header.startsWith("Bearer ")) {
            unauthorized(response, "Missing or invalid Authorization header");
            return;
        }

        try {
            String token = header.substring(7).trim();

            if (token.isEmpty()) {
                unauthorized(response, "Missing or invalid Authorization header");
                return;
            }

            Claims claims = jwtValidator.validateAndExtract(token);

            String username = claims.getSubject();
            String role = claims.get("role", String.class);

            if (username == null || role == null) {
                unauthorized(response, "Invalid token claims");
                return;
            }

            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            username,
                            null,
                            List.of(
                                    new SimpleGrantedAuthority("ROLE_" + role)
                            )
                    );

            SecurityContextHolder.getContext()
                    .setAuthentication(authentication);

            request.setAttribute("userId", claims.get("userId"));
            request.setAttribute("username", username);
            request.setAttribute("role", role);

            filterChain.doFilter(request, response);

        } catch (Exception e) {
            SecurityContextHolder.clearContext();
            unauthorized(response, "Invalid or expired token");
        }
    }

    private void unauthorized(
            HttpServletResponse response,
            String message) throws IOException {

        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);

        response.getWriter().write(
                mapper.writeValueAsString(Map.of("error", message))
        );
    }
}
