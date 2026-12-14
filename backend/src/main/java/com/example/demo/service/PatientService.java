
package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.entity.Patient;
import com.example.demo.repository.PatientRepository;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    // Get all patients
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    // Get patient by ID
    public Patient getPatientById(Integer id) {
        return patientRepository.findById(id).orElse(null);
    }

    // Add a new patient
    public Patient savePatient(Patient patient) {
        return patientRepository.save(patient);
    }

    // Delete patient
    public void deletePatient(Integer id) {
        patientRepository.deleteById(id);
    }
}
