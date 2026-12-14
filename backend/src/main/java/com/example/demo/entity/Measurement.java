
package com.example.demo.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "measurements")
public class Measurement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "measurement_id")
    private Integer measurementId;

    @Column(name = "patient_id")
    private Integer patientId;

    @Column(name = "heart_rate")
    private Integer heartRate;

    @Column(name = "respiratory_rate")
    private Integer respiratoryRate;

    private Double temperature;

    private Double spo2;

    @Column(name = "systolic_bp")
    private Integer systolicBp;

    @Column(name = "diastolic_bp")
    private Integer diastolicBp;

    @Column(name = "weight_kg")
    private Double weightKg;

    @Column(name = "height_m")
    private Double heightM;

    @Column(name = "derived_hrv")
    private Double derivedHrv;

    @Column(name = "derived_pulse_pressure")
    private Integer derivedPulsePressure;

    @Column(name = "derived_bmi")
    private Double derivedBmi;

    @Column(name = "derived_map")
    private Double derivedMap;

    @Column(name = "risk_category")
    private String riskCategory;

    @Column(name = "recorded_at")
    private LocalDateTime recordedAt;

    public Measurement() {
    }

    @PrePersist
    protected void onCreate() {
        if (recordedAt == null) {
            recordedAt = LocalDateTime.now();
        }
    }

    public Integer getMeasurementId() {
        return measurementId;
    }

    public void setMeasurementId(Integer measurementId) {
        this.measurementId = measurementId;
    }

    public Integer getPatientId() {
        return patientId;
    }

    public void setPatientId(Integer patientId) {
        this.patientId = patientId;
    }

    public Integer getHeartRate() {
        return heartRate;
    }

    public void setHeartRate(Integer heartRate) {
        this.heartRate = heartRate;
    }

    public Integer getRespiratoryRate() {
        return respiratoryRate;
    }

    public void setRespiratoryRate(Integer respiratoryRate) {
        this.respiratoryRate = respiratoryRate;
    }

    public Double getTemperature() {
        return temperature;
    }

    public void setTemperature(Double temperature) {
        this.temperature = temperature;
    }

    public Double getSpo2() {
        return spo2;
    }

    public void setSpo2(Double spo2) {
        this.spo2 = spo2;
    }

    public Integer getSystolicBp() {
        return systolicBp;
    }

    public void setSystolicBp(Integer systolicBp) {
        this.systolicBp = systolicBp;
    }

    public Integer getDiastolicBp() {
        return diastolicBp;
    }

    public void setDiastolicBp(Integer diastolicBp) {
        this.diastolicBp = diastolicBp;
    }

    public Double getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(Double weightKg) {
        this.weightKg = weightKg;
    }

    public Double getHeightM() {
        return heightM;
    }

    public void setHeightM(Double heightM) {
        this.heightM = heightM;
    }

    public Double getDerivedHrv() {
        return derivedHrv;
    }

    public void setDerivedHrv(Double derivedHrv) {
        this.derivedHrv = derivedHrv;
    }

    public Integer getDerivedPulsePressure() {
        return derivedPulsePressure;
    }

    public void setDerivedPulsePressure(Integer derivedPulsePressure) {
        this.derivedPulsePressure = derivedPulsePressure;
    }

    public Double getDerivedBmi() {
        return derivedBmi;
    }

    public void setDerivedBmi(Double derivedBmi) {
        this.derivedBmi = derivedBmi;
    }

    public Double getDerivedMap() {
        return derivedMap;
    }

    public void setDerivedMap(Double derivedMap) {
        this.derivedMap = derivedMap;
    }

    public String getRiskCategory() {
        return riskCategory;
    }

    public void setRiskCategory(String riskCategory) {
        this.riskCategory = riskCategory;
    }

    public LocalDateTime getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDateTime recordedAt) {
        this.recordedAt = recordedAt;
    }
}
