package com.flowsense.backend.dto;

import lombok.Data;

@Data
public class CustomerAIRequest {

    private String fullName;

    private String employmentType;

    private Double monthlyIncome;

    private Double loanAmount;

    private String loanPurpose;

    private Integer loanTenure;

    private Integer currentStep;

    private String currentStepName;

    private Double approvalProbability;

    private String prediction;

    private String customerEvent;

    private Integer timeSpentSeconds;

    private Integer validationErrors;

    private Integer backClicks;

    private Integer fieldChanges;

}