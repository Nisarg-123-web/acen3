package com.flowsense.backend.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.flowsense.backend.dto.AIInsightRequest;
import com.flowsense.backend.dto.AIInsightResponse;
import com.flowsense.backend.service.GeminiAIService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173") // FIXED: Added to stop CORS policy blocking
public class AIInsightController {

    private final GeminiAIService geminiAIService;

    @PostMapping("/ai-insights")
    public AIInsightResponse generateInsight(@RequestBody AIInsightRequest request) {
        
        // 1. Build the analytics map from the incoming request payload
        Map<String, Object> analyticsData = Map.of(
            "approvalRate", request.getApprovalRate(),
            "dropRate", request.getDropRate(),
            "highestDropStep", request.getHighestDropStep(),
            "averageIncome", request.getAverageIncome(),
            "averageLoan", request.getAverageLoan(),
            "bestEmployment", request.getBestEmployment(),
            "averageProbability", request.getAverageProbability()
        );

        // 2. Pass the map to your newly configured admin insight service
        String insight = geminiAIService.generateAdminInsight(analyticsData);

        // 3. Return the response back cleanly to the dashboard UI
        return new AIInsightResponse(insight);
    }
}