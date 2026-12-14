
package com.example.demo.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Measurement;
import com.example.demo.service.MeasurementService;

@RestController
@RequestMapping("/api/measurements")
@CrossOrigin(origins = "http://localhost:5173")
public class MeasurementController {

    private final MeasurementService measurementService;

    public MeasurementController(MeasurementService measurementService) {
        this.measurementService = measurementService;
    }

    // Get all measurements
    @GetMapping
    public List<Measurement> getAllMeasurements() {
        return measurementService.getAllMeasurements();
    }

    // Get measurement by ID
    @GetMapping("/{id}")
    public Measurement getMeasurementById(@PathVariable Integer id) {
        return measurementService.getMeasurementById(id);
    }

    // Add new measurement
    @PostMapping
    public Measurement addMeasurement(@RequestBody Measurement measurement) {
        return measurementService.saveMeasurement(measurement);
    }

    // Delete measurement
    @DeleteMapping("/{id}")
    public String deleteMeasurement(@PathVariable Integer id) {
        measurementService.deleteMeasurement(id);
        return "Measurement deleted successfully";
    }
}
