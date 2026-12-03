const API = '/api/v1/hostel-students';
const path = window.location.pathname;
let allStudentsData = []; // Global store for search filtering

/* ================= TOAST & MODALS ================= */
function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toastContainer');
    if(!toastContainer) return;
    const bgClass = type === 'success' ? 'bg-success' : 'bg-danger';
    const icon = type === 'success' ? 'bi-check-circle' : 'bi-exclamation-circle';
    const toastHtml = `
        <div class="toast align-items-center text-white ${bgClass} border-0 shadow" role="alert">
          <div class="d-flex">
            <div class="toast-body fw-medium"><i class="bi ${icon} me-2"></i> ${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
          </div>
        </div>`;
    toastContainer.insertAdjacentHTML('beforeend', toastHtml);
    const toastElement = toastContainer.lastElementChild;
    const toast = new bootstrap.Toast(toastElement, { delay: 3000 });
    toast.show();
    toastElement.addEventListener('hidden.bs.toast', () => toastElement.remove());
}

let pendingAction = null;
window.showConfirmModal = function(title, message, actionCallback) {
    const modalEl = document.getElementById('confirmModal');
    if(!modalEl) return; 
    document.getElementById('confirmTitle').innerText = title;
    document.getElementById('confirmMessage').innerText = message;
    pendingAction = actionCallback;
    new bootstrap.Modal(modalEl).show();
}

document.addEventListener('DOMContentLoaded', () => {
    const confirmBtn = document.getElementById('confirmBtn');
    if(confirmBtn) {
        confirmBtn.addEventListener('click', async function() {
            if (pendingAction) { await pendingAction(); pendingAction = null; }
            try { bootstrap.Modal.getInstance(document.getElementById('confirmModal')).hide(); } catch (e) {}
        });
    }
});

/* ================= GLOBAL HELPERS ================= */
const ROOM_RE = /^[A-Z]-[0-9]{3}$/;
const NAME_RE = /^[A-Za-z][A-Za-z .]*$/;
function setErr(inputId, errId, msg) { document.getElementById(inputId).classList.add('is-invalid'); document.getElementById(errId).textContent = msg; }
function setOk(inputId, errId) { document.getElementById(inputId).classList.remove('is-invalid'); document.getElementById(errId).textContent = ''; }

/* ================= 1. DYNAMIC DASHBOARD ================= */
if (path.includes('index.html') || path.endsWith('/')) {
    
    // 1. Live Clock
    setInterval(() => {
        const now = new Date();
        const clockEl = document.getElementById('liveClock');
        const dateEl = document.getElementById('liveDate');
        const greetEl = document.getElementById('greeting');
        
        if(clockEl) {
            clockEl.innerText = now.toLocaleTimeString('en-US', { hour12: false });
            dateEl.innerText = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' });
            
            // Dynamic Greeting based on time
            const hour = now.getHours();
            let greeting = "Dashboard Overview";
            if (hour < 12) greeting = "Good Morning, Admin";
            else if (hour < 18) greeting = "Good Afternoon, Admin";
            else greeting = "Good Evening, Admin";
            greetEl.innerText = greeting;
        }
    }, 1000);

    // 2. Fetch Data & Render Dashboard
    fetch(`${API}?size=1000`) 
        .then(res => res.json())
        .then(data => {
            let students = data.content !== undefined ? data.content : data; 
            let totalElements = data.totalElements !== undefined ? data.totalElements : students.length;
            
            let totalCollected = 0, totalPending = 0;
            students.forEach(s => {
                totalCollected += s.feesPaid;
                totalPending += s.pendingFees;
            });
            
            // Update Cards
            document.getElementById('statStudents').innerText = totalElements;
            document.getElementById('statCollected').innerText = "₹" + totalCollected.toLocaleString();
            document.getElementById('statPending').innerText = "₹" + totalPending.toLocaleString();

            // 3. Render Doughnut Chart
            const ctx = document.getElementById('revenueChart').getContext('2d');
            new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: ['Collected', 'Pending'],
                    datasets: [{
                        data: [totalCollected, totalPending],
                        backgroundColor: ['#10b981', '#ef4444'],
                        borderWidth: 0,
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    cutout: '70%',
                    plugins: {
                        legend: { position: 'bottom' }
                    }
                }
            });

            // 4. Render Dynamic Activity Feed (Sort by ID Descending to get newest)
            const recent = [...students].sort((a, b) => b.studentId - a.studentId).slice(0, 3);
            const feedHtml = recent.map(s => `
                <div class="activity-item">
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="name"><i class="bi bi-person-plus-fill text-primary me-2"></i> ${s.studentName}</span>
                        <span class="time">ID: #${s.studentId}</span>
                    </div>
                    <div class="small text-muted mt-1">Assigned to Room <b>${s.roomNumber}</b></div>
                </div>
            `).join('');
            document.getElementById('activityFeed').innerHTML = feedHtml || '<p class="text-muted">No recent activity.</p>';
        })
        .catch(err => console.error("Dashboard error:", err));
}

