package com.flowsense.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AIInsightResponse {

    // Named 'insight' to perfectly match your frontend dashboard component parameters
    private String insight;

}