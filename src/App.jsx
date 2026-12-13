
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  // Patient form data
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    age: "",
    gender: "",
    heartRate: "",
    bloodPressure: "",
    oxygen: ""
  });

  // Saved patients
  const [patients, setPatients] = useState([]);

 

 const [searchTerm, setSearchTerm] = useState("");

const [currentPage, setCurrentPage] = useState(1);
const patientsPerPage = 10;

const [measurements, setMeasurements] = useState([]);


useEffect(() => {
  fetch("http://localhost:8080/api/patients")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch patients");
      }
      return response.json();
    })
    .then((data) => {
      setPatients(data);
    })
    .catch((error) => {
      console.error("Error fetching patients:", error);
    });
}, []);


useEffect(() => {
  fetch("http://localhost:8080/api/measurements")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch measurements");
      }
      return response.json();
    })
    .then((data) => {
      setMeasurements(data);
    })
    .catch((error) => {
      console.error("Error fetching measurements:", error);
    });
}, []);


const [selectedPatientId, setSelectedPatientId] = useState("");

const [viewPatientId, setViewPatientId] = useState(null);

const [contextFlags, setContextFlags] = useState({
  labAlert: false,
  medicationAlert: false,
  worseningTrend: false

});

const [clinicalAlerts, setClinicalAlerts] = useState(() => {
  const saved = localStorage.getItem("clinicalAlerts");
  return saved ? JSON.parse(saved) : [];
});

useEffect(() => {
  const cleanedAlerts = clinicalAlerts.filter(
    (alert) => alert.patientId !== "P0010"
  );

  if (cleanedAlerts.length !== clinicalAlerts.length) {
    setClinicalAlerts(cleanedAlerts);
  }
}, []);

const [alertFilter, setAlertFilter] = useState("All");

useEffect(() => {
  fetch("http://localhost:8080/api/alerts")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch alerts");
      }
      return response.json();
    })
    .then((data) => {
      setClinicalAlerts(data);
    })
    .catch((error) => {
      console.error("Error fetching alerts:", error);
    });
}, []);

useEffect(() => {
  localStorage.setItem(
    "clinicalAlerts",
    JSON.stringify(clinicalAlerts)
  );
}, [clinicalAlerts]);


useEffect(() => {
  localStorage.setItem("patients", JSON.stringify(patients));
}, [patients]);


// Load patient records from Kaggle CSV
useEffect(() => {
  const loadKagglePatients = async () => {
    try {
      const response = await fetch("/patients.csv");

      if (!response.ok) {
        throw new Error("Could not load patients.csv");
      }

      const csvText = await response.text();

      const rows = csvText.trim().split(/\r?\n/);

      const importedPatients = rows.slice(1, 51).map((row) => {
      const columns = row.split(",");
      const patientId = columns[0].trim();
      const patientName = columns[17].trim();

      return {
       id: patientId,
       patientId: patientId,
       name: patientName,

          heartRate: Number(columns[1]),
          respiratoryRate: Number(columns[2]),
          timestamp: columns[3],
          temperature: Number(columns[4]),
          oxygen: Number(columns[5]),

          systolicBP: Number(columns[6]),
          diastolicBP: Number(columns[7]),
          bloodPressure: `${columns[6]}/${columns[7]}`,

          age: Number(columns[8]),
          gender: columns[9],
          weight: Number(columns[10]),
          height: Number(columns[11]),

          hrv: Number(columns[12]),
          pulsePressure: Number(columns[13]),
          bmi: Number(columns[14]),
          map: Number(columns[15]),

          riskCategory: columns[16],
          source: "Kaggle"
        };
      });

      

     setPatients((previousPatients) => {
  const manualPatients = previousPatients.filter(
    (patient) => patient.source !== "Kaggle"
  );

  return [...manualPatients, ...importedPatients];
});

      console.log("Kaggle patients loaded:", importedPatients.length);

    } catch (error) {
      console.error("Dataset loading error:", error);
    }
  };

  loadKagglePatients();
}, []);


  const menuItems = [
    "Dashboard",
    "Patients",
    "Clinical Monitoring",
    "Alerts",
    "Alert History"
  ];

  
  // Update form values
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value
    });
  }

  // Save patient details
  function handleSubmit(event) {
    event.preventDefault();

    const newPatient = {
      ...formData
    };

    setPatients([...patients, newPatient]);

    setFormData({
      id: "",
      name: "",
      age: "",
      gender: "",
      heartRate: "",
      bloodPressure: "",
      oxygen: ""
    });

    alert("Patient registered successfully!");
  }