/* ================= 2. ADD / EDIT PAGE ================= */
if (path.includes('add.html')) {
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('id');

    window.cancelAdd = function() {
        showConfirmModal("Cancel Action", "Are you sure you want to cancel?", () => { window.location.href = 'manage.html'; });
    }

    document.getElementById('sName').addEventListener('input', e => e.target.value = e.target.value.replace(/[^A-Za-z .]/g, ''));
    document.getElementById('sRoom').addEventListener('input', e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''));
    ['sTotal', 'sPaid'].forEach(id => {
        document.getElementById(id).addEventListener('keydown', e => {
            if (e.key === '-' || e.key === 'e' || e.key === 'E') e.preventDefault();
        });
    });

    if (editId) {
        document.getElementById('formHeader').innerText = "Update Student Record";
        document.getElementById('submitBtn').innerText = "Update Student";
        document.getElementById('submitBtn').classList.replace('btn-primary', 'btn-success');
        fetch(`${API}/${editId}`).then(r => r.json()).then(s => {
            document.getElementById('sName').value = s.studentName;
            document.getElementById('sRoom').value = s.roomNumber;
            document.getElementById('sDate').value = s.admissionDate;
            document.getElementById('sTotal').value = s.totalFees;
            document.getElementById('sPaid').value = s.feesPaid;
        });
    }

    document.getElementById('studentForm').addEventListener('submit', async e => {
        e.preventDefault();
        let ok = true;
        const name  = document.getElementById('sName').value.trim();
        const room  = document.getElementById('sRoom').value.trim();
        const date  = document.getElementById('sDate').value;
        const total = parseFloat(document.getElementById('sTotal').value);
        const paid  = parseFloat(document.getElementById('sPaid').value);

        if (!name) { setErr('sName','sNameError','Name required'); ok = false; }
        else if (!NAME_RE.test(name)) { setErr('sName','sNameError','Only letters allowed'); ok = false; }
        else setOk('sName','sNameError');

        if (!room) { setErr('sRoom','sRoomError','Room required'); ok = false; }
        else if (!ROOM_RE.test(room)) { setErr('sRoom','sRoomError','Format: A-101'); ok = false; }
        else setOk('sRoom','sRoomError');

        if (!date) { setErr('sDate','sDateError','Date required'); ok = false; } else setOk('sDate','sDateError');
        if (isNaN(total) || total < 0) { setErr('sTotal','sTotalError','Must be ≥ 0'); ok = false; } else setOk('sTotal','sTotalError');
        if (isNaN(paid) || paid < 0) { setErr('sPaid','sPaidError','Must be ≥ 0'); ok = false; }
        else if (paid > total) { setErr('sPaid','sPaidError','Paid > Total'); ok = false; } else setOk('sPaid','sPaidError');

        if (!ok) return;

        const body = { studentName: name, roomNumber: room, admissionDate: date, feesPaid: paid, totalFees: total };
        let url = editId ? `${API}/${editId}` : API;
        let method = editId ? 'PUT' : 'POST';

        const submitData = async () => {
            try {
                const res = await fetch(url, { method: method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
                if (res.ok) window.location.href = `manage.html?msg=${encodeURIComponent(editId ? "Student updated" : "Student added")}`;
                else {
                    const err = await res.json();
                    showToast(err.error || "Failed to save", "danger");
                }
            } catch (err) { showToast("Network error.", "danger"); }
        };

        if (editId) showConfirmModal("Confirm Update", "Save these changes?", submitData);
        else submitData();
    });
}

/* ================= 3. MANAGE PAGE WITH SEARCH ================= */
if (path.includes('manage.html')) {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('msg')) {
        showToast(urlParams.get('msg'), 'success');
        window.history.replaceState({}, document.title, window.location.pathname); 
    }

    window.loadStudents = async function() {
        document.getElementById('selectAll').checked = false;
        const res = await fetch(`${API}?size=1000`); 
        const data = await res.json();
        allStudentsData = data.content !== undefined ? data.content : data; 
        renderTable(allStudentsData);
    }

    // New Function to Render Table (so we can reuse it for search)
    window.renderTable = function(students) {
        document.getElementById('studentTable').innerHTML = students.map(s => `
            <tr onclick="toggleRow(this)" style="cursor: pointer;">
              <td class="text-center" onclick="event.stopPropagation()">
                  <input type="checkbox" class="form-check-input row-checkbox" value="${s.studentId}">
              </td>
              <td>${s.studentId}</td>
              <td class="fw-bold">${s.studentName}</td>
              <td><span class="badge bg-secondary">${s.roomNumber}</span></td>
              <td>${s.admissionDate}</td>
              <td>₹${s.totalFees}</td>
              <td class="${s.pendingFees > 0 ? 'text-danger fw-bold' : 'text-success'}">₹${s.pendingFees}</td>
              <td onclick="event.stopPropagation()">
                <a href="add.html?id=${s.studentId}" class="btn-action btn-edit" title="Edit"><i class="bi bi-pencil-fill"></i></a>
                <button class="btn-action btn-delete" onclick="delStudent(${s.studentId})" title="Delete"><i class="bi bi-trash-fill"></i></button>
              </td>
            </tr>`).join('') || '<tr><td colspan="8" class="text-center py-4 text-muted">No records found</td></tr>';
    }

    // Dynamic Search Filter
    window.filterTable = function() {
        const query = document.getElementById('searchInput').value.toLowerCase();
        const filtered = allStudentsData.filter(s => 
            s.studentName.toLowerCase().includes(query) || 
            s.roomNumber.toLowerCase().includes(query)
        );
        renderTable(filtered);
    }

    window.toggleRow = function(row) {
        const checkbox = row.querySelector('.row-checkbox');
        if(checkbox) checkbox.checked = !checkbox.checked;
    }

    window.toggleAll = function(source) {
        document.querySelectorAll('.row-checkbox').forEach(cb => cb.checked = source.checked);
    }

    window.delStudent = function(id) {
        showConfirmModal("Delete Student", "Delete this record permanently?", async () => {
            await fetch(`${API}/${id}`, { method: 'DELETE' });
            showToast("Student deleted", "success");
            loadStudents(); 
        });
    }

    window.deleteSelected = function() {
        const checkboxes = document.querySelectorAll('.row-checkbox:checked');
        if (checkboxes.length === 0) return showToast("Select at least one student.", "danger");
        
        showConfirmModal("Delete Selected", `Delete ${checkboxes.length} student(s)?`, async () => {
            const promises = Array.from(checkboxes).map(cb => fetch(`${API}/${cb.value}`, { method: 'DELETE' }));
            await Promise.all(promises);
            showToast(`${checkboxes.length} students deleted`, "success");
            loadStudents();
        });
    }

    loadStudents(); 
}

