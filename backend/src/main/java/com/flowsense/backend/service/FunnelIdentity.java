package com.flowsense.backend.service;

/**
 * Resolves a stable customer identity for funnel reconciliation.
 * Prefers the authenticated email; falls back to the customer/full name so that
 * legacy telemetry captured before emails were stamped is still counted.
 */
final class FunnelIdentity {

    private FunnelIdentity() {
    }

    static String of(String email, String name) {
        if (email != null && !email.isBlank()) {
            return email.trim().toLowerCase();
        }
        if (name != null && !name.isBlank()) {
            return "name:" + name.trim().toLowerCase();
        }
        return null;
    }
}
