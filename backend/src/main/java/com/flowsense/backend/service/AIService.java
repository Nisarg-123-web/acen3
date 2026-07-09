package com.flowsense.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AIService {

    private final GeminiAIService geminiAIService;

    public String analyzeApplication(Map<String, Object> applicationData) {

        return geminiAIService.analyzeLoanApplication(applicationData);

    }

}