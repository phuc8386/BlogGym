package com.FitBE.exception;

public class ContentModerationException extends RuntimeException {
    private final String reason;
    private final String violationType;

    public ContentModerationException(String message, String reason, String violationType) {
        super(message);
        this.reason = reason;
        this.violationType = violationType;
    }

    public String getReason() {
        return reason;
    }

    public String getViolationType() {
        return violationType;
    }
}
