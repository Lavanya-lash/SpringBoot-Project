
// =====================================================
// HOSTELPRO - COMPLETE APP.JS
// =====================================================

const API = '/api/v1/hostel-students';

let allStudents = [];
let reportStudents = [];
let currentReportData = [];
let revenueChart = null;

// =====================================================
// 1. COMMON HELPERS
// =====================================================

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
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(Number(value) || 0);
}

function getStudentId(student) {
    return student.studentId ?? student.id;
}

function getPendingFees(student) {
    const total = Number(student.totalFees || 0);
    const paid = Number(student.feesPaid || 0);
    const pending = student.pendingFees;

    return pending !== null && pending !== undefined &&
        pending !== ''
        ? Number(pending)
        : Math.max(0, total - paid);
}

async function getStudents() {
    const response = await fetch(`${API}?size=1000`);

    if (!response.ok) {
        throw new Error('Unable to fetch student records.');
    }

    const data = await response.json();

    if (Array.isArray(data)) return data;
    if (Array.isArray(data.content)) return data.content;
    if (Array.isArray(data.data)) return data.data;

    return [];
}

async function apiRequest(url, method = 'GET', body = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Request failed: ${response.status}`);
    }

    if (response.status === 204) return null;

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

// =====================================================
// 2. TOAST NOTIFICATIONS
// =====================================================

function showToast(message, type = 'success') {
    let container = document.getElementById('toastContainer');

    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className =
            'toast-container position-fixed top-0 end-0 p-3';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');

    toast.className =
        `alert alert-${type} shadow-sm mb-2`;

    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => toast.remove(), 3500);
}

function showConfirmModal(message, callback) {
    if (confirm(message)) {
        callback();
    }
}

// =====================================================
// 3. DASHBOARD
// =====================================================

async function loadDashboard() {
    try {
        const students = await getStudents();
        allStudents = students;

        const totalStudents = students.length;

        const collected = students.reduce(
            (sum, student) =>
                sum + Number(student.feesPaid || 0),
            0
        );

        const pending = students.reduce(
            (sum, student) =>
                sum + getPendingFees(student),
            0
        );

        const studentElement =
            document.getElementById('statStudents');

        const collectedElement =
            document.getElementById('statCollected');

        const pendingElement =
            document.getElementById('statPending');

        if (studentElement) {
            studentElement.textContent = totalStudents;
        }

        if (collectedElement) {
            collectedElement.textContent =
                formatCurrency(collected);
        }

        if (pendingElement) {
            pendingElement.textContent =
                formatCurrency(pending);
        }

        renderRevenueChart(collected, pending);
        renderRecentAdmissions(students);

    } catch (error) {
        console.error('Dashboard error:', error);
        showToast('Unable to load dashboard.', 'danger');
    }
}

function renderRevenueChart(collected, pending) {
    const canvas = document.getElementById('revenueChart');

    if (!canvas || typeof Chart === 'undefined') return;

    if (revenueChart) {
        revenueChart.destroy();
    }

    revenueChart = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels: ['Fees Collected', 'Pending Fees'],
            datasets: [{
                data: [collected, pending],
                backgroundColor: ['#0D9488', '#F59E0B'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function renderRecentAdmissions(students) {
    const container = document.getElementById('activityFeed');

    if (!container) return;

    const recent = [...students]
        .sort((a, b) =>
            String(b.admissionDate || '')
                .localeCompare(String(a.admissionDate || ''))
        )
        .slice(0, 5);

    if (!recent.length) {
        container.innerHTML =
            '<p class="text-muted">No recent admissions.</p>';
        return;
    }

    container.innerHTML = recent.map(student => `
        <div class="d-flex justify-content-between border-bottom py-2">
            <div>
                <strong>${escapeHTML(student.studentName)}</strong>
                <div class="small text-muted">
                    Room ${escapeHTML(student.roomNumber)}
                </div>
            </div>
            <small class="text-muted">
                ${escapeHTML(student.admissionDate)}
            </small>
        </div>
    `).join('');
}

// =====================================================
// 4. LIVE CLOCK AND DATE
// =====================================================

function updateClock() {
    const clock = document.getElementById('liveClock');
    const date = document.getElementById('liveDate');

    const now = new Date();

    if (clock) {
        clock.textContent = now.toLocaleTimeString('en-IN');
    }

    if (date) {
        date.textContent = now.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }
}

updateClock();
setInterval(updateClock, 1000);

// =====================================================
// 5. ADD / EDIT STUDENT
// =====================================================

let editingStudentId = null;

async function initializeStudentForm() {
    const form = document.getElementById('studentForm');

    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const editId = params.get('id');

    if (editId) {
        editingStudentId = editId;

        try {
            const student = await apiRequest(`${API}/${editId}`);

            document.getElementById('sName').value =
                student.studentName || '';

            document.getElementById('sRoom').value =
                student.roomNumber || '';

            document.getElementById('sDate').value =
                student.admissionDate || '';

            document.getElementById('sTotal').value =
                student.totalFees || 0;

            document.getElementById('sPaid').value =
                student.feesPaid || 0;

            const heading = document.getElementById('formHeader');
            const button = document.getElementById('submitBtn');

            if (heading) heading.textContent = 'Edit Student';
            if (button) button.textContent = 'Update Student';

        } catch (error) {
            console.error(error);
            showToast('Unable to load student details.', 'danger');
        }
    }

    const nameInput = document.getElementById('sName');

    if (nameInput) {
        nameInput.addEventListener('input', function () {
            this.value = this.value.replace(/[^A-Za-z ]/g, '');
        });
    }

    form.addEventListener('submit', async function (event) {
        event.preventDefault();

        const studentName =
            document.getElementById('sName').value.trim();

        const roomNumber =
            document.getElementById('sRoom').value.trim();

        const admissionDate =
            document.getElementById('sDate').value;

        const totalFees =
            Number(document.getElementById('sTotal').value);

        const feesPaid =
            Number(document.getElementById('sPaid').value);

        if (!/^[A-Za-z ]+$/.test(studentName)) {
            showToast('Enter a valid student name.', 'danger');
            return;
        }

        if (!roomNumber || !admissionDate) {
            showToast('Please fill all required fields.', 'danger');
            return;
        }

        if (
            !Number.isFinite(totalFees) ||
            !Number.isFinite(feesPaid) ||
            totalFees < 0 ||
            feesPaid < 0 ||
            feesPaid > totalFees
        ) {
            showToast('Check the fee amounts.', 'danger');
            return;
        }

        const payload = {
            studentName,
            roomNumber,
            admissionDate,
            totalFees,
            feesPaid
        };

        try {
            if (editingStudentId) {
                await apiRequest(
                    `${API}/${editingStudentId}`,
                    'PUT',
                    payload
                );

                showToast('Student updated successfully.');
            } else {
                await apiRequest(API, 'POST', payload);
                showToast('Student added successfully.');
            }

            form.reset();

            setTimeout(() => {
                window.location.href = 'manage.html';
            }, 1000);

        } catch (error) {
            console.error(error);
            showToast(
                error.message || 'Unable to save student.',
                'danger'
            );
        }
    });
}

// =====================================================
// 6. MANAGE STUDENTS
// =====================================================

async function loadStudents() {
    try {
        allStudents = await getStudents();
        renderTable(allStudents);
    } catch (error) {
        console.error(error);
        showToast('Unable to load students.', 'danger');
    }
}

function renderTable(students) {
    const table = document.getElementById('studentTable');

    if (!table) return;

    table.innerHTML = students.map(student => {
        const id = getStudentId(student);
        const pending = getPendingFees(student);

        return `
            <tr>
                <td>
                    <input type="checkbox"
                           class="student-checkbox"
                           value="${escapeHTML(id)}"
                           onchange="toggleRow()">
                </td>

                <td>${escapeHTML(id)}</td>
                <td>${escapeHTML(student.studentName)}</td>
                <td>${escapeHTML(student.roomNumber)}</td>
                <td>${formatCurrency(student.totalFees)}</td>
                <td>${formatCurrency(student.feesPaid)}</td>

                <td class="text-danger fw-bold">
                    ${formatCurrency(pending)}
                </td>

                <td>
                    <a href="add.html?id=${encodeURIComponent(id)}"
                       class="btn btn-sm btn-primary">
                       Edit
                    </a>

                    <button class="btn btn-sm btn-danger"
                            onclick="delStudent('${escapeHTML(id)}')">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    if (!students.length) {
        table.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-muted">
                    No students found.
                </td>
            </tr>
        `;
    }
}

function filterTable() {
    const search = document.getElementById('searchInput');

    if (!search) return;

    const value = search.value.trim().toLowerCase();

    const filtered = allStudents.filter(student =>
        String(student.studentName || '')
            .toLowerCase().includes(value) ||
        String(student.roomNumber || '')
            .toLowerCase().includes(value) ||
        String(getStudentId(student))
            .toLowerCase().includes(value)
    );

    renderTable(filtered);
}

function toggleRow() {
    const selected = document.querySelectorAll(
        '.student-checkbox:checked'
    );

    const count = document.getElementById('selectedCount');

    if (count) {
        count.textContent = selected.length;
    }
}

function toggleAll(checkbox) {
    document.querySelectorAll('.student-checkbox').forEach(item => {
        item.checked = checkbox.checked;
    });

    toggleRow();
}

async function delStudent(id) {
    showConfirmModal(
        'Are you sure you want to delete this student?',
        async () => {
            try {
                await apiRequest(`${API}/${id}`, 'DELETE');

                showToast('Student deleted successfully.');
                loadStudents();

            } catch (error) {
                console.error(error);
                showToast('Unable to delete student.', 'danger');
            }
        }
    );
}

async function deleteSelected() {
    const selected = [
        ...document.querySelectorAll('.student-checkbox:checked')
    ].map(item => item.value);

    if (!selected.length) {
        showToast('Please select students first.', 'danger');
        return;
    }

    showConfirmModal(
        `Delete ${selected.length} selected student(s)?`,
        async () => {
            try {
                await Promise.all(
                    selected.map(id =>
                        apiRequest(`${API}/${id}`, 'DELETE')
                    )
                );

                showToast('Selected students deleted.');
                loadStudents();

            } catch (error) {
                console.error(error);
                showToast('Unable to delete selected students.', 'danger');
            }
        }
    );
}

function exportToCSV() {
    const headers = [
        'Student ID',
        'Student Name',
        'Room Number',
        'Total Fees',
        'Fees Paid',
        'Pending Fees'
    ];

    const rows = allStudents.map(student => [
        getStudentId(student),
        student.studentName,
        student.roomNumber,
        student.totalFees,
        student.feesPaid,
        getPendingFees(student)
    ]);

    downloadCSV(headers, rows, 'HostelPro_Students.csv');
}

// =====================================================
// 7. CSV DOWNLOAD HELPER
// =====================================================

function downloadCSV(headers, rows, filename) {
    const csv = [headers, ...rows].map(row =>
        row.map(value =>
            `"${String(value ?? '').replace(/"/g, '""')}"`
        ).join(',')
    ).join('\n');

    const blob = new Blob(['\uFEFF' + csv], {
        type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

// =====================================================
// 8. REPORTS
// =====================================================

async function loadReportStudents() {
    try {
        reportStudents = await getStudents();
        return true;
    } catch (error) {
        console.error('Report loading error:', error);
        showToast('Unable to load student records.', 'danger');
        return false;
    }
}

function displayReport(title, students, enteredAmount = null) {
    const reportBox = document.getElementById('reportBox');

    if (!reportBox) return;

    const totalFees = students.reduce(
        (sum, s) => sum + Number(s.totalFees || 0), 0
    );

    const collected = students.reduce(
        (sum, s) => sum + Number(s.feesPaid || 0), 0
    );

    const pending = students.reduce(
        (sum, s) => sum + getPendingFees(s), 0
    );

    reportBox.innerHTML = `
        <div class="card border-0 shadow-sm p-3">

            <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">

                <h5 class="fw-bold mb-0" style="color:#142B4A;">
                    ${escapeHTML(title)}
                </h5>

                <button class="btn btn-success btn-sm"
                        onclick="exportReportCSV()">
                    Export CSV
                </button>

            </div>

            ${enteredAmount !== null ? `
                <div class="alert alert-info">
                    Entered Amount:
                    <strong>${formatCurrency(enteredAmount)}</strong>
                    <br>
                    Condition:
                    <strong>Pending Fees >= Entered Amount</strong>
                </div>
            ` : ''}

            <div class="row g-3 mb-4">

                <div class="col-md-3">
                    <div class="p-3 rounded bg-light">
                        <small>Matching Students</small>
                        <h4>${students.length}</h4>
                    </div>
                </div>

                <div class="col-md-3">
                    <div class="p-3 rounded bg-light">
                        <small>Total Fees</small>
                        <h5>${formatCurrency(totalFees)}</h5>
                    </div>
                </div>

                <div class="col-md-3">
                    <div class="p-3 rounded" style="background:#E0F2F1;">
                        <small>Fees Collected</small>
                        <h5>${formatCurrency(collected)}</h5>
                    </div>
                </div>

                <div class="col-md-3">
                    <div class="p-3 rounded" style="background:#FFF7ED;">
                        <small>Total Pending</small>
                        <h5>${formatCurrency(pending)}</h5>
                    </div>
                </div>

            </div>

            <div class="table-responsive">
                <table class="table table-hover align-middle">

                    <thead>
                        <tr>
                            <th>Student ID</th>
                            <th>Student Name</th>
                            <th>Room</th>
                            <th>Total Fees</th>
                            <th>Paid Fees</th>
                            <th>Pending Fees</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${students.map(s => `
                            <tr>
                                <td>#${escapeHTML(getStudentId(s))}</td>
                                <td class="fw-bold">
                                    ${escapeHTML(s.studentName)}
                                </td>
                                <td>${escapeHTML(s.roomNumber)}</td>
                                <td>${formatCurrency(s.totalFees)}</td>
                                <td class="text-success">
                                    ${formatCurrency(s.feesPaid)}
                                </td>
                                <td class="text-danger fw-bold">
                                    ${formatCurrency(getPendingFees(s))}
                                </td>
                            </tr>
                        `).join('') || `
                            <tr>
                                <td colspan="6"
                                    class="text-center text-muted py-4">
                                    No matching students found.
                                </td>
                            </tr>
                        `}
                    </tbody>

                </table>
            </div>

            <p class="text-muted small mb-0">
                Total matching records: ${students.length}
            </p>

        </div>
    `;
}

// PENDING FEES COMPARISON REPORT

window.reportPending = async function () {
    const input = document.getElementById('pendingAmount');

    if (!input || input.value.trim() === '') {
        showToast('Please enter an amount.', 'danger');
        return;
    }

    const amount = Number(input.value);

    if (!Number.isFinite(amount) || amount < 0) {
        showToast('Enter a valid positive amount.', 'danger');
        return;
    }

    const loaded = await loadReportStudents();

    if (!loaded) return;

    const matchingStudents = reportStudents.filter(student => {
        const pending = getPendingFees(student);
        return pending >= amount;
    });

    currentReportData = matchingStudents;
    window.currentReportData = matchingStudents;

    displayReport(
        'Pending Fees Comparison Report',
        matchingStudents,
        amount
    );

    showToast(
        `${matchingStudents.length} matching student(s) found.`
    );
};

// ROOM REPORT

window.reportRoom = async function () {
    const input = document.getElementById('roomFilter');
    const room = input?.value.trim().toLowerCase();

    if (!room) {
        showToast('Please enter a room number.', 'danger');
        return;
    }

    const loaded = await loadReportStudents();

    if (!loaded) return;

    const students = reportStudents.filter(student =>
        String(student.roomNumber || '').trim().toLowerCase() === room
    );

    currentReportData = students;
    window.currentReportData = students;

    displayReport(
        `Room ${room.toUpperCase()} Report`,
        students
    );

    showToast(`${students.length} student(s) found.`);
};

// DATE RANGE REPORT

window.reportRange = async function () {
    const from = document.getElementById('dateFrom')?.value;
    const to = document.getElementById('dateTo')?.value;

    if (!from || !to) {
        showToast('Please select both dates.', 'danger');
        return;
    }

    if (from > to) {
        showToast('Start date cannot be after end date.', 'danger');
        return;
    }

    const loaded = await loadReportStudents();

    if (!loaded) return;

    const students = reportStudents.filter(student => {
        const date = String(student.admissionDate || '').slice(0, 10);
        return date >= from && date <= to;
    });

    currentReportData = students;
    window.currentReportData = students;

    displayReport(
        `Admissions Report: ${from} to ${to}`,
        students
    );

    showToast(`${students.length} student(s) found.`);
};

// EXPORT CURRENT REPORT

function exportReportCSV() {
    const students = currentReportData;

    if (!students.length) {
        showToast('No report data to export.', 'danger');
        return;
    }

    const headers = [
        'Student ID',
        'Student Name',
        'Room Number',
        'Total Fees',
        'Fees Paid',
        'Pending Fees'
    ];

    const rows = students.map(student => [
        getStudentId(student),
        student.studentName,
        student.roomNumber,
        student.totalFees,
        student.feesPaid,
        getPendingFees(student)
    ]);

    downloadCSV(
        headers,
        rows,
        'HostelPro_Report.csv'
    );

    showToast('Report exported successfully.');
}

// Expose the function for the Export CSV button.
window.exportReportCSV = exportReportCSV;

// =====================================================
// 9. INITIALIZE PAGE
// =====================================================

document.addEventListener('DOMContentLoaded', () => {

    const path = window.location.pathname;

    if (path.includes('index.html') || path.endsWith('/')) {
        loadDashboard();
    }

    if (path.includes('add.html')) {
        initializeStudentForm();
    }

    if (path.includes('manage.html')) {
        loadStudents();

        const search = document.getElementById('searchInput');

        if (search) {
            search.addEventListener('input', filterTable);
        }
    }

    if (path.includes('reports.html')) {
        loadReportStudents();
    }

});
