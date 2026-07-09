package com.flowsense.backend.service;

import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.flowsense.backend.dto.DashboardSummary;
import com.flowsense.backend.entity.Application;
import com.flowsense.backend.entity.JourneyEvent;
import com.flowsense.backend.repository.ApplicationRepository;
import com.flowsense.backend.repository.JourneyEventRepository;

/**
 * Rich business + drop-off summary for the admin dashboard.
 * Financial metrics are derived from completed applications; drop-off metrics
 * are derived from journey telemetry (the only place abandonment is visible).
 */
@Service
public class DashboardAnalyticsService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private JourneyEventRepository journeyEventRepository;

    private static final Map<Integer, String> STEP_NAMES = Map.of(
            1, "Personal Details",
            2, "Profile Details",
            3, "Employment Details",
            4, "Loan Details"
    );

    public DashboardSummary getDashboardSummary() {

        List<Application> allApplications = applicationRepository.findAll();
        List<JourneyEvent> events = journeyEventRepository.findAll();

        DashboardSummary summary = new DashboardSummary();

        if (allApplications.isEmpty() && events.isEmpty()) {
            summary.setRecommendation("No applications available.");
            return summary;
        }

        // ---------- Financial metrics (completed applications) ----------
        List<Application> completed = allApplications.stream()
                .filter(a -> "COMPLETED".equalsIgnoreCase(a.getStatus()))
                .collect(Collectors.toList());

        // Fall back to all applications if none are marked completed yet
        List<Application> pool = completed.isEmpty() ? allApplications : completed;

        summary.setAverageIncome(average(pool, Application::getMonthlyIncome));
        summary.setAverageLoan(average(pool, Application::getLoanAmount));

        // ML Confidence = average probability of loans the ML model actually scored.
        // Rejected loans carry probability 0 (ML isn't run on them) and must not drag
        // the average down, so only include scored (> 0) applications.
        double avgProbability = pool.stream()
                .map(Application::getProbability)
                .filter(v -> v != null && v > 0)
                .mapToDouble(Number::doubleValue)
                .average()
                .orElse(0);
        summary.setAverageProbability(avgProbability);

        long approved = pool.stream()
                .filter(a -> "Approved".equalsIgnoreCase(a.getPrediction()))
                .count();
        summary.setApprovalRate(pool.isEmpty() ? 0 : (approved * 100.0) / pool.size());

        Map<String, Long> employmentCount = pool.stream()
                .filter(a -> a.getEmploymentType() != null)
                .collect(Collectors.groupingBy(Application::getEmploymentType, Collectors.counting()));
        summary.setBestEmployment(
                employmentCount.entrySet().stream()
                        .max(Comparator.comparingLong(Map.Entry::getValue))
                        .map(Map.Entry::getKey)
                        .orElse("N/A"));

        // ---------- Drop-off metrics (journey telemetry) ----------
        Map<String, Integer> furthestStep = new HashMap<>();
        for (JourneyEvent event : events) {
            String id = FunnelIdentity.of(event.getEmail(), event.getCustomerName());
            if (id == null) {
                continue;
            }
            int step = event.getStepNumber() == null ? 1 : event.getStepNumber();
            furthestStep.merge(id, step, Math::max);
        }

        Set<String> submittedIds = completed.stream()
                .map(a -> FunnelIdentity.of(a.getEmail(), a.getFullName()))
                .filter(id -> id != null)
                .collect(Collectors.toSet());

        Set<String> startedIds = new HashSet<>(furthestStep.keySet());
        startedIds.addAll(submittedIds);

        long started = startedIds.size();
        long dropped = Math.max(0, started - submittedIds.size());
        summary.setDropRate(started > 0 ? (dropped * 100.0) / started : 0);

        // Step where the most customers abandoned
        Map<Integer, Long> dropByStep = new HashMap<>();
        for (String id : startedIds) {
            if (submittedIds.contains(id)) {
                continue;
            }
            int step = furthestStep.getOrDefault(id, 1);
            dropByStep.merge(step, 1L, Long::sum);
        }
        String highestDropStep = dropByStep.entrySet().stream()
                .max(Comparator.comparingLong(Map.Entry::getValue))
                .map(e -> STEP_NAMES.getOrDefault(e.getKey(), "Step " + e.getKey()))
                .orElse("None");
        summary.setHighestDropStep(highestDropStep);

        // ---------- Actionable recommendation ----------
        String recommendation;
        if (dropped > 0 && summary.getDropRate() >= 40) {
            recommendation = "Simplify the " + highestDropStep
                    + " step — it drives the highest customer abandonment.";
        } else if (summary.getApprovalRate() < 60) {
            recommendation = "Review eligibility criteria and streamline onboarding to lift approvals.";
        } else {
            recommendation = "Journey performs well. Focus on faster approvals to protect conversion.";
        }
        summary.setRecommendation(recommendation);

        return summary;
    }

    private double average(List<Application> apps, Function<Application, ? extends Number> field) {
        return apps.stream()
                .map(field)
                .filter(v -> v != null)
                .mapToDouble(Number::doubleValue)
                .average()
                .orElse(0);
    }
}