function handleContextChange(event) {
  const { name, checked } = event.target;

  setContextFlags({
    ...contextFlags,
    [name]: checked
  });
}


function generateAlert(event) {
  event.preventDefault();

  const patient = patients.find(
    (p) => p.patientId === Number(selectedPatientId)
  );

  if (!patient) {
    alert("Please select a registered patient.");
    return;
  }

  const latestMeasurement = measurements
    .filter((m) => m.patientId === patient.patientId)
    .sort((a, b) => b.measurementId - a.measurementId)[0];

  const reasons = [];

  if (contextFlags.labAlert) {
    reasons.push("Simulated lab-related alert");
  }

  if (contextFlags.medicationAlert) {
    reasons.push("Simulated medication-related alert");
  }

  if (contextFlags.worseningTrend) {
    reasons.push("Simulated worsening patient trend");
  }

  const score = reasons.length;

  let priority;

  if (score >= 2) {
    priority = "High";
  } else if (score === 1) {
    priority = "Medium";
  } else {
    priority = "Low";
  }

  const newAlert = {
    id: "AL-" + Date.now(),
    patientId: patient.csvPatientId,
    patientName: patient.patientName,
    heartRate: latestMeasurement?.heartRate ?? null,
    bloodPressure: latestMeasurement
      ? `${latestMeasurement.systolicBp}/${latestMeasurement.diastolicBp}`
      : "Not available",
    oxygen: latestMeasurement?.spo2 ?? null,
    priority: priority,
    reasons: reasons.length > 0
      ? reasons
      : ["No additional simulated context indicators selected"],
    date: new Date().toLocaleString()
  };

  setClinicalAlerts((previousAlerts) => [
    newAlert,
    ...previousAlerts
  ]);

  setContextFlags({
    labAlert: false,
    medicationAlert: false,
    worseningTrend: false
  });

  alert("Demonstration alert generated!");
}





const handleStatusChange = (alertId, newStatus) => {
  setClinicalAlerts((previousAlerts) =>
    previousAlerts.map((alertItem) =>
      alertItem.id === alertId
        ? { ...alertItem, status: newStatus }
        : alertItem
    )
  );
};






const filteredAlerts = clinicalAlerts.filter((alertItem) => {
  const matchesPriority =
    alertFilter === "All" ||
    alertItem.priority === alertFilter;

  const search = searchTerm.toLowerCase();

  const patient = patients.find(
    (p) => p.patientId === Number(alertItem.patientId)
  );

  const patientName =
    alertItem.patientName ||
    patient?.patientName ||
    "";

  const patientId =
    String(alertItem.patientId ?? "");

  const matchesSearch =
    patientName.toLowerCase().includes(search) ||
    patientId.toLowerCase().includes(search);

  return matchesPriority && matchesSearch;
});


// Patient search and pagination
const filteredPatients = patients
  .filter((patient) => patient.csvPatientId)
  .filter((patient) => {
    const search = searchTerm.toLowerCase();

    return (
      patient.csvPatientId.toLowerCase().includes(search) ||
      patient.patientName.toLowerCase().includes(search)
    );
  });

const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);

const startIndex = (currentPage - 1) * patientsPerPage;

