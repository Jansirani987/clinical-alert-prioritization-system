
package com.example.demo.importer;

import java.io.Reader;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.entity.Measurement;
import com.example.demo.entity.Patient;
import com.example.demo.repository.MeasurementRepository;
import com.example.demo.repository.PatientRepository;

@Service
public class CsvImportService {

    private final PatientRepository patientRepository;
    private final MeasurementRepository measurementRepository;

    public CsvImportService(
            PatientRepository patientRepository,
            MeasurementRepository measurementRepository) {

        this.patientRepository = patientRepository;
        this.measurementRepository = measurementRepository;
    }

    @Transactional
    public String importCsv() throws Exception {

        String filePath =
                "C:/Users/admin/clinical-alert-system/public/patients.csv";

        int imported = 0;
        int skipped = 0;

        DateTimeFormatter formatter =
                DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss.SSSSSS");

        try (Reader reader = Files.newBufferedReader(Paths.get(filePath));
             CSVParser parser = CSVFormat.DEFAULT.builder()
                     .setHeader()
                     .setSkipHeaderRecord(true)
                     .get()
                     .parse(reader)) {

            for (CSVRecord row : parser) {

                String csvId = row.get("Patient ID");

                Patient patient =
                        patientRepository.findByCsvPatientId(csvId);

                // Create patient only if it does not already exist
                if (patient == null) {

                    patient = new Patient();
                    patient.setCsvPatientId(csvId);
                    patient.setPatientName(row.get("Patient Name"));
                    patient.setAge(Integer.parseInt(row.get("Age")));
                    patient.setGender(row.get("Gender"));

                    patient = patientRepository.save(patient);

                } else {
                    skipped++;
                    continue;
                }

                // Create measurement
                Measurement measurement = new Measurement();

                measurement.setPatientId(patient.getPatientId());

                measurement.setHeartRate(
                        Integer.parseInt(row.get("Heart Rate")));

                measurement.setRespiratoryRate(
                        Integer.parseInt(row.get("Respiratory Rate")));

                measurement.setTemperature(
                        Double.parseDouble(row.get("Body Temperature")));

                measurement.setSpo2(
                        Double.parseDouble(row.get("Oxygen Saturation")));

                measurement.setSystolicBp(
                        Integer.parseInt(row.get("Systolic Blood Pressure")));

                measurement.setDiastolicBp(
                        Integer.parseInt(row.get("Diastolic Blood Pressure")));

                measurement.setWeightKg(
                        Double.parseDouble(row.get("Weight (kg)")));

                measurement.setHeightM(
                        Double.parseDouble(row.get("Height (m)")));

                measurement.setDerivedHrv(
                        Double.parseDouble(row.get("Derived_HRV")));

                measurement.setDerivedPulsePressure(
                        Integer.parseInt(row.get("Derived_Pulse_Pressure")));

                measurement.setDerivedBmi(
                        Double.parseDouble(row.get("Derived_BMI")));

                measurement.setDerivedMap(
                        Double.parseDouble(row.get("Derived_MAP")));

                measurement.setRiskCategory(row.get("Risk Category"));

                // Convert CSV timestamp into LocalDateTime
                String timestamp = row.get("Timestamp");

                LocalDateTime recordedTime =
                        LocalDateTime.parse(timestamp, formatter);

                measurement.setRecordedAt(recordedTime);

                measurementRepository.save(measurement);

                imported++;
            }
        }

        return "Import completed. Imported: " + imported
                + ", Skipped: " + skipped;
    }
}
