package com.civictrack.service;

import com.civictrack.domain.*;
import com.civictrack.exception.NotFoundException;
import com.civictrack.repository.AssetRepository;
import com.civictrack.repository.ComplaintRepository;
import com.civictrack.repository.RecurringReportRepository;
import com.civictrack.web.form.RecurringReportForm;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RecurringReportServiceTest {
    @Mock RecurringReportRepository schedules;
    @Mock AssetRepository assets;
    @Mock ComplaintRepository complaints;
    @Mock ComplaintService complaintService;

    @Test
    void runNowCreatesComplaintAndAdvancesNextRunDate() {
        AppUser admin = mock(AppUser.class);
        when(admin.getRole()).thenReturn(UserRole.ADMIN);

        RecurringReport schedule = new RecurringReport();
        schedule.setScheduleCode("REC-TEST01");
        schedule.setTitle("Weekly Drain Check");
        schedule.setCategory(AssetCategory.DRAINAGE);
        schedule.setSeverity(ComplaintSeverity.HIGH);
        schedule.setLocation("Demo Sector 2");
        schedule.setDescription("Check stormwater grate clearance and flow.");
        schedule.setFrequency(RecurrenceFrequency.WEEKLY);
        schedule.setNextRunDate(LocalDate.now());
        schedule.setGeneratedCount(1);
        schedule.setCreatedBy(admin);

        Complaint generated = new Complaint();
        generated.setComplaintCode("CMP-NEW-001");

        when(schedules.findById(5L)).thenReturn(Optional.of(schedule));
        when(complaintService.submit(any(), eq(admin), isNull())).thenReturn(generated);
        when(schedules.save(any())).thenAnswer(inv -> inv.getArgument(0));

        RecurringReportService service = new RecurringReportService(schedules, assets, complaints, complaintService);
        Complaint result = service.runNow(5L, admin);

        assertEquals("CMP-NEW-001", result.getComplaintCode());
        assertEquals(2, schedule.getGeneratedCount());
        assertEquals(LocalDate.now(), schedule.getLastRunDate());
        assertEquals(LocalDate.now().plusDays(7), schedule.getNextRunDate());
    }

    @Test
    void citizenCannotToggleAnotherUsersSchedule() {
        AppUser owner = mock(AppUser.class);
        when(owner.getId()).thenReturn(10L);
        AppUser otherCitizen = mock(AppUser.class);
        when(otherCitizen.getId()).thenReturn(20L);
        when(otherCitizen.getRole()).thenReturn(UserRole.CITIZEN);

        RecurringReport schedule = new RecurringReport();
        schedule.setCreatedBy(owner);
        when(schedules.findById(9L)).thenReturn(Optional.of(schedule));

        RecurringReportService service = new RecurringReportService(schedules, assets, complaints, complaintService);
        assertThrows(NotFoundException.class, () -> service.toggleActive(9L, otherCitizen));
    }

    @Test
    void createValidatesAndSavesNewSchedule() {
        AppUser citizen = mock(AppUser.class);
        RecurringReportForm form = new RecurringReportForm();
        form.setTitle("Monthly Park Bench Check");
        form.setCategory(AssetCategory.PARK);
        form.setSeverity(ComplaintSeverity.LOW);
        form.setLocation("Riverside Park");
        form.setDescription("Check timber bench slats and park gate hinges.");
        form.setFrequency(RecurrenceFrequency.MONTHLY);
        form.setNextRunDate(LocalDate.now().plusDays(14));

        when(schedules.findByScheduleCodeIgnoreCase(any())).thenReturn(Optional.empty());
        when(schedules.save(any())).thenAnswer(inv -> inv.getArgument(0));

        RecurringReportService service = new RecurringReportService(schedules, assets, complaints, complaintService);
        RecurringReport saved = service.create(form, citizen);

        assertTrue(saved.getScheduleCode().startsWith("REC-"));
        assertEquals("Monthly Park Bench Check", saved.getTitle());
        assertTrue(saved.isActive());
    }
}
