// --- 1. ADD YOUR TELEGRAM INFO HERE ---
const myToken = "8629265769:AAEOEzwVNJfj_aZMxOHntSvb7f4oD-5zJ64"; // From BotFather
const myGroup = "-1003721521415";    // Starts with -100

let currentSession = null;
let attendance = JSON.parse(localStorage.getItem("attendance")) || [];

// --- 2. NEW TELEGRAM FUNCTION ---
async function notifyTelegram(message) {
  const url = `https://api.telegram.org/bot${myToken}/sendMessage?chat_id=${myGroup}&text=${encodeURIComponent(message)}&parse_mode=Markdown`;
  try {
    await fetch(url);
  } catch (e) {
    console.error("Telegram error:", e);
  }
}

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
  
  // Update the visual list of people currently in chat
  renderActiveStudents(); 
}

function joinClass() {
  const name = document.getElementById("name").value.trim();

  if (!name) {
    alert("Enter your name");
    return;
  }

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

  // --- 3. TELEGRAM JOIN NOTIFICATION ---
  notifyTelegram(`✅ *${name}* has joined the class!`);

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

  currentSession.status =
    durationSec >= 600 ? "Present ✅" : "Absent ❌";

  // --- 4. TELEGRAM LEAVE NOTIFICATION ---
  notifyTelegram(`❌ *${currentSession.name}* has left. (Duration: ${currentSession.duration})`);

  currentSession = null;
  saveData();
  renderTable();
}

function clearData() {
  if (confirm("Delete all records?")) {
    localStorage.removeItem("attendance");
    attendance = [];
    renderTable();
  }
}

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

function renderActiveStudents() {
  const activeDiv = document.getElementById("activeList");
  if (!activeDiv) return;

  activeDiv.innerHTML = ""; 

  const activeStudents = attendance.filter(entry => !entry.leave);

  activeStudents.forEach(student => {
    const badge = document.createElement("span");
    badge.className = "active-badge"; 
    badge.innerText = `👤 ${student.name}`;
    activeDiv.appendChild(badge);
  });
}

window.onload = function () {
  renderTable();
};