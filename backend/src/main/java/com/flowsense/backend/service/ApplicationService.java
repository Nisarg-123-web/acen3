package com.flowsense.backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.flowsense.backend.dto.ApplicationAIResponse;
import com.flowsense.backend.entity.Application;
import com.flowsense.backend.ml.MLPredictionService;
import com.flowsense.backend.ml.PredictionRequest;
import com.flowsense.backend.ml.PredictionResponse;
import com.flowsense.backend.repository.ApplicationRepository;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private GeminiAIService geminiAIService;

    @Autowired
    private MLPredictionService mlPredictionService;

    @Autowired
    private ObjectMapper objectMapper;

    /*
     * ===========================================================
     * SAVE LOAN APPLICATION (WITH UPSERT CHECKS)
     * ===========================================================
     */
    public Application saveApplication(Application application) {
        
        // Dynamic Upsert Layer: Check if an email matches to replace intermediate mid-journey records
        if (application.getEmail() != null) {
            List<Application> allApps = applicationRepository.findAll();
            Optional<Application> existingDraft = allApps.stream()
                    .filter(app -> application.getEmail().equalsIgnoreCase(app.getEmail()))
                    .findFirst();

            if (existingDraft.isPresent()) {
                Application existing = existingDraft.get();
                application.setId(existing.getId());
                application.setCreatedAt(existing.getCreatedAt());
            } else {
                application.setCreatedAt(LocalDateTime.now());
            }
        } else {
            application.setCreatedAt(LocalDateTime.now());
        }

        application.setUpdatedAt(LocalDateTime.now());

        if (application.getStatus() == null) {
            application.setStatus("PENDING");
        }

        if (application.getCurrentStep() == null) {
            application.setCurrentStep("APPLICATION_SUBMITTED");
        }

        application.setDecisionSource("FlowSense Decision Engine");

        try {
            /*
             * ===================================================
             * PREPARE DATA FOR GEMINI
             * ===================================================
             */
            Map<String, Object> applicationMap = objectMapper.convertValue(application, Map.class);

            /*
             * ===================================================
             * GEMINI FINAL DECISION
             * ===================================================
             */
            String aiJson = geminiAIService.analyzeLoanApplication(applicationMap);

            System.out.println("\n=========== PARSED JSON ===========");
            System.out.println(aiJson);
            System.out.println("===================================\n");

            ApplicationAIResponse aiResponse = objectMapper.readValue(aiJson, ApplicationAIResponse.class);

            /*
             * ===================================================
             * SAVE GEMINI OUTPUT
             * ===================================================
             */
            application.setPrediction(aiResponse.getPrediction());
            application.setConfidenceScore(aiResponse.getConfidenceScore());
            application.setRiskScore(aiResponse.getRiskScore());
            application.setFraudRisk(aiResponse.getFraudRisk());
            application.setRecommendedLoanAmount(aiResponse.getRecommendedLoanAmount());
            application.setEstimatedEmi(aiResponse.getEstimatedEmi());
            application.setReasoning(aiResponse.getReasoning());

            if (aiResponse.getSuggestions() != null) {
                application.setSuggestions(String.join("\n", aiResponse.getSuggestions()));
            }

            /*
             * ===================================================
             * ML PREDICTION EXECUTION
             * ===================================================
             */
            if ("Approved".equalsIgnoreCase(aiResponse.getPrediction())) {
                application.setMlExecuted(true);

                PredictionRequest request = new PredictionRequest();
                request.setGender(application.getGender());
                request.setMarried(application.getMarried());
                request.setDependents("0");
                request.setEducation(application.getEducation());
                request.setSelf_Employed(application.getEmploymentType());
                request.setApplicantIncome(application.getMonthlyIncome());
                request.setCoapplicantIncome(0.0);
                request.setLoanAmount(application.getLoanAmount());

                request.setLoan_Amount_Term(
                        application.getLoanTenure() == null ? 360.0 : application.getLoanTenure().doubleValue()
                );

                request.setCredit_History(
                        "1".equals(application.getCreditHistory()) ? 1.0 : 0.0
                );

                request.setProperty_Area("Urban");

                try {
                    PredictionResponse prediction = mlPredictionService.predict(request);
                    application.setProbability(prediction.getProbability());
                } catch (Exception e) {
                    e.printStackTrace();
                    application.setProbability(0.0);
                    application.setMlExecuted(false);
                }
            } else {
                application.setProbability(0.0);
                application.setMlExecuted(false);
            }

            // Successfully processed from raw user submission to standard portfolio entity
            application.setStatus("COMPLETED");

        } catch (Exception e) {
            e.printStackTrace();
            application.setPrediction("Rejected");
            application.setConfidenceScore(0.0);
            application.setProbability(0.0);
            application.setRiskScore("High");
            application.setFraudRisk("Unknown");
            application.setRecommendedLoanAmount(0.0);
            application.setEstimatedEmi(0.0);
            application.setReasoning("Unable to analyse application.");
            application.setSuggestions("Retry after some time.");
            application.setDecisionSource("System");
            application.setMlExecuted(false);
            application.setStatus("COMPLETED");
        }

        return applicationRepository.save(application);
    }

    /*
     * ===========================================================
     * GET ALL APPLICATIONS
     * ===========================================================
     */
    public List<Application> getAllApplications() {
        return applicationRepository.findAll();
    }

    /*
     * ===========================================================
     * GET APPLICATION BY ID
     * ===========================================================
     */
    public Application getApplicationById(String id) {
        return applicationRepository.findById(id).orElse(null);
    }

    /*
     * ===========================================================
     * UPDATE APPLICATION
     * ===========================================================
     */
    public Application updateApplication(String id, Application updatedApplication) {
        Application existingApplication = applicationRepository.findById(id).orElse(null);

        if (existingApplication == null) {
            return null;
        }

        updatedApplication.setId(id);
        updatedApplication.setCreatedAt(existingApplication.getCreatedAt());
        updatedApplication.setUpdatedAt(LocalDateTime.now());

        if (updatedApplication.getDecisionSource() == null) {
            updatedApplication.setDecisionSource("Gemini AI");
        }

        return applicationRepository.save(updatedApplication);
    }

    /*
     * ===========================================================
     * DELETE APPLICATION
     * ===========================================================
     */
    public boolean deleteApplication(String id) {
        if (!applicationRepository.existsById(id)) {
            return false;
        }
        applicationRepository.deleteById(id);
        return true;
    }
}