/* ================= 4. REPORTS PAGE ================= */
if (path.includes('reports.html')) {
    function renderReport(title, list) {
      if (!Array.isArray(list)) return;
      const rows = list.map(s => `
        <tr>
          <td>${s.studentId}</td><td class="fw-bold">${s.studentName}</td><td>${s.roomNumber}</td>
          <td>${s.admissionDate}</td><td>₹${s.totalFees}</td>
          <td class="${s.pendingFees>0?'text-danger fw-bold':'text-success'}">₹${s.pendingFees}</td>
        </tr>`).join('');

      document.getElementById('reportBox').innerHTML = `
        <div class="card mt-4 shadow-sm border-0">
          <div class="card-header bg-white border-bottom-0 pt-4 pb-0">
            <h5 class="fw-bold text-dark">${title} <span class="badge bg-primary ms-2">${list.length}</span></h5>
          </div>
          <div class="card-body p-0">
            <table class="table table-hover mb-0">
              <thead class="table-light"><tr><th>ID</th><th>Name</th><th>Room</th><th>Admission</th><th>Total</th><th>Pending</th></tr></thead>
              <tbody>${rows || '<tr><td colspan="6" class="text-center py-4">No records found</td></tr>'}</tbody>
            </table>
          </div>
        </div>`;
    }

    window.reportPending = async function() {
      const amount = document.getElementById('pendingAmount').value;
      if (!amount) return showToast("Enter an amount.", "danger");
      try {
          const res = await fetch(`${API}/reports/pending-fees?amount=${amount}`);
          const data = await res.json();
          if (data.length === 0) document.getElementById('reportBox').innerHTML = `<div class="alert alert-warning mt-4">No students with pending fee > ₹${amount}.</div>`;
          else renderReport(`Pending Fees > ₹${amount}`, data);
      } catch(e) { showToast("Failed to fetch", "danger"); }
    }

    window.reportRoom = async function() {
      const room = document.getElementById('roomFilter').value.trim();
      if (!room) return showToast("Enter room number", "danger");
      try {
          const res = await fetch(`${API}/reports/room?roomNo=${encodeURIComponent(room)}`);
          const data = await res.json();
          renderReport(`Room: ${room}`, data);
      } catch(e) { showToast("Failed to fetch", "danger"); }
    }

    window.reportRange = async function() {
      const start = document.getElementById('dateFrom').value;
      const end   = document.getElementById('dateTo').value;
      if (!start || !end) return showToast("Select both dates.", "danger");
      if (start > end) return showToast("Start date must be before end date.", "danger");
      try {
          const res = await fetch(`${API}/reports/admissions?start=${start}&end=${end}`);
          if (!res.ok) { const err = await res.json(); return showToast(err.error || "Failed", "danger"); }
          const data = await res.json();
          if (data.length === 0) document.getElementById('reportBox').innerHTML = `<div class="alert alert-warning mt-4">No admissions found between ${start} and ${end}.</div>`;
          else renderReport(`Admissions: ${start} to ${end}`, data);
      } catch(e) { showToast("Failed to fetch", "danger"); }
    }
}