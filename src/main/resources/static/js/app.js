
const API = '/api/v1/hostel-students';

const path = window.location.pathname;
let allStudentsData = [];
let revenueChart = null;

// ================= COMMON HELPERS =================

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

function formatCurrency(value) {
    return '₹' + Number(value || 0).toLocaleString('en-IN');
}

async function getStudents() {
    const response = await fetch(`${API}?size=1000`);

    if (!response.ok) {
        throw new Error('Unable to load student records.');
    }

    const data = await response.json();
    return data.content !== undefined ? data.content : data;
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        }
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Request failed (${response.status})`);
    }

    if (response.status === 204) return null;

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

// ================= TOAST & MODALS =================

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) {
        console.log(message);
        return;
    }

    const bgClass = type === 'success' ? 'bg-success' : 'bg-danger';
    const icon = type === 'success'
        ? 'bi-check-circle'
        : 'bi-exclamation-circle';

    container.insertAdjacentHTML('beforeend', `
        <div class="toast align-items-center text-white ${bgClass} border-0 shadow"
             role="alert">
            <div class="d-flex">
                <div class="toast-body fw-medium">
                    <i class="bi ${icon} me-2"></i>
                    ${escapeHTML(message)}
                </div>
                <button type="button"
                        class="btn-close btn-close-white me-2 m-auto"
                        data-bs-dismiss="toast"></button>
            </div>
        </div>
    `);

    const toastElement = container.lastElementChild;

    if (window.bootstrap?.Toast) {
        const toast = new bootstrap.Toast(toastElement, { delay: 3000 });
        toast.show();
        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });
    } else {
        setTimeout(() => toastElement.remove(), 3000);
    }
}

let pendingAction = null;

window.showConfirmModal = function(title, message, actionCallback) {
    const modalEl = document.getElementById('confirmModal');

    if (!modalEl || !window.bootstrap?.Modal) {
        if (confirm(message)) actionCallback();
        return;
    }

    const titleEl = document.getElementById('confirmTitle');
    const messageEl = document.getElementById('confirmMessage');

    if (titleEl) titleEl.innerText = title;
    if (messageEl) messageEl.innerText = message;

    pendingAction = actionCallback;
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
};

document.addEventListener('DOMContentLoaded', () => {
    const confirmBtn = document.getElementById('confirmBtn');

    if (confirmBtn) {
        confirmBtn.addEventListener('click', async () => {
            if (pendingAction) {
                try {
                    await pendingAction();
                } catch (error) {
                    showToast(error.message, 'danger');
                }
                pendingAction = null;
            }

            const modalEl = document.getElementById('confirmModal');

            if (modalEl && window.bootstrap?.Modal) {
                bootstrap.Modal.getInstance(modalEl)?.hide();
            }
        });
    }
});

// ================= 1. DASHBOARD =================

if (path.includes('index.html') || path.endsWith('/')) {

    function updateClock() {
        const now = new Date();
        const clockEl = document.getElementById('liveClock');
        const dateEl = document.getElementById('liveDate');

        if (clockEl) {
            clockEl.innerText = now.toLocaleTimeString('en-US', {
                hour12: false
            });
        }

        if (dateEl) {
            dateEl.innerText = now.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        }
    }

    updateClock();
    setInterval(updateClock, 1000);

    async function loadDashboard() {
        try {
            const students = await getStudents();

            const totalCollected = students.reduce(
                (sum, s) => sum + Number(s.feesPaid || 0), 0
            );

            const totalPending = students.reduce(
                (sum, s) => sum + Number(s.pendingFees || 0), 0
            );

            const totalEl = document.getElementById('statStudents');
            const collectedEl = document.getElementById('statCollected');
            const pendingEl = document.getElementById('statPending');

            if (totalEl) totalEl.innerText = students.length;
            if (collectedEl) collectedEl.innerText = formatCurrency(totalCollected);
            if (pendingEl) pendingEl.innerText = formatCurrency(totalPending);

            // Light-theme chart
            const chartCanvas = document.getElementById('revenueChart');

            if (chartCanvas && window.Chart) {
                if (revenueChart) revenueChart.destroy();

                Chart.defaults.color = '#142B4A';
                Chart.defaults.borderColor = '#E2E8F0';

                revenueChart = new Chart(chartCanvas.getContext('2d'), {
                    type: 'doughnut',
                    data: {
                        labels: ['Collected', 'Pending'],
                        datasets: [{
                            data: [totalCollected, totalPending],
                            backgroundColor: ['#0D9488', '#F59E0B'],
                            borderWidth: 2,
                            borderColor: '#FFFFFF',
                            hoverOffset: 8
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: true,
                        cutout: '75%',
                        plugins: {
                            legend: {
                                position: 'bottom',
                                labels: {
                                    color: '#142B4A',
                                    padding: 20
                                }
                            }
                        }
                    }
                });
            }

            // Recent admissions
            const activityFeed = document.getElementById('activityFeed');

            if (activityFeed) {
                const recent = [...students]
                    .sort((a, b) => Number(b.studentId) - Number(a.studentId))
                    .slice(0, 3);

                activityFeed.innerHTML = recent.map((s, index) => `
                    <div class="activity-item mb-3"
                         style="background:#F1F5F9;
                                border-left:3px solid #0D9488;
                                padding:12px;
                                border-radius:8px;
                                animation:slideIn .5s ease-out ${index * 0.1}s forwards;">

                        <div class="d-flex justify-content-between align-items-center">
                            <span class="fw-bold" style="color:#142B4A;">
                                <i class="bi bi-person-plus-fill me-2"
                                   style="color:#0D9488;"></i>
                                ${escapeHTML(s.studentName)}
                            </span>

                            <span class="badge" style="background:#142B4A;">
                                ID: #${escapeHTML(s.studentId)}
                            </span>
                        </div>

                        <div class="small mt-1" style="color:#64748B;">
                            Room ${escapeHTML(s.roomNumber)}
                        </div>
                    </div>
                `).join('') || '<p class="text-muted">No recent activity.</p>';
            }

        } catch (error) {
            console.error('Dashboard error:', error);
            showToast('Unable to load dashboard data.', 'danger');
        }
    }

    loadDashboard();
}

// ================= 2. ADD / EDIT STUDENT =================

if (path.includes('add.html')) {

    const form = document.getElementById('studentForm');
    const urlParams = new URLSearchParams(window.location.search);
    const studentId = urlParams.get('id');

    async function loadStudentForEdit() {
        if (!studentId) return;

        try {
            const student = await apiRequest(`${API}/${studentId}`);

            document.getElementById('sName').value =
                student.studentName || '';

            document.getElementById('sRoom').value =
                student.roomNumber || '';

            document.getElementById('sDate').value =
                student.admissionDate || '';

            document.getElementById('sTotal').value =
                student.totalFees ?? '';

            document.getElementById('sPaid').value =
                student.feesPaid ?? '';

            const header = document.getElementById('formHeader');
            const button = document.getElementById('submitBtn');

            if (header) header.innerText = 'Update Student Details';
            if (button) button.innerText = 'Update Student';

        } catch (error) {
            showToast(error.message, 'danger');
        }
    }

    function showFieldError(id, message) {
        const errorEl = document.getElementById(id);
        if (errorEl) errorEl.innerText = message;
    }

    function validateStudent() {
        let valid = true;

        const name = document.getElementById('sName').value.trim();
        const room = document.getElementById('sRoom').value.trim();
        const date = document.getElementById('sDate').value;
        const total = Number(document.getElementById('sTotal').value);
        const paid = Number(document.getElementById('sPaid').value);

        document.querySelectorAll('.invalid-feedback').forEach(el => {
            el.innerText = '';
        });

        if (!/^[A-Za-z][A-Za-z .'-]*$/.test(name)) {
            showFieldError('sNameError', 'Enter a valid name using letters.');
            valid = false;
        }

        if (!/^[A-Za-z0-9-]+$/.test(room)) {
            showFieldError('sRoomError', 'Enter a valid room number.');
            valid = false;
        }

        if (!date) {
            showFieldError('sDateError', 'Select an admission date.');
            valid = false;
        }

        if (!Number.isFinite(total) || total <= 0) {
            showFieldError('sTotalError', 'Enter valid total fees.');
            valid = false;
        }

        if (!Number.isFinite(paid) || paid < 0 || paid > total) {
            showFieldError('sPaidError', 'Fees paid must be between 0 and total fees.');
            valid = false;
        }

        return valid;
    }

    if (form) {
        form.addEventListener('submit', async event => {
            event.preventDefault();

            if (!validateStudent()) return;

            const payload = {
                studentName: document.getElementById('sName').value.trim(),
                roomNumber: document.getElementById('sRoom').value.trim(),
                admissionDate: document.getElementById('sDate').value,
                totalFees: Number(document.getElementById('sTotal').value),
                feesPaid: Number(document.getElementById('sPaid').value)
            };

            const submitBtn = document.getElementById('submitBtn');

            try {
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.innerText = 'Please wait...';
                }

                if (studentId) {
                    await apiRequest(`${API}/${studentId}`, {
                        method: 'PUT',
                        body: JSON.stringify(payload)
                    });

                    showToast('Student updated successfully.');
                } else {
                    await apiRequest(API, {
                        method: 'POST',
                        body: JSON.stringify(payload)
                    });

                    showToast('Student added successfully.');
                }

                window.location.href = 'manage.html?msg=' +
                    encodeURIComponent(studentId ? 'Updated' : 'Added');

            } catch (error) {
                showToast(error.message, 'danger');

                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerText = studentId ? 'Update Student' : 'Add Student';
                }
            }
        });
    }

    window.cancelAdd = function() {
        window.location.href = 'manage.html';
    };

    loadStudentForEdit();
}

// ================= 3. MANAGE STUDENTS =================

if (path.includes('manage.html')) {

    const urlParams = new URLSearchParams(window.location.search);

    if (urlParams.get('msg')) {
        showToast(urlParams.get('msg') + ' successfully!', 'success');
        window.history.replaceState(
            {},
            document.title,
            window.location.pathname
        );
    }

    window.loadStudents = async function() {
        const table = document.getElementById('studentTable');
        if (!table) return;

        table.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-4">
                    Loading students...
                </td>
            </tr>`;

        try {
            allStudentsData = await getStudents();
            window.renderTable(allStudentsData);
        } catch (error) {
            console.error(error);
            table.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-danger py-4">
                        Unable to load student records.
                    </td>
                </tr>`;
            showToast(error.message, 'danger');
        }
    };

    window.renderTable = function(students) {
        const table = document.getElementById('studentTable');
        if (!table) return;

        table.innerHTML = students.map(s => `
            <tr onclick="toggleRow(this)" style="cursor:pointer;">
                <td class="text-center" onclick="event.stopPropagation()">
                    <input type="checkbox"
                           class="form-check-input row-checkbox"
                           value="${escapeHTML(s.studentId)}">
                </td>

                <td class="fw-medium">#${escapeHTML(s.studentId)}</td>
                <td class="fw-bold">${escapeHTML(s.studentName)}</td>

                <td>
                    <span class="badge" style="background:#142B4A;">
                        ${escapeHTML(s.roomNumber)}
                    </span>
                </td>

                <td>${escapeHTML(s.admissionDate)}</td>
                <td>${formatCurrency(s.totalFees)}</td>

                <td class="${Number(s.pendingFees) > 0
                    ? 'text-danger fw-bold'
                    : 'text-success fw-bold'}">
                    ${formatCurrency(s.pendingFees)}
                </td>

                <td onclick="event.stopPropagation()">
                    <a href="add.html?id=${encodeURIComponent(s.studentId)}"
                       class="btn-action btn-edit"
                       title="Edit">
                        <i class="bi bi-pencil-fill"></i>
                    </a>

                    <button class="btn-action btn-delete"
                            onclick="delStudent(${Number(s.studentId)})"
                            title="Delete">
                        <i class="bi bi-trash-fill"></i>
                    </button>
                </td>
            </tr>
        `).join('') || `
            <tr>
                <td colspan="8" class="text-center py-4 text-muted">
                    No student records found.
                </td>
            </tr>`;
    };

    window.filterTable = function() {
        const input = document.getElementById('searchInput');
        const query = (input?.value || '').toLowerCase();

        const filtered = allStudentsData.filter(s =>
            String(s.studentName || '').toLowerCase().includes(query) ||
            String(s.roomNumber || '').toLowerCase().includes(query) ||
            String(s.studentId || '').includes(query)
        );

        window.renderTable(filtered);
    };

    window.toggleRow = function(row) {
        const checkbox = row.querySelector('.row-checkbox');
        if (checkbox) checkbox.checked = !checkbox.checked;
    };

    window.toggleAll = function(source) {
        document.querySelectorAll('.row-checkbox').forEach(cb => {
            cb.checked = source.checked;
        });
    };

    window.exportToCSV = function() {
        if (!allStudentsData.length) {
            return showToast('No data to export.', 'danger');
        }

        const headers = [
            'ID', 'Name', 'Room', 'Admission Date',
            'Total Fees', 'Fees Paid', 'Pending Fees'
        ];

        const rows = allStudentsData.map(s => [
            s.studentId,
            s.studentName,
            s.roomNumber,
            s.admissionDate,
            s.totalFees,
            s.feesPaid,
            s.pendingFees
        ]);

        const csv = [headers, ...rows].map(row =>
            row.map(value =>
                `"${String(value ?? '').replace(/"/g, '""')}"`
            ).join(',')
        ).join('\n');

        const blob = new Blob(['\uFEFF' + csv], {
            type: 'text/csv;charset=utf-8;'
        });

        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.href = url;
        link.download = 'hostel_students_data.csv';
        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
        showToast('Data exported successfully.');
    };

    window.delStudent = function(id) {
        window.showConfirmModal(
            'Delete Student',
            'Are you sure you want to delete this student permanently?',
            async () => {
                await apiRequest(`${API}/${id}`, {
                    method: 'DELETE'
                });

                showToast('Student deleted successfully.');
                await window.loadStudents();
            }
        );
    };

    window.deleteSelected = function() {
        const selected = [
            ...document.querySelectorAll('.row-checkbox:checked')
        ];

        if (!selected.length) {
            return showToast('Please select student records.', 'danger');
        }

        window.showConfirmModal(
            'Delete Selected Students',
            `Are you sure you want to delete ${selected.length} student(s)?`,
            async () => {
                await Promise.all(selected.map(cb =>
                    apiRequest(`${API}/${cb.value}`, {
                        method: 'DELETE'
                    })
                ));

                showToast('Selected students deleted successfully.');
                await window.loadStudents();
            }
        );
    };

    window.loadStudents();
}

