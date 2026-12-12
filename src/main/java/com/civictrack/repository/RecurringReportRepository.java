package com.civictrack.repository;

import com.civictrack.domain.AppUser;
import com.civictrack.domain.RecurringReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RecurringReportRepository extends JpaRepository<RecurringReport, Long> {
    Optional<RecurringReport> findByScheduleCodeIgnoreCase(String scheduleCode);
    List<RecurringReport> findAllByOrderByActiveDescNextRunDateAsc();
    List<RecurringReport> findByCreatedByOrderByActiveDescNextRunDateAsc(AppUser createdBy);
    long countByActiveTrue();
    long countByActiveTrueAndNextRunDateLessThanEqual(LocalDate date);
}
