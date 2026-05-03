let currentSession = null;

let attendance = JSON.parse(localStorage.getItem("attendance")) || [];

function saveData() {
  localStorage.setItem("attendance", JSON.stringify(attendance));
}

function renderTable() {
  const table = document.getElementById("attendanceTable");

  if (!table) return;

  table.innerHTML = "";

  attendance.forEach(entry => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${entry.name}</td>
      <td>${entry.join}</td>
      <td>${entry.leave || "-"}</td>
      <td>${entry.duration || "-"}</td>
      <td>${entry.status || "-"}</td>
    `;

    table.appendChild(row);
  });
}

function joinClass() {
  const name = document.getElementById("name").value.trim();

  if (!name) {
    alert("Enter your name");
    return;
  }

  // 🚫 Prevent duplicate active session
  const alreadyActive = attendance.find(
    entry => entry.name === name && !entry.leave
  );

  if (alreadyActive) {
    alert("You already joined and haven't left!");
    return;
  }

  const now = new Date();

  currentSession = {
    name: name,
    join: now.toLocaleTimeString(),
    joinRaw: now
  };

  attendance.push(currentSession);

  saveData();
  renderTable();
}

function leaveClass() {
  if (!currentSession) {
    alert("You must join first!");
    return;
  }

  const now = new Date();
  const durationSec = Math.floor((now - currentSession.joinRaw) / 1000);

  let minutes = Math.floor(durationSec / 60);
  let seconds = durationSec % 60;

  currentSession.leave = now.toLocaleTimeString();
  currentSession.duration = `${minutes} min ${seconds} sec`;

  // ✅ 10 minutes rule
  currentSession.status =
    durationSec >= 600 ? "Present ✅" : "Absent ❌";

  currentSession = null;

  saveData();
  renderTable();
}

// 🧹 Clear all data
function clearData() {
  if (confirm("Delete all records?")) {
    localStorage.removeItem("attendance");
    attendance = [];
    renderTable();
  }
}

// 📊 Export CSV
function exportData() {
  let csv = "Name,Join,Leave,Duration,Status\n";

  attendance.forEach(entry => {
    csv += `${entry.name},${entry.join},${entry.leave || "-"},${entry.duration || "-"},${entry.status || "-"}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "attendance.csv";
  a.click();
}

// Run on load
window.onload = function () {
  renderTable();
};
function renderActiveStudents() {
  const activeDiv = document.getElementById("activeList");
  if (!activeDiv) return;

  activeDiv.innerHTML = ""; // Clear the old list

  // Filter: Only get students who joined but haven't left
  const activeStudents = attendance.filter(entry => !entry.leave);

  activeStudents.forEach(student => {
    const badge = document.createElement("span");
    badge.className = "active-badge"; // We can style this later
    badge.innerText = `👤 ${student.name}`;
    activeDiv.appendChild(badge);
  });
}