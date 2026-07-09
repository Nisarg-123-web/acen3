package com.flowsense.backend.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationAIResponse {

    /*
     * ==========================================================
     * GEMINI FINAL DECISION
     * ==========================================================
     */

    // Approved / Rejected
    private String prediction;

    /*
     * ==========================================================
     * GEMINI CONFIDENCE
     * ==========================================================
     */

    // Confidence in decision (0-100)
    private Double confidenceScore;

    /*
     * ==========================================================
     * RISK ANALYSIS
     * ==========================================================
     */

    // Low / Medium / High
    private String riskScore;

    // Low / Medium / High
    private String fraudRisk;

    /*
     * ==========================================================
     * LOAN RECOMMENDATION
     * ==========================================================
     */

    private Double recommendedLoanAmount;

    private Double estimatedEmi;

    /*
     * ==========================================================
     * AI EXPLANATION
     * ==========================================================
     */

    private String reasoning;

    /*
     * ==========================================================
     * IMPROVEMENT SUGGESTIONS
     * ==========================================================
     */

    private List<String> suggestions;

}