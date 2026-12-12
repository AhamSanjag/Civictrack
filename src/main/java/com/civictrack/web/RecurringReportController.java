package com.civictrack.web;

import com.civictrack.domain.*;
import com.civictrack.service.AssetService;
import com.civictrack.service.CurrentUserService;
import com.civictrack.service.RecurringReportService;
import com.civictrack.web.form.RecurringReportForm;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class RecurringReportController {
    private final RecurringReportService recurringReports;
    private final AssetService assets;
    private final CurrentUserService currentUser;

    public RecurringReportController(RecurringReportService recurringReports, AssetService assets,
                                     CurrentUserService currentUser) {
        this.recurringReports = recurringReports;
        this.assets = assets;
        this.currentUser = currentUser;
    }

    @GetMapping("/admin/recurring-reports")
    public String adminList(Model model) {
        populateModel(model, true, null);
        if (!model.containsAttribute("form")) model.addAttribute("form", new RecurringReportForm());
        return "recurring/list";
    }

    @PostMapping("/admin/recurring-reports")
    public String adminCreate(@Valid @ModelAttribute("form") RecurringReportForm form, BindingResult binding,
                              Authentication authentication, Model model, RedirectAttributes redirect) {
        if (binding.hasErrors()) {
            populateModel(model, true, null);
            return "recurring/list";
        }
        AppUser admin = currentUser.require(authentication);
        RecurringReport created = recurringReports.create(form, admin);
        redirect.addFlashAttribute("successMessage", "Recurring schedule " + created.getScheduleCode() + " created.");
        return "redirect:/admin/recurring-reports";
    }

    @PostMapping("/admin/recurring-reports/{id}/run")
    public String adminRunNow(@PathVariable long id, Authentication authentication, RedirectAttributes redirect) {
        Complaint complaint = recurringReports.runNow(id, currentUser.require(authentication));
        redirect.addFlashAttribute("successMessage", "Generated report " + complaint.getComplaintCode() + " from recurring schedule.");
        return "redirect:/admin/recurring-reports";
    }

    @PostMapping("/admin/recurring-reports/{id}/toggle")
    public String adminToggle(@PathVariable long id, Authentication authentication, RedirectAttributes redirect) {
        RecurringReport updated = recurringReports.toggleActive(id, currentUser.require(authentication));
        redirect.addFlashAttribute("successMessage", updated.getScheduleCode() + (updated.isActive() ? " resumed." : " paused."));
        return "redirect:/admin/recurring-reports";
    }

    @PostMapping("/admin/recurring-reports/{id}/delete")
    public String adminDelete(@PathVariable long id, Authentication authentication, RedirectAttributes redirect) {
        recurringReports.delete(id, currentUser.require(authentication));
        redirect.addFlashAttribute("successMessage", "Recurring report schedule removed.");
        return "redirect:/admin/recurring-reports";
    }

    @GetMapping("/citizen/recurring-reports")
    public String citizenList(Authentication authentication, Model model) {
        AppUser citizen = currentUser.require(authentication);
        populateModel(model, false, citizen);
        if (!model.containsAttribute("form")) model.addAttribute("form", new RecurringReportForm());
        return "recurring/list";
    }

    @PostMapping("/citizen/recurring-reports")
    public String citizenCreate(@Valid @ModelAttribute("form") RecurringReportForm form, BindingResult binding,
                                Authentication authentication, Model model, RedirectAttributes redirect) {
        AppUser citizen = currentUser.require(authentication);
        if (binding.hasErrors()) {
            populateModel(model, false, citizen);
            return "recurring/list";
        }
        RecurringReport created = recurringReports.create(form, citizen);
        redirect.addFlashAttribute("successMessage", "Recurring schedule " + created.getScheduleCode() + " saved.");
        return "redirect:/citizen/recurring-reports";
    }

    @PostMapping("/citizen/recurring-reports/{id}/run")
    public String citizenRunNow(@PathVariable long id, Authentication authentication, RedirectAttributes redirect) {
        Complaint complaint = recurringReports.runNow(id, currentUser.require(authentication));
        redirect.addFlashAttribute("successMessage", "Submitted recurring report " + complaint.getComplaintCode() + ".");
        return "redirect:/citizen/recurring-reports";
    }

    @PostMapping("/citizen/recurring-reports/{id}/toggle")
    public String citizenToggle(@PathVariable long id, Authentication authentication, RedirectAttributes redirect) {
        RecurringReport updated = recurringReports.toggleActive(id, currentUser.require(authentication));
        redirect.addFlashAttribute("successMessage", updated.getScheduleCode() + (updated.isActive() ? " resumed." : " paused."));
        return "redirect:/citizen/recurring-reports";
    }

    @PostMapping("/citizen/recurring-reports/{id}/delete")
    public String citizenDelete(@PathVariable long id, Authentication authentication, RedirectAttributes redirect) {
        recurringReports.delete(id, currentUser.require(authentication));
        redirect.addFlashAttribute("successMessage", "Recurring report schedule deleted.");
        return "redirect:/citizen/recurring-reports";
    }

    private void populateModel(Model model, boolean isAdmin, AppUser user) {
        model.addAttribute("isAdminView", isAdmin);
        model.addAttribute("basePath", isAdmin ? "/admin/recurring-reports" : "/citizen/recurring-reports");
        model.addAttribute("schedules", isAdmin ? recurringReports.listAll() : recurringReports.listForUser(user));
        model.addAttribute("hotspots", isAdmin ? recurringReports.recurringHotspots() : java.util.List.of());
        model.addAttribute("frequencies", RecurrenceFrequency.values());
        model.addAttribute("assets", assets.availableForReporting());
    }
}
