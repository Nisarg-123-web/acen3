package com.flowsense.backend.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.flowsense.backend.service.GeminiAIService;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AIController {

    @Autowired
    private GeminiAIService geminiAIService;

    /*
     * ===========================================================
     * DIRECT GEMINI ANALYSIS
     * ===========================================================
     */

    @PostMapping("/analyze")
    public ResponseEntity<?> analyzeLoanApplication(

            @RequestBody Map<String, Object> applicationData) {

        try {

            String response =
                    geminiAIService.analyzeLoanApplication(
                            applicationData
                    );

            return ResponseEntity.ok(

                    Map.of(

                            "success", true,

                            "decision", response

                    )

            );

        }

        catch (Exception e) {

            return ResponseEntity.internalServerError()

                    .body(

                            Map.of(

                                    "success", false,

                                    "message", e.getMessage()

                            )

                    );

        }

    }

}