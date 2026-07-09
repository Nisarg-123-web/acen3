package com.flowsense.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import java.util.List;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .cors(Customizer.withDefaults())
            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )
            .authorizeHttpRequests(auth -> auth

                /*
                 * ===========================================
                 * PUBLIC ENDPOINTS
                 * ===========================================
                 */
                .requestMatchers("/api/auth/**").permitAll()

                /*
                 * ===========================================
                 * AI ENDPOINTS
                 * ===========================================
                 */
                .requestMatchers("/api/ai/**").hasAnyRole("USER", "ADMIN")
                
                // FIXED: Prepended /api prefix to align with API_BASE_URL context from dashboardService.js
                .requestMatchers("/api/ai-insights", "/api/ai-insights/**").hasRole("ADMIN")

                /*
                 * ===========================================
                 * APPLICATIONS
                 * ===========================================
                 */
                .requestMatchers(HttpMethod.POST, "/api/applications", "/api/applications/**")
                .hasAnyRole("USER", "ADMIN")

                .requestMatchers(HttpMethod.GET, "/api/applications", "/api/applications/**")
                .hasRole("ADMIN")

                /*
                 * ===========================================
                 * JOURNEY EVENTS
                 * ===========================================
                 */
                .requestMatchers(HttpMethod.POST, "/api/events", "/api/events/**")
                .hasAnyRole("USER", "ADMIN")

                .requestMatchers(HttpMethod.GET, "/api/events", "/api/events/**")
                .hasRole("ADMIN")

                /*
                 * ===========================================
                 * DASHBOARD & ANALYTICS
                 * ===========================================
                 */
                .requestMatchers("/api/dashboard/**").hasRole("ADMIN")
                .requestMatchers("/api/analytics/**").hasRole("ADMIN")

                /*
                 * ===========================================
                 * ADMIN APIs
                 * ===========================================
                 */
                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                /*
                 * ===========================================
                 * EVERYTHING ELSE
                 * ===========================================
                 */
                .anyRequest().authenticated()
            )
            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}