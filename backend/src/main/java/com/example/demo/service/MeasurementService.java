
package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.entity.Measurement;
import com.example.demo.repository.MeasurementRepository;

@Service
public class MeasurementService {

    private final MeasurementRepository measurementRepository;

    public MeasurementService(MeasurementRepository measurementRepository) {
        this.measurementRepository = measurementRepository;
    }

    // Get all measurements
    public List<Measurement> getAllMeasurements() {
        return measurementRepository.findAll();
    }

    // Get measurement by ID
    public Measurement getMeasurementById(Integer id) {
        return measurementRepository.findById(id).orElse(null);
    }

    // Add new measurement
    public Measurement saveMeasurement(Measurement measurement) {
        return measurementRepository.save(measurement);
    }

    // Delete measurement
    public void deleteMeasurement(Integer id) {
        measurementRepository.deleteById(id);
    }
}
