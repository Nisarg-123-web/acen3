package com.flowsense.backend.dto;

import lombok.Data;

@Data
public class AIInsightRequest {

    private Double approvalRate;

    private Double dropRate;

    private String highestDropStep;

    private Double averageIncome;

    private Double averageLoan;

    private String bestEmployment;

    private Double averageProbability;

}