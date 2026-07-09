package com.flowsense.backend.entity;

import java.time.LocalDateTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "applications")
public class Application {

    @Id
    private String id;

    /*
     * ==========================================
     * PERSONAL DETAILS
     * ==========================================
     */

    private String fullName;

    private String email;

    private String phone;

    /*
     * ==========================================
     * PROFILE
     * ==========================================
     */

    private String gender;

    private String married;

    private String education;

    private String creditHistory;

    /*
     * ==========================================
     * EMPLOYMENT
     * ==========================================
     */

    private String employmentType;

    private Double monthlyIncome;

    /*
     * ==========================================
     * LOAN DETAILS
     * ==========================================
     */

    private Double loanAmount;

    private String loanPurpose;

    private Integer loanTenure;

    /*
     * ==========================================
     * APPLICATION STATUS
     * ==========================================
     */

    private String status = "PENDING";

    private String currentStep;

    private LocalDateTime createdAt;

    /*
     * ==========================================
     * GEMINI DECISION
     * ==========================================
     */

    // Approved / Rejected
    private String prediction;

    // ML Probability (only when Gemini approves)
    private Double probability;

    private String riskScore;

    private String fraudRisk;

    private Double recommendedLoanAmount;

    private Double estimatedEmi;

    private String reasoning;

    /*
     * Suggestions stored as a single text block.
     */
    private String suggestions;
    /*
 * ==========================================
 * AI AUDIT INFORMATION
 * ==========================================
 */

// Gemini confidence score
private Double confidenceScore;

// Who made the final decision
private String decisionSource;

// Whether ML model was executed
private Boolean mlExecuted;

// Last updated timestamp
private LocalDateTime updatedAt;

}