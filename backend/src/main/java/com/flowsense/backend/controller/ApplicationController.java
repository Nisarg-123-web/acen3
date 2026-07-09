package com.flowsense.backend.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.flowsense.backend.entity.Application;
import com.flowsense.backend.service.ApplicationService;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "http://localhost:5173")
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    /*
     * ===========================================================
     * SUBMIT LOAN APPLICATION
     * ===========================================================
     */
    @PostMapping
    public ResponseEntity<Application> submitApplication(
            @RequestBody Application application,
            Principal principal) {

        // Authoritative owner identity from the JWT — keeps the email consistent
        // with journey telemetry and drives the upsert-by-email in the service
        if (principal != null) {
            application.setEmail(principal.getName());
        }

        Application savedApplication =
                applicationService.saveApplication(application);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedApplication);
    }

    /*
     * ===========================================================
     * GET ALL APPLICATIONS
     * ===========================================================
     */
    @GetMapping
    public ResponseEntity<List<Application>> getAllApplications() {
        return ResponseEntity.ok(
                applicationService.getAllApplications()
        );
    }

    /*
     * ===========================================================
     * GET APPLICATION BY ID
     * ===========================================================
     */
    @GetMapping("/{id}")
    public ResponseEntity<Application> getApplicationById(
            @PathVariable String id) {

        Application application =
                applicationService.getApplicationById(id);

        if (application == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(application);
    }

    /*
     * ===========================================================
     * UPDATE APPLICATION
     * ===========================================================
     */
    @PutMapping("/{id}")
    public ResponseEntity<Application> updateApplication(
            @PathVariable String id,
            @RequestBody Application application) {

        Application updatedApplication =
                applicationService.updateApplication(
                        id,
                        application
                );

        if (updatedApplication == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(updatedApplication);
    }

    /*
     * ===========================================================
     * DELETE APPLICATION
     * ===========================================================
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteApplication(
            @PathVariable String id) {

        boolean deleted =
                applicationService.deleteApplication(id);

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}