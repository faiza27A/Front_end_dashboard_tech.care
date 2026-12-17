const API_URL = "https://fedskillstest.coalitiontechnologies.workers.dev/";
const API_USERNAME = "coalition";
const API_PASSWORD = "skills-test";

let bloodPressureChart;

document.addEventListener("DOMContentLoaded", loadPatientDashboard);

async function loadPatientDashboard() {
  try {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        "Authorization": `Basic ${btoa(`${API_USERNAME}:${API_PASSWORD}`)}`,
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`The patient API returned status ${response.status}.`);
    }

    const patients = await response.json();
    const jessica = patients.find(patient =>
      String(patient.name || "").trim().toLowerCase() === "jessica taylor"
    );

    if (!jessica) {
      throw new Error("Jessica Taylor was not found in the API response.");
    }

    renderPatientList(patients);
    renderPatientProfile(jessica);
    renderDiagnosisHistory(jessica);
    renderDiagnosticList(jessica);
    renderLabResults(jessica);
  } catch (error) {
    console.error("Dashboard loading error:", error);
    showError("Unable to load patient information. Please check your connection and try again.");
    showEmptyStates();
  }
}

function renderPatientList(patients) {
  const container = document.getElementById("patients-list");
  container.innerHTML = patients.map(patient => `
    
    <article class="patient-row ${patient.name?.trim().toLowerCase() === "jessica taylor" ? "selected" : ""}">
      <img src="${safeImage(patient.profile_picture)}" alt="">
      <div class="patient-copy">
        <strong>${escapeHTML(patient.name || "Jessica Taylor")}</strong>
        <span>${escapeHTML(patient.gender || "—")}, ${escapeHTML(patient.age ?? calculateAge(patient.date_of_birth))} years</span>
      </div>
      <span class="patient-more" aria-hidden="true">•••</span>
    </article>
  `).join("");
}

function renderPatientProfile(patient) {
  document.getElementById("patient-name").textContent = patient.name || "Jessica Taylor";
  document.getElementById("patient-photo").src = safeImage(patient.profile_picture);
  document.getElementById("patient-dob").textContent = formatDate(patient.date_of_birth);
  document.getElementById("patient-gender").textContent = patient.gender || "—";
  document.getElementById("patient-phone").textContent = patient.phone_number || "—";
  document.getElementById("patient-emergency").textContent = patient.emergency_contact || "—";
  document.getElementById("patient-insurance").textContent = patient.insurance_type || "—";
}

function renderDiagnosisHistory(patient) {
  const history = Array.isArray(patient.diagnosis_history) ? patient.diagnosis_history : [];
  const chronological = [...history].reverse();
  const labels = chronological.map(item => `${item.month || ""} ${item.year || ""}`.trim());
  const systolic = chronological.map(item => Number(item.blood_pressure?.systolic?.value ?? 0));
  const diastolic = chronological.map(item => Number(item.blood_pressure?.diastolic?.value ?? 0));

  const latest = history[0];
  if (latest) {
    setText("systolic-value", latest.blood_pressure?.systolic?.value ?? "—");
    setText("systolic-level", latest.blood_pressure?.systolic?.levels ?? "Latest reading");
    setText("diastolic-value", latest.blood_pressure?.diastolic?.value ?? "—");
    setText("diastolic-level", latest.blood_pressure?.diastolic?.levels ?? "Latest reading");
    setText("respiratory-value", latest.respiratory_rate?.value ?? "—");
    setText("respiratory-level", latest.respiratory_rate?.levels ?? "Latest reading");
    setText("temperature-value", latest.temperature?.value ?? "—");
    setText("temperature-level", latest.temperature?.levels ?? "Latest reading");
    setText("heart-value", latest.heart_rate?.value ?? "—");
    setText("heart-level", latest.heart_rate?.levels ?? "Latest reading");
  }

  const canvas = document.getElementById("blood-pressure-chart");
  if (bloodPressureChart) bloodPressureChart.destroy();
  bloodPressureChart = new Chart(canvas, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Systolic",
          data: systolic,
          borderColor: "#e66fd2",
          backgroundColor: "#e66fd2",
          borderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.38
        },
        {
          label: "Diastolic",
          data: diastolic,
          borderColor: "#8b78f9",
          backgroundColor: "#8b78f9",
          borderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.38
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: "index" },
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: "#173b49", padding: 10, displayColors: true }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: "#52636d", maxRotation: 0, autoSkip: true, font: { size: 9 } }
        },
        y: {
          min: 40,
          max: 180,
          ticks: { stepSize: 20, color: "#52636d", font: { size: 9 } },
          grid: { color: "rgba(90, 100, 120, .12)" }
        }
      }
    }
  });
}

function renderDiagnosticList(patient) {
  const rows = Array.isArray(patient.diagnostic_list) ? patient.diagnostic_list : [];
  const body = document.getElementById("diagnostic-rows");
  if (!rows.length) {
    body.innerHTML = '<tr><td colspan="3" class="muted">No diagnostic information available.</td></tr>';
    return;
  }
  body.innerHTML = rows.map(item => `
    <tr>
      <td>${escapeHTML(item.name || "—")}</td>
      <td>${escapeHTML(item.description || "—")}</td>
      <td><span class="status-pill">${escapeHTML(item.status || "—")}</span></td>
    </tr>
  `).join("");
}

function renderLabResults(patient) {
  const results = Array.isArray(patient.lab_results) ? patient.lab_results : [];
  const list = document.getElementById("lab-results");
  if (!results.length) {
    list.innerHTML = '<li class="muted">No lab results available.</li>';
    return;
  }
  list.innerHTML = results.map(result => `
    <li><span>${escapeHTML(result)}</span><span class="lab-download" aria-hidden="true">⇩</span></li>
  `).join("");
}

function showEmptyStates() {
  document.getElementById("patients-list").innerHTML = '<div class="loading-line">Patient information unavailable.</div>';
  document.getElementById("diagnostic-rows").innerHTML = '<tr><td colspan="3" class="muted">Unable to load diagnosis.</td></tr>';
  document.getElementById("lab-results").innerHTML = '<li class="muted">Unable to load lab results.</li>';
}

function showError(message) {
  const toast = document.getElementById("error-message");
  toast.textContent = message;
  toast.classList.add("show");
}

function setText(id, value) {
  document.getElementById(id).textContent = value == null || value === "" ? "—" : value;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function calculateAge(value) {
  if (!value) return "—";
  const birth = new Date(value);
  if (Number.isNaN(birth.getTime())) return "—";
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const beforeBirthday = today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate());
  if (beforeBirthday) age--;
  return age;
}

function safeImage(value) {
  return typeof value === "string" && /^https:\/\//i.test(value)
    ? value
    : "https://i.pravatar.cc/160?img=47";
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}
