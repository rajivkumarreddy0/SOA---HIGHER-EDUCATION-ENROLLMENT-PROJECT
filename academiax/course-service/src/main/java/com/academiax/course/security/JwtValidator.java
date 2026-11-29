package com.academiax.course.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;

/**
 * Validates JWTs issued by auth-service. Every downstream microservice
 * shares the same signing secret so tokens can be verified independently
 * without a round trip back to auth-service.
 */
@Component
public class JwtValidator {

    @Value("${jwt.secret:AcademiaXDigitalLearningSuperSecretSigningKeyForJWT2024ChangeInProd}")
    private String secret;

    private SecretKey key() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }

    public Claims validateAndExtract(String token) {
        return Jwts.parserBuilder().setSigningKey(key()).build()
                .parseClaimsJws(token).getBody();
    }
}
