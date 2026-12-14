CREATE DATABASE IF NOT EXISTS clinical_alert_system;
USE clinical_alert_system;

CREATE TABLE IF NOT EXISTS patients (
    patient_id INT AUTO_INCREMENT PRIMARY KEY,
    csv_patient_id VARCHAR(255) UNIQUE,
    patient_name VARCHAR(255) NOT NULL,
    age INT,
    gender VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS measurements (
    measurement_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT,
    heart_rate INT,
    respiratory_rate INT,
    temperature DOUBLE,
    spo2 DOUBLE,
    systolic_bp INT,
    diastolic_bp INT,
    weight_kg DOUBLE,
    height_m DOUBLE,
    derived_hrv DOUBLE,
    derived_pulse_pressure INT,
    derived_bmi DOUBLE,
    derived_map DOUBLE,
    risk_category VARCHAR(255),
    recorded_at DATETIME(6)
);

CREATE TABLE IF NOT EXISTS alerts (
    alert_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT,
    priority VARCHAR(255),
    alert_message VARCHAR(255),
    recommended_action VARCHAR(255),
    mitigation_status VARCHAR(255),
    created_at DATETIME(6)
);