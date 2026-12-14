USE clinical_alert_system;

INSERT INTO patients
(csv_patient_id, patient_name, age, gender)
VALUES
('DEMO001', 'Arun Kumar', 45, 'Male'),
('DEMO002', 'Priya Sharma', 32, 'Female'),
('DEMO003', 'Rahul Das', 60, 'Male');

INSERT INTO measurements
(patient_id, heart_rate, respiratory_rate, temperature, spo2,
 systolic_bp, diastolic_bp, weight_kg, height_m,
 derived_hrv, derived_pulse_pressure, derived_bmi, derived_map,
 risk_category)
VALUES
(1, 88, 18, 37.0, 98, 120, 80, 70, 1.72, 45, 40, 23.66, 93.33, 'Low'),
(2, 105, 22, 37.8, 95, 135, 88, 62, 1.60, 35, 47, 24.22, 103.67, 'Medium'),
(3, 125, 28, 38.5, 90, 160, 100, 75, 1.68, 20, 60, 26.57, 120.00, 'High');

INSERT INTO alerts
(patient_id, priority, alert_message, recommended_action, mitigation_status)
VALUES
(1, 'Low', 'Routine monitoring required', 'Continue regular monitoring', 'Pending'),
(2, 'Medium', 'Elevated heart rate detected', 'Recheck vital signs', 'Pending'),
(3, 'High', 'Multiple abnormal vital signs detected', 'Immediate clinical assessment', 'Pending');