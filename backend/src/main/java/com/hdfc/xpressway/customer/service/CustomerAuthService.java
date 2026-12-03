package com.hdfc.xpressway.customer.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hdfc.xpressway.customer.config.CustomerUnauthorizedException;
import com.hdfc.xpressway.customer.dto.CustomerAuthPayload;
import com.hdfc.xpressway.customer.dto.CustomerRegistrationInput;
import com.hdfc.xpressway.customer.model.Customer;
import com.hdfc.xpressway.customer.repository.CustomerRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import javax.crypto.Mac;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomerAuthService {

    private static final String HMAC_ALGORITHM = "HmacSHA256";
    private static final String JWT_HEADER = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";
    private static final String PBKDF2_ALGORITHM = "PBKDF2WithHmacSHA256";
    private static final int PBKDF2_ITERATIONS = 120_000;
    private static final int PBKDF2_KEY_BITS = 256;
    private static final int SALT_BYTES = 16;

    private final CustomerRepository repository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${app.customer.secret:hdfc-xpressway-customer-secret-key-change-in-prod}")
    private String secret;

    @Value("${app.customer.token-ttl-seconds:2592000}")
    private long tokenTtlSeconds;

    public CustomerAuthService(CustomerRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public CustomerAuthPayload register(CustomerRegistrationInput input) {
        String email = normalizeEmail(input.email());
        if (repository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("An account with this email already exists");
        }
        Customer customer = new Customer();
        customer.setFullName(input.fullName().trim());
        customer.setEmail(email);
        customer.setMobile(input.mobile().trim());
        customer.setPasswordHash(hashPassword(input.password()));
        Customer saved = repository.save(customer);
        return toPayload(saved);
    }

    @Transactional(readOnly = true)
    public CustomerAuthPayload login(String email, String password) {
        String normalizedEmail = normalizeEmail(email);
        Customer customer = repository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new CustomerUnauthorizedException("Invalid email or password"));
        if (!verifyPassword(password == null ? "" : password, customer.getPasswordHash())) {
            throw new CustomerUnauthorizedException("Invalid email or password");
        }
        return toPayload(customer);
    }

    @Transactional(readOnly = true)
    public Optional<Customer> findCurrentCustomer(String rawToken) {
        String token = extractToken(rawToken);
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        try {
            String email = verifyToken(token);
            return repository.findByEmailIgnoreCase(email);
        } catch (CustomerUnauthorizedException ex) {
            return Optional.empty();
        }
    }

    public Optional<String> resolveOptionalEmail(String rawToken) {
        return findCurrentCustomer(rawToken).map(Customer::getEmail);
    }

    public Customer requireCustomer(String rawToken) {
        return findCurrentCustomer(rawToken)
                .orElseThrow(() -> new CustomerUnauthorizedException("Customer authentication required"));
    }

    public String requireEmail(String rawToken) {
        return requireCustomer(rawToken).getEmail();
    }

    private CustomerAuthPayload toPayload(Customer customer) {
        return new CustomerAuthPayload(
                createToken(customer.getEmail()),
                customer,
                tokenTtlSeconds);
    }

    private String createToken(String email) {
        long issuedAt = Instant.now().getEpochSecond();
        long expiresAt = issuedAt + tokenTtlSeconds;
        Map<String, Object> claims = new LinkedHashMap<>();
        claims.put("sub", normalizeEmail(email));
        claims.put("iat", issuedAt);
        claims.put("exp", expiresAt);
        try {
            String encodedHeader = base64Url(JWT_HEADER.getBytes(StandardCharsets.UTF_8));
            String encodedPayload = base64Url(objectMapper.writeValueAsBytes(claims));
            String signingInput = encodedHeader + "." + encodedPayload;
            String signature = base64Url(sign(signingInput));
            return signingInput + "." + signature;
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to create customer token", ex);
        }
    }

    private String verifyToken(String token) {
        String[] parts = token.split("\\.", -1);
        if (parts.length != 3) {
            throw new CustomerUnauthorizedException("Malformed customer token");
        }
        String signingInput = parts[0] + "." + parts[1];
        byte[] expectedSignature = sign(signingInput);
        byte[] providedSignature;
        try {
            providedSignature = Base64.getUrlDecoder().decode(parts[2]);
        } catch (IllegalArgumentException ex) {
            throw new CustomerUnauthorizedException("Malformed customer token");
        }
        if (!MessageDigest.isEqual(expectedSignature, providedSignature)) {
            throw new CustomerUnauthorizedException("Invalid customer token signature");
        }
        try {
            JsonNode payload = objectMapper.readTree(Base64.getUrlDecoder().decode(parts[1]));
            long expiresAt = payload.path("exp").asLong(0);
            if (expiresAt <= Instant.now().getEpochSecond()) {
                throw new CustomerUnauthorizedException("Customer session expired");
            }
            String subject = payload.path("sub").asText("");
            if (subject.isBlank()) {
                throw new CustomerUnauthorizedException("Invalid customer token subject");
            }
            return normalizeEmail(subject);
        } catch (CustomerUnauthorizedException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new CustomerUnauthorizedException("Malformed customer token");
        }
    }

    private String hashPassword(String rawPassword) {
        byte[] salt = new byte[SALT_BYTES];
        secureRandom.nextBytes(salt);
        byte[] derived = deriveKey(rawPassword, salt, PBKDF2_ITERATIONS);
        return PBKDF2_ITERATIONS
                + ":" + Base64.getEncoder().encodeToString(salt)
                + ":" + Base64.getEncoder().encodeToString(derived);
    }

    private boolean verifyPassword(String rawPassword, String storedHash) {
        if (storedHash == null || storedHash.isBlank()) {
            return false;
        }
        String[] parts = storedHash.split(":", -1);
        if (parts.length != 3) {
            return false;
        }
        try {
            int iterations = Integer.parseInt(parts[0]);
            byte[] salt = Base64.getDecoder().decode(parts[1]);
            byte[] expected = Base64.getDecoder().decode(parts[2]);
            byte[] actual = deriveKey(rawPassword, salt, iterations);
            return MessageDigest.isEqual(expected, actual);
        } catch (IllegalArgumentException ex) {
            return false;
        }
    }

    private byte[] deriveKey(String password, byte[] salt, int iterations) {
        PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, iterations, PBKDF2_KEY_BITS);
        try {
            SecretKeyFactory factory = SecretKeyFactory.getInstance(PBKDF2_ALGORITHM);
            return factory.generateSecret(spec).getEncoded();
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to secure customer password", ex);
        } finally {
            spec.clearPassword();
        }
    }

    private byte[] sign(String signingInput) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), HMAC_ALGORITHM));
            return mac.doFinal(signingInput.getBytes(StandardCharsets.UTF_8));
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to sign customer token", ex);
        }
    }

    private String base64Url(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String extractToken(String rawAuthorization) {
        if (rawAuthorization == null) {
            return null;
        }
        String value = rawAuthorization.trim();
        if (value.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return value.substring(7).trim();
        }
        return value;
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
