package com.flowsense.backend.service;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import com.flowsense.backend.entity.JourneyEvent;
import com.flowsense.backend.repository.JourneyEventRepository;

@Component
public class FunnelTimeoutScheduler {

    @Autowired
    private JourneyEventRepository repository;

    // Runs automatically every 5 minutes
    @Scheduled(fixedRate = 300000) 
    public void flagAbandonedApplications() {
        List<JourneyEvent> activeDrafts = repository.findAll();
        LocalDateTime threshold = LocalDateTime.now().minusMinutes(15); // 15-minute inactivity rule

        for (JourneyEvent event : activeDrafts) {
            // If the event is a live draft and hasn't sent a heartbeat pulse in 15 minutes
            if (event.getEventName() != null && event.getEventName().contains("Draft Auto-Saved")) {
                if (event.getEventTime().isBefore(threshold)) {
                    
                    // Officially mark this row status as an active dropout item
                    event.setEventName("Customer Abandoned Midway");
                    repository.save(event);
                    
                    System.out.println("⚠️ System marked applicant [" + event.getCustomerName() + "] as ABANDONED due to inactivity.");
                }
            }
        }
    }
}