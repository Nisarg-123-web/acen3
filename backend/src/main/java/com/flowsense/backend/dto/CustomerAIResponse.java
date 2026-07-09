package com.flowsense.backend.dto;

import java.util.List;

import lombok.Data;

@Data
public class CustomerAIResponse {

    private String dropReason;

    private String customerMessage;

    private String adminAnalysis;

    private String resumeStep;

    private Integer confidence;

    private String riskLevel;

    private List<String> recommendations;

}