package com.flowsense.backend.service;

import com.flowsense.backend.config.JwtService;
import com.flowsense.backend.dto.AuthResponse;
import com.flowsense.backend.dto.LoginRequest;
import com.flowsense.backend.dto.RegisterRequest;
import com.flowsense.backend.model.User;
import com.flowsense.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder;

    private final JwtService jwtService;

    /*
     * ===========================================================
     * REGISTER
     * ===========================================================
     */

    public AuthResponse register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {

            return AuthResponse.builder()
                    .success(false)
                    .message("Email already registered.")
                    .build();

        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role("USER")
                .build();

        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail());

        return AuthResponse.builder()
                .success(true)
                .message("Registration successful.")
                .token(token)
                .fullName(user.getFullName())
                .role(user.getRole())
                .build();

    }

    /*
     * ===========================================================
     * LOGIN
     * ===========================================================
     */

    public AuthResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElse(null);

        if (user == null) {

            return AuthResponse.builder()
                    .success(false)
                    .message("User not found.")
                    .build();

        }

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            return AuthResponse.builder()
                    .success(false)
                    .message("Invalid password.")
                    .build();

        }

        String token = jwtService.generateToken(user.getEmail());

        return AuthResponse.builder()
                .success(true)
                .message("Login successful.")
                .token(token)
                .fullName(user.getFullName())
                .role(user.getRole())
                .build();

    }

}