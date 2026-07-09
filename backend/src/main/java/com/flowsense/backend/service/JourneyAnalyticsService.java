package com.flowsense.backend.service;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.flowsense.backend.dto.JourneyAnalyticsResponse;
import com.flowsense.backend.entity.Application;
import com.flowsense.backend.entity.JourneyEvent;
import com.flowsense.backend.repository.ApplicationRepository;
import com.flowsense.backend.repository.JourneyEventRepository;

/**
 * Funnel analytics computed from journey telemetry (the source of truth for who
 * started and how far they got), reconciled with applications (who submitted).
 * Every customer is identified by email; legacy events without an email fall
 * back to the customer name so historical data is still counted.
 */
@Service
public class JourneyAnalyticsService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private JourneyEventRepository journeyEventRepository;

    // A submitted customer is treated as having passed every step of the form
    private static final int SUBMITTED_STEP = 5;

    public JourneyAnalyticsResponse getAnalytics() {

        List<JourneyEvent> events = journeyEventRepository.findAll();
        List<Application> applications = applicationRepository.findAll();

        // Furthest step each customer reached, from telemetry
        Map<String, Integer> furthestStep = new HashMap<>();
        for (JourneyEvent event : events) {
            String id = FunnelIdentity.of(event.getEmail(), event.getCustomerName());
            if (id == null) {
                continue;
            }
            int step = event.getStepNumber() == null ? 1 : event.getStepNumber();
            furthestStep.merge(id, step, Math::max);
        }

        // Customers who completed a submission
        Set<String> submittedIds = new HashSet<>();
        for (Application app : applications) {
            if ("COMPLETED".equalsIgnoreCase(app.getStatus())) {
                String id = FunnelIdentity.of(app.getEmail(), app.getFullName());
                if (id != null) {
                    submittedIds.add(id);
                    furthestStep.put(id, SUBMITTED_STEP);
                }
            }
        }

        // Started = anyone seen in telemetry or who submitted
        Set<String> startedIds = new HashSet<>(furthestStep.keySet());
        startedIds.addAll(submittedIds);

        long started = startedIds.size();
        long submitted = submittedIds.size();
        long dropped = Math.max(0, started - submitted);

        JourneyAnalyticsResponse response = new JourneyAnalyticsResponse();
        response.setTotalApplications(started);
        response.setSubmittedApplications(submitted);
        response.setDroppedApplications(dropped);
        response.setConversionRate(started > 0 ? (submitted * 100.0) / started : 0);

        // Cumulative funnel: reaching step N implies passing every earlier step
        response.setPersonalStep(countReached(furthestStep, 1));
        response.setProfileStep(countReached(furthestStep, 2));
        response.setEmploymentStep(countReached(furthestStep, 3));
        response.setLoanStep(countReached(furthestStep, 4));

        return response;
    }

    private long countReached(Map<String, Integer> furthestStep, int step) {
        return furthestStep.values().stream()
                .filter(reached -> reached >= step)
                .count();
    }
}
