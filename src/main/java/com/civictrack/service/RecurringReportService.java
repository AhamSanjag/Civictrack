package com.civictrack.service;

import com.civictrack.domain.*;
import com.civictrack.exception.InvalidWorkflowException;
import com.civictrack.exception.NotFoundException;
import com.civictrack.repository.AssetRepository;
import com.civictrack.repository.ComplaintRepository;
import com.civictrack.repository.RecurringReportRepository;
import com.civictrack.web.form.ComplaintForm;
import com.civictrack.web.form.RecurringReportForm;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class RecurringReportService {
    public record RecurringHotspot(Asset asset, long totalReports) {}

    private final RecurringReportRepository schedules;
    private final AssetRepository assets;
    private final ComplaintRepository complaints;
    private final ComplaintService complaintService;

    public RecurringReportService(RecurringReportRepository schedules, AssetRepository assets,
                                  ComplaintRepository complaints, ComplaintService complaintService) {
        this.schedules = schedules;
        this.assets = assets;
        this.complaints = complaints;
        this.complaintService = complaintService;
    }

    @Transactional(readOnly = true)
    public List<RecurringReport> listAll() {
        return schedules.findAllByOrderByActiveDescNextRunDateAsc();
    }

    @Transactional(readOnly = true)
    public List<RecurringReport> listForUser(AppUser user) {
        return schedules.findByCreatedByOrderByActiveDescNextRunDateAsc(user);
    }

    @Transactional(readOnly = true)
    public long activeCount() {
        return schedules.countByActiveTrue();
    }

    @Transactional(readOnly = true)
    public long dueCount() {
        return schedules.countByActiveTrueAndNextRunDateLessThanEqual(LocalDate.now());
    }

    @Transactional(readOnly = true)
    public List<RecurringHotspot> recurringHotspots() {
        return complaints.findRecurringAssetHotspots().stream()
                .map(row -> new RecurringHotspot((Asset) row[0], ((Number) row[1]).longValue()))
                .limit(6)
                .toList();
    }

    @Transactional
    public RecurringReport create(RecurringReportForm form, AppUser creator) {
        RecurringReport schedule = new RecurringReport();
        schedule.setScheduleCode(generateCode());
        schedule.setTitle(form.getTitle().trim());
        schedule.setCategory(form.getCategory());
        schedule.setSeverity(form.getSeverity());
        schedule.setLocation(form.getLocation().trim());
        schedule.setDescription(form.getDescription().trim());
        schedule.setFrequency(form.getFrequency());
        schedule.setNextRunDate(form.getNextRunDate());
        schedule.setActive(true);
        schedule.setCreatedBy(creator);
        if (form.getAssetCode() != null && !form.getAssetCode().isBlank()) {
            Asset asset = assets.findByAssetCodeIgnoreCaseAndArchivedFalse(form.getAssetCode().trim())
                    .orElseThrow(() -> new InvalidWorkflowException("Select an active asset from the list."));
            if (asset.getCondition() == AssetCondition.DECOMMISSIONED) {
                throw new InvalidWorkflowException("Recurring reports cannot be linked to a decommissioned asset.");
            }
            schedule.setAsset(asset);
        }
        return schedules.save(schedule);
    }

    @Transactional
    public Complaint runNow(long id, AppUser actor) {
        RecurringReport schedule = requireAuthorized(id, actor);
        String assetCode = schedule.getAsset() != null && !schedule.getAsset().isArchived()
                && schedule.getAsset().getCondition() != AssetCondition.DECOMMISSIONED
                ? schedule.getAsset().getAssetCode() : null;
        String detail = "[Recurring · " + schedule.getScheduleCode() + " · " + schedule.getFrequency().getLabel() + "] "
                + schedule.getDescription();
        ComplaintForm complaintForm = new ComplaintForm(
                assetCode,
                schedule.getCategory(),
                detail,
                schedule.getSeverity(),
                schedule.getLocation(),
                schedule.getAsset() != null ? schedule.getAsset().getLatitude() : null,
                schedule.getAsset() != null ? schedule.getAsset().getLongitude() : null
        );
        Complaint generated = complaintService.submit(complaintForm, actor, null);
        schedule.setLastRunDate(LocalDate.now());
        schedule.setGeneratedCount(schedule.getGeneratedCount() + 1);
        schedule.setNextRunDate(LocalDate.now().plusDays(schedule.getFrequency().getIntervalDays()));
        schedules.save(schedule);
        return generated;
    }

    @Transactional
    public RecurringReport toggleActive(long id, AppUser actor) {
        RecurringReport schedule = requireAuthorized(id, actor);
        schedule.setActive(!schedule.isActive());
        return schedules.save(schedule);
    }

    @Transactional
    public void delete(long id, AppUser actor) {
        RecurringReport schedule = requireAuthorized(id, actor);
        schedules.delete(schedule);
    }

    private RecurringReport requireAuthorized(long id, AppUser actor) {
        RecurringReport schedule = schedules.findById(id)
                .orElseThrow(() -> new NotFoundException("Recurring report schedule not found."));
        if (actor.getRole() != UserRole.ADMIN && !schedule.getCreatedBy().getId().equals(actor.getId())) {
            throw new NotFoundException("Recurring report schedule not found.");
        }
        return schedule;
    }

    private String generateCode() {
        String code;
        do {
            code = "REC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
        } while (schedules.findByScheduleCodeIgnoreCase(code).isPresent());
        return code;
    }
}
