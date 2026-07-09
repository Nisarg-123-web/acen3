package com.flowsense.backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.flowsense.backend.entity.JourneyEvent;
import com.flowsense.backend.repository.JourneyEventRepository;

@Service
public class JourneyEventService {

    @Autowired
    private JourneyEventRepository repository;

    public JourneyEvent saveEvent(JourneyEvent event) {
        event.setEventTime(LocalDateTime.now());

        // Trigger Clustered Early-Warning Analysis Engine on real-time metadata snapshots
        if (event.getMetaData() != null) {
            analyzeClusteredDropouts(event);
        }

        return repository.save(event);
    }

    public List<JourneyEvent> getAllEvents() {
        return repository.findAll();
    }

    /**
     * Scans historical events to find patterns where multiple users abandoned the pipeline
     * with matching criteria, warning the administrator of drop-out clusters.
     */
    private void analyzeClusteredDropouts(JourneyEvent currentEvent) {
        Map<String, Object> data = currentEvent.getMetaData();
        
        // 1. Check for Loan Amount Cluster Drops (e.g., Targetting the ₹50,000 threshold pattern)
        if (data.containsKey("loanAmount") && data.get("loanAmount") != null) {
            try {
                double currentAmount = Double.parseDouble(data.get("loanAmount").toString());
                
                if (currentAmount > 0) {
                    double lowerBound = currentAmount * 0.9;  // 10% lower margin
                    double upperBound = currentAmount * 1.1;  // 10% higher margin

                    // Fetch historical journey logs
                    List<JourneyEvent> history = repository.findAll();

                    long matchedDropouts = history.stream()
                        .filter(h -> h.getEventName() != null && h.getEventName().contains("Draft Auto-Saved"))
                        .filter(h -> h.getStepNumber() != null && h.getStepNumber().equals(currentEvent.getStepNumber()))
                        .filter(h -> h.getMetaData() != null && h.getMetaData().containsKey("loanAmount"))
                        .mapToDouble(h -> Double.parseDouble(h.getMetaData().get("loanAmount").toString()))
                        .filter(amt -> amt >= lowerBound && amt <= upperBound)
                        .count();

                    // If 2 or more distinct historical inputs are discovered, flag the 3rd/4th applicant
                    if (matchedDropouts >= 2) {
                        currentEvent.setClusterRiskWarning(
                            String.format("⚠️ EARLY WARNING TRIGGERED: %d users seeking a loan size near ₹%.0f dropped out exactly at Step %d. High Abandonment Cluster Risk!", 
                                matchedDropouts, currentAmount, currentEvent.getStepNumber())
                        );
                        return; // Warning added, short-circuit processing
                    }
                }
            } catch (Exception e) {
                // Gracefully suppress parsing errors from empty string initial balances
            }
        }

        // 2. Fallback Secondary Check: Self-Employed Friction Identification
        if (data.containsKey("employmentType") && "Self Employed".equals(data.get("employmentType"))) {
            List<JourneyEvent> history = repository.findAll();
            
            long selfEmployedDropouts = history.stream()
                .filter(h -> h.getStepNumber() != null && h.getStepNumber() == 3)
                .filter(h -> h.getMetaData() != null && "Self Employed".equals(h.getMetaData().get("employmentType")))
                .count();

            if (selfEmployedDropouts >= 3) {
                currentEvent.setClusterRiskWarning(
                    "⚠️ Friction Cluster: High dropout rate identified for Self-Employed profiles on Step 3 due to intense documentation parameters."
                );
            }
        }
    }
}