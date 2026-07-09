package com.flowsense.backend.ml;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

/**
 * Request payload for the ML service. Field JSON names are pinned with
 * @JsonProperty to exactly match the FastAPI/pandas column names — otherwise
 * Jackson lowercases the first letter (Self_Employed -> self_Employed) and the
 * pydantic model rejects the body, causing the probability to default to 0.0.
 */
@Data
public class PredictionRequest {

    @JsonProperty("Gender")
    private String Gender;

    @JsonProperty("Married")
    private String Married;

    @JsonProperty("Dependents")
    private String Dependents;

    @JsonProperty("Education")
    private String Education;

    @JsonProperty("Self_Employed")
    private String Self_Employed;

    @JsonProperty("ApplicantIncome")
    private Double ApplicantIncome;

    @JsonProperty("CoapplicantIncome")
    private Double CoapplicantIncome;

    @JsonProperty("LoanAmount")
    private Double LoanAmount;

    @JsonProperty("Loan_Amount_Term")
    private Double Loan_Amount_Term;

    @JsonProperty("Credit_History")
    private Double Credit_History;

    @JsonProperty("Property_Area")
    private String Property_Area;

}
