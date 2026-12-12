package com.civictrack.config;

import com.civictrack.domain.*;
import com.civictrack.repository.AssetRepository;
import com.civictrack.repository.RecurringReportRepository;
import com.civictrack.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Component
@Order(20)
public class RecurringReportSeeder implements ApplicationRunner {
    private final RecurringReportRepository schedules;
    private final AssetRepository assets;
    private final UserRepository users;
    private final boolean enabled;

    public RecurringReportSeeder(RecurringReportRepository schedules, AssetRepository assets,
                                 UserRepository users,
                                 @Value("${civictrack.demo-data.enabled:true}") boolean enabled) {
        this.schedules = schedules;
        this.assets = assets;
        this.users = users;
        this.enabled = enabled;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!enabled || schedules.count() > 0) return;
        AppUser admin = users.findByEmailIgnoreCase("admin@civictrack.local").orElse(null);
        AppUser citizen = users.findByEmailIgnoreCase("citizen1@civictrack.local").orElse(admin);
        if (admin == null) return;

        List<Asset> activeAssets = assets.findByArchivedFalseOrderByNameAsc();
        Asset streetlight = findByCategory(activeAssets, AssetCategory.STREETLIGHT);
        Asset drain = findByCategory(activeAssets, AssetCategory.DRAINAGE);
        Asset park = findByCategory(activeAssets, AssetCategory.PARK);
        Asset road = findByCategory(activeAssets, AssetCategory.ROAD);

        save("DEMO-REC-001", "Weekly Streetlight Luminaire Check", streetlight, AssetCategory.STREETLIGHT,
                ComplaintSeverity.HIGH, RecurrenceFrequency.WEEKLY, LocalDate.now(), LocalDate.now().minusDays(7), 4,
                "Verify dusk-to-dawn illumination and sensor stability along the main pedestrian corridor.", admin);
        save("DEMO-REC-002", "Pre-Rain Stormwater Drain Inspection", drain, AssetCategory.DRAINAGE,
                ComplaintSeverity.HIGH, RecurrenceFrequency.BIWEEKLY, LocalDate.now().plusDays(3), LocalDate.now().minusDays(11), 3,
                "Check grate alignment, debris buildup, and water outflow clearance across East Ward.", admin);
        save("DEMO-REC-003", "Monthly Community Park Pathway Audit", park, AssetCategory.PARK,
                ComplaintSeverity.MEDIUM, RecurrenceFrequency.MONTHLY, LocalDate.now().plusDays(9), LocalDate.now().minusDays(21), 2,
                "Inspect walking paths, benches, lighting, and entrance gate hardware for wear.", citizen);
        save("DEMO-REC-004", "Quarterly Road Surface & Curb Survey", road, AssetCategory.ROAD,
                ComplaintSeverity.MEDIUM, RecurrenceFrequency.QUARTERLY, LocalDate.now().plusDays(25), LocalDate.now().minusDays(65), 1,
                "Check asphalt integrity, lane markings, and curb drainage near school crossings.", admin);
    }

    private Asset findByCategory(List<Asset> list, AssetCategory category) {
        return list.stream().filter(a -> a.getCategory() == category).findFirst().orElse(list.isEmpty() ? null : list.get(0));
    }

    private void save(String code, String title, Asset asset, AssetCategory category, ComplaintSeverity severity,
                      RecurrenceFrequency frequency, LocalDate nextRun, LocalDate lastRun, int generatedCount,
                      String description, AppUser creator) {
        RecurringReport item = new RecurringReport();
        item.setScheduleCode(code);
        item.setTitle(title);
        item.setAsset(asset);
        item.setCategory(category);
        item.setSeverity(severity);
        item.setLocation(asset != null ? asset.getLocation() : "Demo Sector 1");
        item.setDescription(description);
        item.setFrequency(frequency);
        item.setNextRunDate(nextRun);
        item.setLastRunDate(lastRun);
        item.setGeneratedCount(generatedCount);
        item.setActive(true);
        item.setDemoRecord(true);
        item.setCreatedBy(creator);
        schedules.save(item);
    }
}
