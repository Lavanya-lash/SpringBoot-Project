const API = '/api/v1/hostel-students';
const path = window.location.pathname;
let allStudentsData = [];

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

/* ================= 1. DASHBOARD ================= */
if (path.includes('index.html') || path.endsWith('/')) {
    setInterval(() => {
        const now = new Date();
        const clockEl = document.getElementById('liveClock');
        if(clockEl) {
            clockEl.innerText = now.toLocaleTimeString('en-US', { hour12: false });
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

        // Chart.js Glowing Dark Mode Chart
        Chart.defaults.color = '#94a3b8';
        Chart.defaults.borderColor = '#334155';
        
        new Chart(document.getElementById('revenueChart').getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: ['Collected', 'Pending'],
                datasets: [{ 
                    data: [totalCollected, totalPending], 
                    backgroundColor: ['#10b981', '#ef4444'], 
                    borderWidth: 2,
                    borderColor: '#1e293b',
                    hoverOffset: 8 
                }]
            },
            options: { responsive: true, cutout: '75%', plugins: { legend: { position: 'bottom', labels: { color: '#f8fafc', padding: 20 } } } }
        });

        const recent = [...students].sort((a, b) => b.studentId - a.studentId).slice(0, 3);
        document.getElementById('activityFeed').innerHTML = recent.map((s, index) => `
            <div class="activity-item mb-3" style="animation: slideIn 0.5s ease-out ${index * 0.1}s forwards; opacity: 0;">
                <div class="d-flex justify-content-between align-items-center">
                    <span class="fw-bold text-white"><i class="bi bi-person-plus-fill text-primary me-2"></i> ${s.studentName}</span>
                    <span class="badge bg-secondary">ID: #${s.studentId}</span>
                </div>
                <div class="small text-muted mt-1">Room ${s.roomNumber}</div>
            </div>
        `).join('') || '<p class="text-muted">No recent activity.</p>';
    }).catch(err => console.error("Dashboard error:", err));
}

/* ================= 3. MANAGE PAGE (DYNAMIC SEARCH) ================= */
if (path.includes('manage.html')) {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('msg')) { showToast(urlParams.get('msg'), 'success'); window.history.replaceState({}, document.title, window.location.pathname); }

    window.loadStudents = async function() {
        // 1. Show Animated Skeleton Loader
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
            <!-- Added staggered animation delay -->
            <tr onclick="toggleRow(this)" style="cursor: pointer; animation-delay: ${index * 0.05}s;">
              <td class="text-center" onclick="event.stopPropagation()"><input type="checkbox" class="form-check-input row-checkbox" value="${s.studentId}"></td>
              <td class="fw-medium text-muted">#${s.studentId}</td>
              <td class="fw-bold">${s.studentName}</td>
              <td><span class="badge bg-secondary">${s.roomNumber}</span></td>
              <td class="text-muted">${s.admissionDate}</td>
              <td>₹${s.totalFees}</td>
              <td class="${s.pendingFees > 0 ? 'text-danger fw-bold' : 'text-success fw-bold'}">₹${s.pendingFees}</td>
              <td onclick="event.stopPropagation()">
                <a href="add.html?id=${s.studentId}" class="btn-action btn-edit" title="Edit"><i class="bi bi-pencil-fill"></i></a>
                <button class="btn-action btn-delete" onclick="delStudent(${s.studentId})" title="Delete"><i class="bi bi-trash-fill"></i></button>
              </td>
            </tr>`).join('') || '<tr style="opacity:1; animation:none;"><td colspan="8" class="text-center py-4 text-muted">No records found</td></tr>';
    }

    // Dynamic AJAX Search
    window.filterTable = function() {
        const query = document.getElementById('searchInput').value.toLowerCase();
        const filtered = allStudentsData.filter(s => 
            s.studentName.toLowerCase().includes(query) || 
            s.roomNumber.toLowerCase().includes(query)
        );
        renderTable(filtered);
    }

    // Export to CSV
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

/* ================= 4. ADD / EDIT & REPORTS (Keep existing logic) ================= */
// (Keep your existing add.html and reports.html logic here, it doesn't need changes)