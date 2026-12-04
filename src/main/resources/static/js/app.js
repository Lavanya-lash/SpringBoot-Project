const API = '/api/v1/hostel-students';
const path = window.location.pathname;
let allStudentsData = [];

/* ================= UTILS & TOASTS ================= */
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

/* ================= 1. DYNAMIC DASHBOARD ================= */
if (path.includes('index.html') || path.endsWith('/')) {
    
    // Dynamic Live Clock
    setInterval(() => {
        const now = new Date();
        if(document.getElementById('liveClock')) {
            document.getElementById('liveClock').innerText = now.toLocaleTimeString('en-US', { hour12: false });
            document.getElementById('liveDate').innerText = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' });
        }
    }, 1000);

    fetch(`${API}?size=1000`).then(res => res.json()).then(data => {
        let students = data.content !== undefined ? data.content : data; 
        let totalElements = data.totalElements !== undefined ? data.totalElements : students.length;
        let totalCollected = 0, totalPending = 0;
        
        students.forEach(s => { totalCollected += s.feesPaid; totalPending += s.pendingFees; });
        
        document.getElementById('statStudents').innerText = totalElements;
        document.getElementById('statCollected').innerText = "₹" + totalCollected.toLocaleString();
        document.getElementById('statPending').innerText = "₹" + totalPending.toLocaleString();

        // Dynamic Chart.js Rendering
        const ctx = document.getElementById('revenueChart');
        if(ctx) {
            new Chart(ctx.getContext('2d'), {
                type: 'doughnut',
                data: {
                    labels: ['Collected', 'Pending'],
                    datasets: [{ 
                        data: [totalCollected, totalPending], 
                        backgroundColor: ['#10b981', '#f43f5e'], 
                        borderWidth: 2,
                        borderColor: '#1e293b',
                        hoverOffset: 8 
                    }]
                },
                options: { 
                    responsive: true, 
                    cutout: '75%', 
                    plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1', padding: 20, font: { family: 'Inter' } } } } 
                }
            });
        }

        // Dynamic Activity Feed
        const recent = [...students].sort((a, b) => b.studentId - a.studentId).slice(0, 3);
        document.getElementById('activityFeed').innerHTML = recent.map((s, index) => `
            <div class="p-3 mb-2 rounded" style="background: rgba(0,0,0,0.2); border-left: 3px solid var(--primary); animation: slideInRight 0.4s ease-out ${index * 0.1}s forwards; opacity: 0;">
                <div class="d-flex justify-content-between align-items-center">
                    <span class="fw-bold" style="color: var(--text-bright);"><i class="bi bi-person-plus-fill text-primary me-2"></i> ${s.studentName}</span>
                    <span class="badge bg-secondary">ID: #${s.studentId}</span>
                </div>
                <div class="small mt-1" style="color: var(--text-muted);">Room ${s.roomNumber}</div>
            </div>
        `).join('') || '<p class="text-muted text-center">No recent activity.</p>';
    }).catch(err => console.error("Dashboard error:", err));
}