// ================= 4. REPORTS =================

if (path.includes('reports.html')) {

    let reportStudents = [];

    async function loadReportStudents() {
        try {
            reportStudents = await getStudents();
        } catch (error) {
            showToast(error.message, 'danger');
        }
    }

    function displayReport(title, students) {
        const reportBox = document.getElementById('reportBox');
        if (!reportBox) return;

        const totalFees = students.reduce(
            (sum, s) => sum + Number(s.totalFees || 0), 0
        );

        const collected = students.reduce(
            (sum, s) => sum + Number(s.feesPaid || 0), 0
        );

        const pending = students.reduce(
            (sum, s) => sum + Number(s.pendingFees || 0), 0
        );

        reportBox.innerHTML = `
            <div class="card border-0 shadow-sm p-3">
                <h5 class="fw-bold mb-3" style="color:#142B4A;">
                    ${escapeHTML(title)}
                </h5>

                <div class="row g-3 mb-4">
                    <div class="col-md-4">
                        <div class="p-3 rounded" style="background:#F1F5F9;">
                            <small class="text-muted">Total Fees</small>
                            <h5 style="color:#142B4A;">
                                ${formatCurrency(totalFees)}
                            </h5>
                        </div>
                    </div>

                    <div class="col-md-4">
                        <div class="p-3 rounded" style="background:#E0F2F1;">
                            <small class="text-muted">Collected</small>
                            <h5 style="color:#0D9488;">
                                ${formatCurrency(collected)}
                            </h5>
                        </div>
                    </div>

                    <div class="col-md-4">
                        <div class="p-3 rounded" style="background:#FFF7ED;">
                            <small class="text-muted">Pending</small>
                            <h5 style="color:#D97706;">
                                ${formatCurrency(pending)}
                            </h5>
                        </div>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr style="color:#142B4A;">
                                <th>ID</th>
                                <th>Name</th>
                                <th>Room</th>
                                <th>Total Fees</th>
                                <th>Paid</th>
                                <th>Pending</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${students.map(s => `
                                <tr>
                                    <td>#${escapeHTML(s.studentId)}</td>
                                    <td>${escapeHTML(s.studentName)}</td>
                                    <td>${escapeHTML(s.roomNumber)}</td>
                                    <td>${formatCurrency(s.totalFees)}</td>
                                    <td>${formatCurrency(s.feesPaid)}</td>
                                    <td>${formatCurrency(s.pendingFees)}</td>
                                </tr>
                            `).join('') || `
                                <tr>
                                    <td colspan="6" class="text-center text-muted">
                                        No records found.
                                    </td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>

                <p class="text-muted small mb-0">
                    Total records: ${students.length}
                </p>
            </div>
        `;
    }

    window.reportPending = function() {
        const students = reportStudents.filter(s =>
            Number(s.pendingFees || 0) > 0
        );

        displayReport('Pending Fees Report', students);

        const amount = document.getElementById('pendingAmount');
        if (amount) {
            amount.innerText = formatCurrency(
                students.reduce((sum, s) =>
                    sum + Number(s.pendingFees || 0), 0
                )
            );
        }
    };

    window.reportRoom = function() {
        const room = document.getElementById('roomFilter')?.value
            .trim().toLowerCase();

        if (!room) {
            return showToast('Please enter a room number.', 'danger');
        }

        const students = reportStudents.filter(s =>
            String(s.roomNumber || '').toLowerCase() === room
        );

        displayReport(`Room ${room.toUpperCase()} Report`, students);
    };

    window.reportRange = function() {
        const from = document.getElementById('dateFrom')?.value;
        const to = document.getElementById('dateTo')?.value;

        if (!from || !to) {
            return showToast('Please select both dates.', 'danger');
        }

        if (from > to) {
            return showToast('Start date cannot be after end date.', 'danger');
        }

        const students = reportStudents.filter(s => {
            const date = String(s.admissionDate || '');
            return date >= from && date <= to;
        });

        displayReport(
            `Admissions Report: ${from} to ${to}`,
            students
        );
    };

    loadReportStudents();
}
