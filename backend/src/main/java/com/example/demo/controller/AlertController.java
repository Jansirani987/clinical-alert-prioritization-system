
package com.example.demo.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Alert;
import com.example.demo.service.AlertService;

@RestController
@RequestMapping("/api/alerts")
@CrossOrigin(origins = "http://localhost:5173")
public class AlertController {

    private final AlertService alertService;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    // Get all alerts
    @GetMapping
    public List<Alert> getAllAlerts() {
        return alertService.getAllAlerts();
    }

    // Get alert by ID
    @GetMapping("/{id}")
    public Alert getAlertById(@PathVariable Integer id) {
        return alertService.getAlertById(id);
    }

    // Add a new alert
    @PostMapping
    public Alert addAlert(@RequestBody Alert alert) {
        return alertService.saveAlert(alert);
    }

    // Update an existing alert
    @PutMapping("/{id}")
    public Alert updateAlert(@PathVariable Integer id, @RequestBody Alert alert) {
        alert.setAlertId(id);
        return alertService.saveAlert(alert);
    }

    // Delete an alert
    @DeleteMapping("/{id}")
    public String deleteAlert(@PathVariable Integer id) {
        alertService.deleteAlert(id);
        return "Alert deleted successfully";
    }
}
