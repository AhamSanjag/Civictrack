package com.civictrack.domain;

public enum RecurrenceFrequency {
    WEEKLY("Weekly", 7),
    BIWEEKLY("Every 2 weeks", 14),
    MONTHLY("Monthly", 30),
    QUARTERLY("Quarterly", 90);

    private final String label;
    private final int intervalDays;

    RecurrenceFrequency(String label, int intervalDays) {
        this.label = label;
        this.intervalDays = intervalDays;
    }

    public String getLabel() { return label; }
    public int getIntervalDays() { return intervalDays; }
}
