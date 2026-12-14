
package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.entity.Alert;
import com.example.demo.repository.AlertRepository;

@Service
public class AlertService {

    private final AlertRepository alertRepository;

    public AlertService(AlertRepository alertRepository) {
        this.alertRepository = alertRepository;
    }

    // Get all alerts
    public List<Alert> getAllAlerts() {
        return alertRepository.findAll();
    }

    // Get alert by ID
    public Alert getAlertById(Integer id) {
        return alertRepository.findById(id).orElse(null);
    }

    // Add or update an alert
    public Alert saveAlert(Alert alert) {
        if (alert.getAlertId() != null) {
            Alert existingAlert = alertRepository
                    .findById(alert.getAlertId())
                    .orElse(null);

            if (existingAlert != null) {
                alert.setCreatedAt(existingAlert.getCreatedAt());
            }
        }

        return alertRepository.save(alert);
    }

    // Delete alert
    public void deleteAlert(Integer id) {
        alertRepository.deleteById(id);
    }
}
