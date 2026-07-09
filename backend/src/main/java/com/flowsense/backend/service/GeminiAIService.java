package com.flowsense.backend.service;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode; 
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class GeminiAIService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public GeminiAIService() {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }

    /*
     * ===========================================================
     * USER ENTRY: SINGLE APPLICATION EVALUATION
     * ===========================================================
     */
    public String analyzeLoanApplication(Map<String, Object> applicationData) {
        try {
            String prompt = buildLoanPrompt(applicationData);
            return callGemini(prompt);
        }
        catch (Exception e) {
            e.printStackTrace();
            return defaultRejectedResponse("Unable to analyse application.");
        }
    }

    /*
     * ===========================================================
     * ADMIN ENTRY: PROBLEM 5 EXECUTIVE INSIGHT ENGINE
     * ===========================================================
     */
    public String generateAdminInsight(Map<String, Object> funnelMetrics) {
        try {
            String prompt = buildAdminInsightPrompt(funnelMetrics);
            return callGemini(prompt);
        }
        catch (Exception e) {
            e.printStackTrace();
            return defaultRejectedResponse("Unable to generate executive analytics.");
        }
    }

    /*
     * ===========================================================
     * BUILD PROMPT (USER CONTEXT)
     * ===========================================================
     */
    private String buildLoanPrompt(Map<String, Object> application) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("""
You are a Senior Credit Risk Officer working for FlowSense Bank.
Your job is to evaluate loan applications. You are the FINAL decision maker.

Analyse all available information including:
• Monthly Income
• Employment Stability
• Credit History
• Loan Amount
• Loan Purpose
• Repayment Capacity
• Financial Stability
• Fraud Indicators
• Overall Banking Risk

=====================================================
DECISION RULES
Approve only when repayment capacity is satisfactory.
Reject risky or suspicious applications.
Never approve fraudulent applications.
Recommend an appropriate loan amount.
Estimate EMI.
Provide confidence score.

=====================================================
IMPORTANT
Return ONLY VALID JSON. Do NOT return markdown.
Do NOT write explanations before JSON. Do NOT write explanations after JSON.
All monetary values are in Indian Rupees (INR). Always use the ₹ symbol for money — never use $ or USD.
Keep your reasoning and suggestion explanations dense, crisp, and under 60 words total to prevent text truncation errors.

Return EXACTLY this structure:
{
  "prediction":"Approved",
  "confidenceScore":92,
  "riskScore":"Low",
  "fraudRisk":"Low",
  "recommendedLoanAmount":450000,
  "estimatedEmi":12345,
  "reasoning":"Explain your decision concisely here.",
  "suggestions":[
      "Short tactical suggestion 1",
      "Short tactical suggestion 2"
  ]
}

=====================================================
APPLICATION DATA
""");

        application.forEach((key, value) ->
                prompt.append(key).append(" : ").append(value).append("\n")
        );

        return prompt.toString();
    }

    /*
     * ===========================================================
     * BUILD PROMPT (ADMIN INSIGHT CONTEXT)
     * ===========================================================
     */
    private String buildAdminInsightPrompt(Map<String, Object> metrics) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("""
You are a Senior Product Analytics & Credit Risk Officer at FlowSense Bank.

Your task is to provide an executive breakdown regarding platform digital onboarding bottlenecks (Problem 5: Customers Are Leaving Midway).
Analyze the aggregate application trends, drop-off layers, funnel distributions, and recent metrics provided below. Identify precise platform layout friction points or risk mismatch flags explaining why users drop off at critical stages (like APPLICATION_SUBMITTED) and outline targeted optimization improvements.

=====================================================
ANALYTICS & COMPLIANCE RULES
- Focus insights on application drop-off root causes (e.g., self-employed verification barriers, income-to-loan multi-million disparities, document fatigue).
- All monetary values are in Indian Rupees (INR). Always use the ₹ symbol for money — never use $ or USD.
- Keep descriptions and optimization suggestions highly concise and objective to prevent truncation.

=====================================================
IMPORTANT
Return ONLY VALID JSON. Do NOT return markdown code blocks.
Return EXACTLY this structure:
{
  "prediction":"Rejected",
  "confidenceScore":0,
  "riskScore":"High",
  "fraudRisk":"Undetermined",
  "recommendedLoanAmount":0,
  "estimatedEmi":0,
  "reasoning":"Provide a high-impact, direct analytical summary explaining the behavioral and platform friction causes driving customer abandonment.",
  "suggestions":[
      "Actionable dashboard optimization strategy 1",
      "Actionable dashboard optimization strategy 2",
      "Actionable dashboard optimization strategy 3"
  ]
}

=====================================================
PLATFORM FUNNEL METRICS & CONTEXT
""");

        metrics.forEach((key, value) ->
                prompt.append(key).append(" : ").append(value).append("\n")
        );

        return prompt.toString();
    }

    /*
     * ===========================================================
     * CALL GEMINI
     * ===========================================================
     */
    private String callGemini(String prompt) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            String request = buildRequest(prompt);
            HttpEntity<String> entity = new HttpEntity<>(request, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    apiUrl + "?key=" + apiKey,
                    HttpMethod.POST,
                    entity,
                    String.class
            );

            return extractText(response.getBody());
        }
        catch (Exception e) {
            e.printStackTrace();
            return defaultRejectedResponse("Gemini API unavailable.");
        }
    }

    /*
     * ===========================================================
     * BUILD REQUEST
     * ===========================================================
     */
    private String buildRequest(String prompt) {
        return """
        {
          "contents":[
            {
              "parts":[
                {
                  "text": %s
                }
              ]
            }
          ],
          "generationConfig":{
            "responseMimeType": "application/json",
            "temperature":0.1,
            "topP":0.8,
            "topK":40,
            "maxOutputTokens":4096
          }
        }
        """.formatted(escapeJson(prompt));
    }

    /*
     * ===========================================================
     * ESCAPE JSON
     * ===========================================================
     */
    private String escapeJson(String text) {
        try {
            return objectMapper.writeValueAsString(text);
        }
        catch (Exception e) {
            return "\"\"";
        }
    }

    /*
     * ===========================================================
     * EXTRACT GEMINI RESPONSE
     * ===========================================================
     */
    private String extractText(String responseBody) {
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode candidates = root.path("candidates");

            if (!candidates.isArray() || candidates.isEmpty()) {
                return defaultRejectedResponse("No response generated by Gemini.");
            }

            JsonNode content = candidates.get(0).path("content");
            JsonNode parts = content.path("parts");

            if (!parts.isArray() || parts.isEmpty()) {
                return defaultRejectedResponse("Invalid Gemini response.");
            }

            String text = parts.get(0).path("text").asText();

            text = cleanResponse(text);

            System.out.println("\n========== GEMINI RAW RESPONSE ==========");
            System.out.println(text);
            System.out.println("=========================================\n");

            validateJson(text);
            return text;
        }
        catch (Exception e) {
            e.printStackTrace();
            return defaultRejectedResponse("Unable to parse Gemini response.");
        }
    }

    /*
     * ===========================================================
     * CLEAN & SANITIZE RESPONSE
     * ===========================================================
     */
    private String cleanResponse(String text) {
        if (text == null) {
            return "";
        }

        text = text
                .replace("```json", "")
                .replace("```JSON", "")
                .replace("```", "")
                .trim();

        int start = text.indexOf('{');
        int end = text.lastIndexOf('}');

        if (start >= 0 && end > start) {
            text = text.substring(start, end + 1);
        }

        text = text.replaceAll("(?<!\\\\)\\\\n", "\\\\\\\\n");

        return text.trim();
    }

    /*
     * ===========================================================
     * VALIDATE DTO
     * ===========================================================
     */
    private void validateJson(String json) throws Exception {
        objectMapper.readValue(
                json,
                com.flowsense.backend.dto.ApplicationAIResponse.class
        );
    }

    /*
     * ===========================================================
     * DEFAULT REJECTED RESPONSE
     * ===========================================================
     */
    private String defaultRejectedResponse(String reasoning) {
        return """
        {
          "prediction":"Rejected",
          "confidenceScore":0,
          "riskScore":"High",
          "fraudRisk":"Unknown",
          "recommendedLoanAmount":0,
          "estimatedEmi":0,
          "reasoning":"%s",
          "suggestions":[
            "Please verify your details.",
            "Retry after some time."
          ]
        }
        """.formatted(reasoning);
    }
}