const paginatedPatients = filteredPatients.slice(
  startIndex,
  startIndex + patientsPerPage
);





  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>CareAlert</h2>
        <p>Clinical Intelligence</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={activePage === item ? "active" : ""}
              onClick={() => setActivePage(item)}
            >
              {item}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main className="main-content">

        <header className="topbar">
          <h2>{activePage}</h2>
          <span>Clinical Alert Management</span>
        </header>

        {/* Dashboard Page */}
        {activePage === "Dashboard" && (
          <>
            <section className="welcome">
              <h1>Clinical Alert Prioritization</h1>
              <p>
                Multimodal Clinical Context Fusion for
                Risk-Based Alert Prioritization
              </p>
            </section>

            
<section className="summary-cards">

  <div className="summary-card">
    <h3>Total Patients</h3>
    <h1>
  {patients.filter((patient) => patient.csvPatientId).length}
</h1>
  </div>

  <div className="summary-card high">
    <h3>High Priority</h3>
    <h1>
      {clinicalAlerts.filter(
        (item) => item.priority === "High"
      ).length}
    </h1>
  </div>

  <div className="summary-card medium">
    <h3>Medium Priority</h3>
    <h1>
      {clinicalAlerts.filter(
        (item) => item.priority === "Medium"
      ).length}
    </h1>
  </div>

  <div className="summary-card low">
    <h3>Low Priority</h3>
    <h1>
      {clinicalAlerts.filter(
        (item) => item.priority === "Low"
      ).length}
    </h1>
  </div>

</section>


{/* Priority Distribution Chart */}
<section className="chart-section">

  <h2>Priority Distribution</h2>

  {["High", "Medium", "Low"].map((priority) => {
    const count = clinicalAlerts.filter(
      (item) => item.priority === priority
    ).length;

    const percentage = clinicalAlerts.length === 0
      ? 0
      : (count / clinicalAlerts.length) * 100;

    return (
      <div className="chart-row" key={priority}>
        <div className="chart-label">
          <span>{priority} Priority</span>
          <strong>{count}</strong>
        </div>

        <div className="chart-track">
          <div
            className={`chart-bar ${priority.toLowerCase()}-bar`}
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>
    );
  })}

</section>


{/* Mitigation Status Summary */}
<section className="summary-cards">

  <div className="summary-card">
    <h3>Pending Alerts</h3>
    <p>
      {clinicalAlerts.filter(
        (item) => (item.status || "Pending") === "Pending"
      ).length}
    </p>
  </div>

  <div className="summary-card">
    <h3>Under Review</h3>
    <p>
      {clinicalAlerts.filter(
        (item) => item.status === "Under Review"
      ).length}
    </p>
  </div>

  <div className="summary-card">
    <h3>Resolved Alerts</h3>
    <p>
      {clinicalAlerts.filter(
        (item) => item.status === "Resolved"
      ).length}
    </p>
  </div>

</section>




            
<section className="alerts-section">



  <h2>Recent Clinical Alerts</h2>

  <table>
    <thead>
      <tr>
        <th>Patient ID</th>
        <th>Heart Rate</th>
        <th>Blood Pressure</th>
        <th>Oxygen Level</th>
        <th>Priority</th>
      </tr>
    </thead>

    <tbody>

      {clinicalAlerts.slice(0, 5).map((alertItem) => (
        <tr key={alertItem.id}>
          <td>{alertItem.patientId}</td>
          <td>{alertItem.heartRate} bpm</td>
          <td>{alertItem.bloodPressure}</td>
          <td>
  {alertItem.oxygen !== null && alertItem.oxygen !== undefined
    ? `${Number(alertItem.oxygen).toFixed(2)}%`
    : "Not available"}
</td>

          <td>
            <span className={`priority ${alertItem.priority.toLowerCase()}-text`}>
              {alertItem.priority}
            </span>
          </td>
        </tr>
      ))}

      {clinicalAlerts.length === 0 && (
        <tr>
          <td colSpan="5">
            No demonstration alerts generated yet.
          </td>
        </tr>
      )}

    </tbody>
  </table>

</section>

          </>
        )}

        {/* Patient Registration Page */}
        {activePage === "Patients" && (
          <section className="page-section">

            <h1>Patient Registration</h1>
            <p className="page-description">
              Enter patient information for the demonstration system.
            </p>

            <form className="patient-form" onSubmit={handleSubmit}>

              <div className="form-grid">

                <div className="form-group">
                  <label>Patient ID</label>
                  <input
                    type="text"
                    name="id"
                    placeholder="Example: P004"
                    value={formData.id}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Patient Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter patient name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Age</label>
                  <input
                    type="number"
                    name="age"
                    placeholder="Enter age"
                    min="1"
                    max="120"
                    value={formData.age}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Heart Rate (bpm)</label>
                  <input
                    type="number"
                    name="heartRate"
                    placeholder="Enter heart rate"
                    value={formData.heartRate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Blood Pressure (mmHg)</label>
                  <input
                    type="text"
                    name="bloodPressure"
                    placeholder="Example: 120/80"
                    value={formData.bloodPressure}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Oxygen Saturation (SpO2 %)</label>
                  <input
                    type="number"
                    name="oxygen"
                    placeholder="Enter oxygen level"
                    min="0"
                    max="100"
                    value={formData.oxygen}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <button type="submit" className="save-button">
                Register Patient
              </button>

            </form>

            {/* Registered Patients Table */}
            <section className="alerts-section registered-section">
              <h2>Registered Patients</h2>

              <div className="form-group">
  <input
  type="text"
  placeholder="Search by Patient ID or Name..."
  value={searchTerm}
  onChange={(e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }}
/>
</div>

              <table>
                <thead>
                  <tr>
                    <th>Patient ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Heart Rate</th>
                    <th>Blood Pressure</th>
                    <th>SpO2</th>
                  </tr>
                </thead>

                <tbody>
                  



{paginatedPatients.map((patient) => {
  const latestMeasurement = measurements
    .filter((measurement) => measurement.patientId === patient.patientId)
    .sort((a, b) => b.measurementId - a.measurementId)[0];

  return (
    <tr
  key={patient.patientId}
  onClick={() => setViewPatientId(patient.patientId)}
  style={{ cursor: "pointer" }}
>
      <td>{patient.csvPatientId || patient.patientId}</td>
      <td>{patient.patientName}</td>
      <td>{patient.age}</td>
      <td>{patient.gender}</td>
      <td>{latestMeasurement ? `${latestMeasurement.heartRate} bpm` : "—"}</td>
      <td>
        {latestMeasurement
          ? `${latestMeasurement.systolicBp}/${latestMeasurement.diastolicBp}`
          : "—"}
      </td>
      <td>{latestMeasurement
  ? `${Number(latestMeasurement.spo2).toFixed(2)}%`
  : "—"}</td>
    </tr>
  );
})}



                  {patients.length === 0 && (
                    <tr>
                      <td colSpan="7">
                        No patients registered yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {viewPatientId && (
 
<div className="patient-details">
  {(() => {
    const patient = patients.find(
      (p) => p.patientId === viewPatientId
    );

    const latestMeasurement = measurements
      .filter((m) => m.patientId === viewPatientId)
      .sort((a, b) => b.measurementId - a.measurementId)[0];

    if (!patient) return null;

    return (
      <>
        <div className="details-header">
          <div>
            <h2>Patient Profile</h2>
            <p>Complete patient information and measurements</p>
          </div>

          <button onClick={() => setViewPatientId(null)}>
            Close Details
          </button>
        </div>

        <div className="details-section">
          <h3>Demographic Information</h3>
          <div className="details-grid">
            <p><strong>Patient ID:</strong> {patient.csvPatientId}</p>
            <p><strong>Name:</strong> {patient.patientName}</p>
            <p><strong>Age:</strong> {patient.age} years</p>
            <p><strong>Gender:</strong> {patient.gender}</p>
          </div>
        </div>

        {latestMeasurement ? (
          <>
            <div className="details-section">
              <h3>Vital Signs</h3>
              <div className="details-grid">
                <p><strong>Heart Rate:</strong> {latestMeasurement.heartRate} bpm</p>
                <p><strong>Respiratory Rate:</strong> {latestMeasurement.respiratoryRate ?? "Not available"}</p>
                <p><strong>Temperature:</strong> {latestMeasurement.temperature != null ? `${Number(latestMeasurement.temperature).toFixed(2)} °C` : "Not available"}</p>
                <p><strong>Blood Pressure:</strong> {latestMeasurement.systolicBp}/{latestMeasurement.diastolicBp} mmHg</p>
                <p><strong>SpO2:</strong> {Number(latestMeasurement.spo2).toFixed(2)}%</p>
              </div>
            </div>

            <div className="details-section">
              <h3>Derived Measurements</h3>
              <div className="details-grid">
                <p><strong>Weight:</strong> {latestMeasurement.weightKg != null ? `${Number(latestMeasurement.weightKg).toFixed(2)} kg` : "Not available"}</p>
                <p><strong>Height:</strong> {latestMeasurement.heightM != null ? `${Number(latestMeasurement.heightM).toFixed(2)} m` : "Not available"}</p>
                <p><strong>BMI:</strong> {latestMeasurement.derivedBmi != null ? Number(latestMeasurement.derivedBmi).toFixed(2) : "Not available"}</p>
                <p><strong>MAP:</strong> {latestMeasurement.derivedMap != null ? Number(latestMeasurement.derivedMap).toFixed(2) : "Not available"}</p>
                <p><strong>Pulse Pressure:</strong> {latestMeasurement.derivedPulsePressure != null ? `${Number(latestMeasurement.derivedPulsePressure).toFixed(2)} mmHg` : "Not available"}</p>
              </div>
            </div>

            <div className="details-section">
              <h3>Risk Information</h3>
              <p>
                <strong>Risk Category:</strong>{" "}
                {latestMeasurement.riskCategory || "Not available"}
              </p>
            </div>


            <div className="details-section">
  <h3>Measurement History</h3>

  

  <div className="table-container">
    <table>
      <thead>
        <tr>
          <th>Date & Time</th>
          <th>Heart Rate</th>
          <th>Blood Pressure</th>
          <th>SpO2</th>
          <th>Risk Category</th>
        </tr>
      </thead>

      <tbody>
        {measurements
          .filter((m) => m.patientId === viewPatientId)
          .sort(
            (a, b) =>
              new Date(b.recordedAt) - new Date(a.recordedAt)
          )
          .map((measurement) => (
            <tr key={measurement.measurementId}>
              <td>
                {measurement.recordedAt
                  ? new Date(measurement.recordedAt).toLocaleString()
                  : "Not available"}
              </td>
              <td>{measurement.heartRate} bpm</td>
              <td>
                {measurement.systolicBp}/{measurement.diastolicBp} mmHg
              </td>
              <td>{Number(measurement.spo2).toFixed(2)}%</td>
              <td>{measurement.riskCategory || "Not available"}</td>
            </tr>
          ))}
      </tbody>
    </table>
  </div>
</div>
          </>
        ) : (
          <p>No measurements available.</p>
        )}
      </>
    );
  })()}
</div>

)}

              <div className="pagination">

  <button
    onClick={() => setCurrentPage(currentPage - 1)}
    disabled={currentPage === 1}
  >
    Previous
  </button>

  <span>
    Page {currentPage} of {totalPages}
  </span>

  <button
    onClick={() => setCurrentPage(currentPage + 1)}
    disabled={currentPage === totalPages || totalPages === 0}
  >
    Next
  </button>

</div>
            </section>

          </section>
        )}


{/* Clinical Monitoring Page */}
{activePage === "Clinical Monitoring" && (
  <section className="page-section">

    <h1>Clinical Monitoring</h1>

    <p className="page-description">
      Demonstration of patient context integration and alert prioritization.
    </p>

    <form className="patient-form" onSubmit={generateAlert}>

      <h2>Select Patient</h2>

      <div className="form-group">
        <label>Registered Patient</label>

        <select
          value={selectedPatientId}
          onChange={(e) => setSelectedPatientId(e.target.value)}
          required
        >
          <option value="">Select a patient</option>

          {patients
  .filter((patient) => patient.csvPatientId)
  .map((patient) => (
    <option
      key={patient.patientId}
      value={patient.patientId}
    >
      {patient.csvPatientId} - {patient.patientName}
    </option>
  ))}
        </select>
      </div>

      {selectedPatientId && (
  <div className="patient-details">
    {(() => {
      const patient = patients.find(
        (p) => p.patientId === Number(selectedPatientId)
      );

      const latestMeasurement = measurements
        .filter(
          (m) => m.patientId === Number(selectedPatientId)
        )
        .sort((a, b) => b.measurementId - a.measurementId)[0];

      if (!patient) return null;

      return (
        <>
          <h3>Patient Measurements</h3>

          <p>
            <strong>Patient ID:</strong> {patient.csvPatientId}
          </p>

          <p>
            <strong>Patient Name:</strong> {patient.patientName}
          </p>

          {latestMeasurement ? (
            <>
              <p>
                <strong>Heart Rate:</strong>{" "}
                {latestMeasurement.heartRate} bpm
              </p>

              <p>
                <strong>Blood Pressure:</strong>{" "}
                {latestMeasurement.systolicBp}/
                {latestMeasurement.diastolicBp} mmHg
              </p>

              <p>
                <strong>Oxygen Saturation:</strong>{" "}
                {Number(latestMeasurement.spo2).toFixed(2)}%
              </p>

              <p>
                <strong>Risk Category:</strong>{" "}
                {latestMeasurement.riskCategory || "Not available"}
              </p>
            </>
          ) : (
            <p>No measurements available.</p>
          )}
        </>
      );
    })()}
  </div>
)}

      <h2 className="context-heading">
        Additional Context Indicators
      </h2>

      <p className="page-description">
        Select simulated indicators for this demonstration.
      </p>

      <div className="context-options">

        <label>
          <input
            type="checkbox"
            name="labAlert"
            checked={contextFlags.labAlert}
            onChange={handleContextChange}
          />
          Lab-related alert
        </label>

        <label>
          <input
            type="checkbox"
            name="medicationAlert"
            checked={contextFlags.medicationAlert}
            onChange={handleContextChange}
          />
          Medication-related alert
        </label>

        <label>
          <input
            type="checkbox"
            name="worseningTrend"
            checked={contextFlags.worseningTrend}
            onChange={handleContextChange}
          />
          Worsening trend
        </label>

      </div>

      <button type="submit" className="save-button">
        Generate Demonstration Alert
      </button>

    </form>

    <section className="alerts-section">
      <h2>Generated Alert History</h2>

      <table>
        <thead>
          <tr>
            <th>Patient ID</th>
            <th>Patient Name</th>
            <th>Priority</th>
            <th>Reasons</th>
          </tr>
        </thead>

        <tbody>
          {clinicalAlerts.map((alertItem) => (
            <tr key={alertItem.id}>
              <td>{alertItem.patientId}</td>
              <td>{alertItem.patientName}</td>

              <td>
                <span className={`priority ${alertItem.priority.toLowerCase()}-text`}>
                  {alertItem.priority}
                </span>
              </td>

              <td>{alertItem.reasons.join(", ")}</td>
            </tr>
          ))}

          {clinicalAlerts.length === 0 && (
            <tr>
              <td colSpan="4">
                No demonstration alerts generated yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>

  </section>
)}




{/* Alerts Management Page */}
{activePage === "Alerts" && (
  <section className="page-section">

    <h1>Alerts Management</h1>

    <p className="page-description">
      View and filter generated demonstration alerts.
    </p>

    <section className="alerts-section">

      <div className="alert-header">
        <h2>Clinical Alerts</h2>

        <select
          value={alertFilter}
          onChange={(e) => setAlertFilter(e.target.value)}
        >
          <option value="All">All Priorities</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>
      </div>

      <table>
        <thead>
          <tr>
            <th>Patient ID</th>
            <th>Patient Name</th>
            <th>Heart Rate</th>
            <th>Blood Pressure</th>
            <th>Oxygen</th>
            <th>Priority</th>
            <th>Reasons</th>
            <th>Recommended Action</th>
            <th>Mitigation Status</th>
          </tr>
        </thead>

        <div className="form-group">
  <input
    type="text"
    placeholder="Search by Patient ID or Name..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />
</div>

        <tbody>
          {filteredAlerts.map((alertItem) => (
            <tr key={alertItem.id}>
              <td>{alertItem.patientId}</td>
              <td>{alertItem.patientName}</td>
              <td>{alertItem.heartRate} bpm</td>
              <td>{alertItem.bloodPressure}</td>
              <td>
  {alertItem.oxygen !== null && alertItem.oxygen !== undefined
    ? `${Number(alertItem.oxygen).toFixed(2)}%`
    : "Not available"}
</td>

              <td>
                <span className={`priority ${alertItem.priority.toLowerCase()}-text`}>
                  {alertItem.priority}
                </span>
              </td>

              <td>{alertItem.reasons.join(", ")}</td>

              <td>
                {alertItem.priority === "High"
                  ? "Prompt review and escalation for appropriate assessment."
                  : alertItem.priority === "Medium"
                  ? "Review the alert and monitor relevant measurements."
                  : "Record the alert and continue routine monitoring."}
              </td>
              <td>
  <select
    value={alertItem.status || "Pending"}
    onChange={(e) =>
      handleStatusChange(alertItem.id, e.target.value)
    }
  >
    <option value="Pending">Pending</option>
    <option value="Under Review">Under Review</option>
    <option value="Resolved">Resolved</option>
  </select>
</td>
            </tr>
          ))}

          {filteredAlerts.length === 0 && (
            <tr>
              <td colSpan="9">
                No alerts found for this priority.
              </td>
            </tr>
          )}
        </tbody>
      </table>

    </section>
  </section>
)}




{/* Alert History Page */}
{activePage === "Alert History" && (
  <section className="page-section">

    <h1>Alert History</h1>

    <p className="page-description">
      Review previously generated demonstration alerts.
    </p>

    <section className="alerts-section">

      <h2>Complete Alert Records</h2>

      <table>
        <thead>
          <tr>
            <th>Patient ID</th>
            <th>Patient Name</th>
            <th>Date and Time</th>
            <th>Priority</th>
            <th>Reasons</th>
            <th>Mitigation Status</th>
          </tr>
        </thead>

        <tbody>
          {clinicalAlerts.map((alertItem) => (
            <tr key={alertItem.id}>

              <td>{alertItem.patientId}</td>

              <td>{alertItem.patientName}</td>

              <td>{alertItem.date}</td>

              <td>
                <span className={`priority ${alertItem.priority.toLowerCase()}-text`}>
                  {alertItem.priority}
                </span>
              </td>

              <td>{alertItem.reasons.join(", ")}</td>
              <td>{alertItem.status || "Pending"}</td>

            </tr>
          ))}

          {clinicalAlerts.length === 0 && (
            <tr>
              <td colSpan="5">
                No alert history available.
              </td>
            </tr>
          )}
        </tbody>

      </table>
      

    </section>

  </section>
)}



{/* Other pages - placeholders for now */}
{activePage !== "Dashboard" &&
 activePage !== "Patients" &&
 activePage !== "Clinical Monitoring" &&
 activePage !== "Alerts" &&
 activePage !== "Alert History" && (
  <section className="page-section">
    <h1>{activePage}</h1>
    <p className="page-description">
      This module will be implemented in the next development stage.
    </p>
  </section>
)}
        
        <footer>
          Academic Prototype | Clinical Decision Support Demonstration
        </footer>

      </main>
    </div>
  );
}

export default App;
