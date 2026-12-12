package com.civictrack.web.form;

import com.civictrack.domain.AssetCategory;
import com.civictrack.domain.ComplaintSeverity;
import com.civictrack.domain.RecurrenceFrequency;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class RecurringReportForm {
    @NotBlank(message = "Enter a schedule title.")
    @Size(min = 4, max = 140, message = "Title must be between 4 and 140 characters.")
    private String title;

    private String assetCode;

    @NotNull(message = "Choose a category.")
    private AssetCategory category;

    @NotNull(message = "Select a severity.")
    private ComplaintSeverity severity = ComplaintSeverity.MEDIUM;

    @NotBlank(message = "Enter a location.")
    @Size(min = 3, max = 240, message = "Location must be between 3 and 240 characters.")
    private String location;

    @NotBlank(message = "Describe the recurring check or issue.")
    @Size(min = 12, max = 1200, message = "Description must be between 12 and 1200 characters.")
    private String description;

    @NotNull(message = "Choose a frequency.")
    private RecurrenceFrequency frequency = RecurrenceFrequency.WEEKLY;

    @NotNull(message = "Choose the next run date.")
    private LocalDate nextRunDate = LocalDate.now().plusDays(7);

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getAssetCode() { return assetCode; }
    public void setAssetCode(String assetCode) { this.assetCode = assetCode; }
    public AssetCategory getCategory() { return category; }
    public void setCategory(AssetCategory category) { this.category = category; }
    public ComplaintSeverity getSeverity() { return severity; }
    public void setSeverity(ComplaintSeverity severity) { this.severity = severity; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public RecurrenceFrequency getFrequency() { return frequency; }
    public void setFrequency(RecurrenceFrequency frequency) { this.frequency = frequency; }
    public LocalDate getNextRunDate() { return nextRunDate; }
    public void setNextRunDate(LocalDate nextRunDate) { this.nextRunDate = nextRunDate; }
}