/* ================= 2. ADD / EDIT PAGE ================= */
if (path.includes('add.html')) {
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('id');

    window.cancelAdd = function() {
        showConfirmModal("Cancel Action", "Are you sure you want to cancel?", () => { window.location.href = 'manage.html'; });
    }

    // Input filters
    document.getElementById('sName').addEventListener('input', e => e.target.value = e.target.value.replace(/[^A-Za-z .]/g, ''));
    document.getElementById('sRoom').addEventListener('input', e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''));
    ['sTotal', 'sPaid'].forEach(id => {
        document.getElementById(id).addEventListener('keydown', e => { if (e.key === '-' || e.key === 'e' || e.key === 'E') e.preventDefault(); });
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
        const name = document.getElementById('sName').value.trim();
        const room = document.getElementById('sRoom').value.trim();
        const date = document.getElementById('sDate').value;
        const total = parseFloat(document.getElementById('sTotal').value);
        const paid = parseFloat(document.getElementById('sPaid').value);

        // Validation logic (Same as before)
        if (!name) { setErr('sName','sNameError','Name required'); ok = false; } else setOk('sName','sNameError');
        if (!room) { setErr('sRoom','sRoomError','Room required'); ok = false; } else setOk('sRoom','sRoomError');
        if (!date) { setErr('sDate','sDateError','Date required'); ok = false; } else setOk('sDate','sDateError');
        if (isNaN(total) || total < 0) { setErr('sTotal','sTotalError','Must be ≥ 0'); ok = false; } else setOk('sTotal','sTotalError');
        if (isNaN(paid) || paid < 0) { setErr('sPaid','sPaidError','Must be ≥ 0'); ok = false; } else if (paid > total) { setErr('sPaid','sPaidError','Paid > Total'); ok = false; } else setOk('sPaid','sPaidError');

        if (!ok) return;
        const body = { studentName: name, roomNumber: room, admissionDate: date, feesPaid: paid, totalFees: total };
        let url = editId ? `${API}/${editId}` : API;
        let method = editId ? 'PUT' : 'POST';

        const submitData = async () => {
            try {
                const res = await fetch(url, { method: method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
                if (res.ok) window.location.href = `manage.html?msg=${encodeURIComponent(editId ? "Updated" : "Added")}`;
                else { const err = await res.json(); showToast(err.error || "Failed", "danger"); }
            } catch (err) { showToast("Network error", "danger"); }
        };

        if (editId) showConfirmModal("Confirm Update", "Save changes?", submitData); else submitData();
    });
}

/* ================= 3. MANAGE PAGE (DYNAMIC & SKELETON) ================= */
if (path.includes('manage.html')) {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('msg')) { showToast(urlParams.get('msg'), 'success'); window.history.replaceState({}, document.title, window.location.pathname); }

    window.loadStudents = async function() {
        // 1. Show Dynamic Skeleton Loading
        document.getElementById('studentTable').innerHTML = `
            <tr style="opacity: 1; animation: none;"><td colspan="8" class="py-3"><div class="skeleton mx-auto" style="width: 90%; height: 30px;"></div></td></tr>
            <tr style="opacity: 1; animation: none;"><td colspan="8" class="py-3"><div class="skeleton mx-auto" style="width: 80%; height: 30px;"></div></td></tr>
            <tr style="opacity: 1; animation: none;"><td colspan="8" class="py-3"><div class="skeleton mx-auto" style="width: 85%; height: 30px;"></div></td></tr>
        `;

        const res = await fetch(`${API}?size=1000`); 
        const data = await res.json();
        allStudentsData = data.content !== undefined ? data.content : data; 
        renderTable(allStudentsData);
    }

    window.renderTable = function(students) {
        document.getElementById('studentTable').innerHTML = students.map((s, index) => `
            <tr onclick="toggleRow(this)" style="cursor: pointer; animation-delay: ${index * 0.05}s;">
              <td class="text-center" onclick="event.stopPropagation()"><input type="checkbox" class="form-check-input row-checkbox" value="${s.studentId}"></td>
              <td class="fw-medium">#${s.studentId}</td>
              <td class="fw-bold" style="color: var(--text-bright);">${s.studentName}</td>
              <td><span class="badge bg-secondary">${s.roomNumber}</span></td>
              <td style="color: var(--text-muted);">${s.admissionDate}</td>
              <td>₹${s.totalFees}</td>
              <td class="${s.pendingFees > 0 ? 'text-danger fw-bold' : 'text-success fw-bold'}">₹${s.pendingFees}</td>
              <td onclick="event.stopPropagation()">
                <a href="add.html?id=${s.studentId}" class="btn-action btn-edit" title="Edit"><i class="bi bi-pencil-fill"></i></a>
                <button class="btn-action btn-delete" onclick="delStudent(${s.studentId})" title="Delete"><i class="bi bi-trash-fill"></i></button>
              </td>
            </tr>`).join('') || '<tr style="opacity:1; animation:none;"><td colspan="8" class="text-center py-4 text-muted">No records found</td></tr>';
    }

    window.filterTable = function() {
        const query = document.getElementById('searchInput').value.toLowerCase();
        renderTable(allStudentsData.filter(s => s.studentName.toLowerCase().includes(query) || s.roomNumber.toLowerCase().includes(query)));
    }

    window.exportToCSV = function() {
        if(allStudentsData.length === 0) return showToast("No data to export", "danger");
        let csvContent = "data:text/csv;charset=utf-8,ID,Name,Room,Admission Date,Total Fees,Fees Paid,Pending Fees\n";
        allStudentsData.forEach(s => { csvContent += `${s.studentId},${s.studentName},${s.roomNumber},${s.admissionDate},${s.totalFees},${s.feesPaid},${s.pendingFees}\n`; });
        const link = document.createElement("a");
        link.setAttribute("href", encodeURI(csvContent));
        link.setAttribute("download", "hostel_students_data.csv");
        document.body.appendChild(link); link.click(); document.body.removeChild(link);
        showToast("Data exported successfully", "success");
    }

    window.toggleRow = function(row) {
        const checkbox = row.querySelector('.row-checkbox');
        if(checkbox) checkbox.checked = !checkbox.checked;
    }
    window.toggleAll = function(source) {
        document.querySelectorAll('.row-checkbox').forEach(cb => cb.checked = source.checked);
    }
    window.delStudent = function(id) {
        showConfirmModal("Delete Student", "Delete permanently?", async () => {
            await fetch(`${API}/${id}`, { method: 'DELETE' });
            showToast("Deleted", "success");
            loadStudents(); 
        });
    }
    window.deleteSelected = function() {
        const checkboxes = document.querySelectorAll('.row-checkbox:checked');
        if (checkboxes.length === 0) return showToast("Select records", "danger");
        showConfirmModal("Delete Selected", `Delete ${checkboxes.length} record(s)?`, async () => {
            await Promise.all(Array.from(checkboxes).map(cb => fetch(`${API}/${cb.value}`, { method: 'DELETE' })));
            showToast("Deleted", "success");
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
        <tr style="animation-delay: 0.1s;">
          <td>#${s.studentId}</td><td class="fw-bold" style="color: var(--text-bright);">${s.studentName}</td><td><span class="badge bg-secondary">${s.roomNumber}</span></td>
          <td>${s.admissionDate}</td><td>₹${s.totalFees}</td><td class="${s.pendingFees>0?'text-danger fw-bold':'text-success fw-bold'}">₹${s.pendingFees}</td>
        </tr>`).join('');
      document.getElementById('reportBox').innerHTML = `
        <div class="card mt-4">
          <div class="card-header bg-transparent border-0 pt-4 pb-0"><h5 class="fw-bold text-white">${title} <span class="badge bg-primary ms-2">${list.length}</span></h5></div>
          <div class="card-body p-0">
            <table class="table table-hover mb-0">
              <thead class="table-dark"><tr><th>ID</th><th>Name</th><th>Room</th><th>Admission</th><th>Total</th><th>Pending</th></tr></thead>
              <tbody>${rows || '<tr style="animation:none;"><td colspan="6" class="text-center py-4 text-muted">No records found</td></tr>'}</tbody>
            </table>
          </div>
        </div>`;
    }

    window.reportPending = async function() {
      const amount = document.getElementById('pendingAmount').value;
      if (!amount) return showToast("Enter an amount", "danger");
      const res = await fetch(`${API}/reports/pending-fees?amount=${amount}`);
      const data = await res.json();
      if (data.length === 0) document.getElementById('reportBox').innerHTML = `<div class="alert alert-dark border-secondary mt-4">No students > ₹${amount}.</div>`;
      else renderReport(`Pending Fees > ₹${amount}`, data);
    }
    window.reportRoom = async function() {
      const room = document.getElementById('roomFilter').value.trim();
      if (!room) return showToast("Enter room", "danger");
      const res = await fetch(`${API}/reports/room?roomNo=${encodeURIComponent(room)}`);
      const data = await res.json();
      renderReport(`Room: ${room}`, data);
    }
    window.reportRange = async function() {
      const start = document.getElementById('dateFrom').value;
      const end   = document.getElementById('dateTo').value;
      if (!start || !end) return showToast("Select dates", "danger");
      const res = await fetch(`${API}/reports/admissions?start=${start}&end=${end}`);
      if (!res.ok) return showToast("Failed", "danger");
      const data = await res.json();
      if (data.length === 0) document.getElementById('reportBox').innerHTML = `<div class="alert alert-dark border-secondary mt-4">No admissions found.</div>`;
      else renderReport(`Admissions: ${start} to ${end}`, data);
    }
}