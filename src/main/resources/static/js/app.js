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

    return pending !== null &&
        pending !== undefined &&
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
    const container = document.getElementById('toastContainer') || (() => {
        const element = document.createElement('div');
        element.id = 'toastContainer';
        element.className =
            'toast-container position-fixed top-0 end-0 p-3';
        element.style.zIndex = '1100';
        document.body.appendChild(element);
        return element;
    })();

    const styles = {
        success: {
            title: 'Success',
            icon: '✓',
            color: 'text-success'
        },
        danger: {
            title: 'Error',
            icon: '✕',
            color: 'text-danger'
        },
        warning: {
            title: 'Warning',
            icon: '⚠',
            color: 'text-warning'
        },
        info: {
            title: 'Information',
            icon: 'ℹ',
            color: 'text-primary'
        }
    };

    const config = styles[type] || styles.info;

    const toast = document.createElement('div');
    toast.className = 'toast border-0 shadow-lg mb-2';
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');

    const header = document.createElement('div');
    header.className = 'toast-header';

    const icon = document.createElement('strong');
    icon.className = `me-2 ${config.color}`;
    icon.textContent = config.icon;

    const title = document.createElement('strong');
    title.className = 'me-auto';
    title.textContent = config.title;

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'btn-close';
    close.setAttribute('data-bs-dismiss', 'toast');
    close.setAttribute('aria-label', 'Close');

    const body = document.createElement('div');
    body.className = 'toast-body';
    body.textContent = String(message ?? '');

    header.append(icon, title, close);
    toast.append(header, body);
    container.appendChild(toast);

    if (window.bootstrap && window.bootstrap.Toast) {
        const instance = new window.bootstrap.Toast(toast, {
            animation: true,
            autohide: true,
            delay: 4000
        });

        toast.addEventListener('hidden.bs.toast', () => toast.remove());
        instance.show();
    } else {
        toast.classList.add('show');
        window.setTimeout(() => toast.remove(), 4000);
    }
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
        renderDashboardQuickActions();
        loadDashboardRoomOccupancy();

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

// Dashboard quick links and room occupancy summary.
function renderDashboardQuickActions() {
    const content = document.getElementById('content');

    if (!content ||
        document.getElementById('dashboardQuickActions')) {
        return;
    }

    const section = document.createElement('section');
    section.id = 'dashboardQuickActions';
    section.className = 'mt-4';

    section.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <div>
                <h5 class="fw-bold mb-1">Quick Actions</h5>
                <p class="text-muted small mb-0">
                    Manage your hostel from one place
                </p>
            </div>
        </div>

        <div class="row g-3">
            <div class="col-md-4">
                <a href="add.html"
                   class="card h-100 text-decoration-none shadow-sm border-0">
                    <div class="card-body d-flex align-items-center gap-3">
                        <span class="rounded-circle bg-primary-subtle text-primary p-3">
                            <i class="bi bi-person-plus fs-4"></i>
                        </span>
                        <div>
                            <h6 class="fw-bold text-dark mb-1">Add Student</h6>
                            <small class="text-muted">
                                Register a new hostel student
                            </small>
                        </div>
                    </div>
                </a>
            </div>

            <div class="col-md-4">
                <a href="manage.html"
                   class="card h-100 text-decoration-none shadow-sm border-0">
                    <div class="card-body d-flex align-items-center gap-3">
                        <span class="rounded-circle bg-success-subtle text-success p-3">
                            <i class="bi bi-people fs-4"></i>
                        </span>
                        <div>
                            <h6 class="fw-bold text-dark mb-1">Manage Students</h6>
                            <small class="text-muted">
                                View, edit and delete student records
                            </small>
                        </div>
                    </div>
                </a>
            </div>

            <div class="col-md-4">
                <a href="reports.html"
                   class="card h-100 text-decoration-none shadow-sm border-0">
                    <div class="card-body d-flex align-items-center gap-3">
                        <span class="rounded-circle bg-warning-subtle text-warning p-3">
                            <i class="bi bi-file-earmark-bar-graph fs-4"></i>
                        </span>
                        <div>
                            <h6 class="fw-bold text-dark mb-1">Reports</h6>
                            <small class="text-muted">
                                View fees, room and admission reports
                            </small>
                        </div>
                    </div>
                </a>
            </div>
        </div>
    `;

    content.appendChild(section);
}
async function loadDashboardRoomOccupancy() {
    try {
        const rooms = await apiRequest(`${API}/rooms/occupancy`);

        const totalRooms = Array.isArray(rooms) ? rooms.length : 0;

        const availableBeds = Array.isArray(rooms)
            ? rooms.reduce(
                (sum, room) => sum + Number(room.availableBeds || 0),
                0
            )
            : 0;

        const fullRooms = Array.isArray(rooms)
            ? rooms.filter(room => room.status === 'FULL').length
            : 0;

        const content = document.getElementById('content');

        if (!content) return;

        let section = document.getElementById('roomOccupancySummary');

        if (!section) {
            section = document.createElement('section');
            section.id = 'roomOccupancySummary';
            section.className = 'row g-3 mt-2';

            const quickActions =
                document.getElementById('dashboardQuickActions');

            if (quickActions) {
                quickActions.after(section);
            } else {
                content.appendChild(section);
            }
        }

        section.innerHTML = `
            <div class="col-md-4">
                <div class="card border-0 shadow-sm h-100">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <div>
                                <p class="text-muted mb-1">Rooms in Use</p>
                                <h3 class="fw-bold mb-0">${totalRooms}</h3>
                            </div>
                            <i class="bi bi-door-open fs-2 text-primary"></i>
                        </div>
                    </div>
                </div>
            </div>

            <div class="col-md-4">
                <div class="card border-0 shadow-sm h-100">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <div>
                                <p class="text-muted mb-1">
                                    Available Beds in Listed Rooms
                                </p>
                                <h3 class="fw-bold mb-0">${availableBeds}</h3>
                            </div>
                            <i class="bi bi-house-check fs-2 text-success"></i>
                        </div>
                    </div>
                </div>
            </div>

            <div class="col-md-4">
                <div class="card border-0 shadow-sm h-100">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <div>
                                <p class="text-muted mb-1">Full Rooms</p>
                                <h3 class="fw-bold mb-0">${fullRooms}</h3>
                            </div>
                            <i class="bi bi-house-exclamation fs-2 text-danger"></i>
                        </div>
                    </div>
                </div>
            </div>
        `;

    } catch (error) {
        console.error('Room occupancy error:', error);
        showToast('Unable to load room occupancy.', 'warning');
    }
}

// =====================================================
// 4. LIVE CLOCK
// =====================================================

function updateLiveClock() {
    const clock = document.getElementById('liveClock');
    const date = document.getElementById('liveDate');

    const now = new Date();

    if (clock) {
        clock.textContent = now.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }

    if (date) {
        date.textContent = now.toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }
}

setInterval(updateLiveClock, 1000);

// =====================================================
// 5. STUDENT FORM
// =====================================================

function initializeStudentForm() {
    const form = document.getElementById('studentForm');

    if (!form) return;

    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('id');

    if (editId) {
        loadStudentForEdit(editId);
    }

    form.addEventListener('submit', async function (event) {
        event.preventDefault();

        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            showToast('Please fill all required fields correctly.', 'warning');
            return;
        }

        const student = {
            studentName:
                document.getElementById('studentName')?.value.trim(),
            roomNumber:
                document.getElementById('roomNumber')?.value.trim(),
            admissionDate:
                document.getElementById('admissionDate')?.value,
            totalFees:
                Number(document.getElementById('totalFees')?.value || 0),
            feesPaid:
                Number(document.getElementById('feesPaid')?.value || 0)
        };

        if (!student.studentName) {
            showToast('Student name is required.', 'danger');
            return;
        }

        if (!/^[A-Za-z\s.'-]+$/.test(student.studentName)) {
            showToast(
                'Student name should contain only letters.',
                'danger'
            );
            return;
        }

        if (!/^[A-Z]-[0-9]{3}$/i.test(student.roomNumber || '')) {
            showToast(
                'Enter room number in format A-101.',
                'danger'
            );
            return;
        }

        if (student.totalFees < 0 || student.feesPaid < 0) {
            showToast('Fees cannot be negative.', 'danger');
            return;
        }

        if (student.feesPaid > student.totalFees) {
            showToast(
                'Paid fees cannot be greater than total fees.',
                'danger'
            );
            return;
        }

        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = editId
                ? 'Updating...'
                : 'Saving...';
        }

        try {
            if (editId) {
                await apiRequest(
                    `${API}/${editId}`,
                    'PUT',
                    student
                );

                showToast('Student updated successfully.', 'success');
            } else {
                await apiRequest(API, 'POST', student);

                showToast('Student added successfully.', 'success');
            }

            form.reset();
            form.classList.remove('was-validated');

            if (editId) {
                window.location.href = 'manage.html';
            }

        } catch (error) {
            console.error('Student save error:', error);
            showToast(
                error.message || 'Unable to save student.',
                'danger'
            );

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = editId
                    ? 'Update Student'
                    : 'Add Student';
            }
        }
    });
}

async function loadStudentForEdit(id) {
    try {
        const student = await apiRequest(`${API}/${id}`);

        const nameInput = document.getElementById('studentName');
        const roomInput = document.getElementById('roomNumber');
        const dateInput = document.getElementById('admissionDate');
        const totalFeesInput = document.getElementById('totalFees');
        const paidFeesInput = document.getElementById('feesPaid');

        if (nameInput) nameInput.value = student.studentName || '';
        if (roomInput) roomInput.value = student.roomNumber || '';
        if (dateInput) {
            dateInput.value = String(student.admissionDate || '').slice(0, 10);
        }
        if (totalFeesInput) {
            totalFeesInput.value = student.totalFees ?? 0;
        }
        if (paidFeesInput) {
            paidFeesInput.value = student.feesPaid ?? 0;
        }

        const heading = document.getElementById('formHeading');

        if (heading) {
            heading.textContent = 'Update Student Details';
        }

        const button = document.querySelector(
            '#studentForm button[type="submit"]'
        );

        if (button) {
            button.textContent = 'Update Student';
        }

    } catch (error) {
        console.error('Edit student error:', error);
        showToast('Unable to load student details.', 'danger');
    }
}

// =====================================================
// 6. MANAGE STUDENTS
// =====================================================

async function loadStudents() {
    const tableBody = document.getElementById('studentTableBody');

    if (!tableBody) return;

    try {
        allStudents = await getStudents();
        renderStudentTable(allStudents);

    } catch (error) {
        console.error('Student loading error:', error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger py-4">
                    Unable to load student records.
                </td>
            </tr>
        `;

        showToast('Unable to load students.', 'danger');
    }
}

function renderStudentTable(students) {
    const tableBody = document.getElementById('studentTableBody');

    if (!tableBody) return;

    if (!students.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-muted py-4">
                    No student records found.
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = students.map(student => `
        <tr>
            <td>
                <input type="checkbox"
                       class="form-check-input student-checkbox"
                       value="${escapeHTML(getStudentId(student))}">
            </td>

            <td>#${escapeHTML(getStudentId(student))}</td>

            <td class="fw-semibold">
                ${escapeHTML(student.studentName)}
            </td>

            <td>${escapeHTML(student.roomNumber)}</td>

            <td>
                ${escapeHTML(student.admissionDate)}
            </td>

            <td>${formatCurrency(student.totalFees)}</td>

            <td class="text-success">
                ${formatCurrency(student.feesPaid)}
            </td>

            <td class="text-danger fw-semibold">
                ${formatCurrency(getPendingFees(student))}
            </td>

            <td>
                <div class="d-flex gap-2">
                    <a href="add.html?id=${encodeURIComponent(getStudentId(student))}"
                       class="btn btn-sm btn-outline-primary"
                       title="Edit student">
                        <i class="bi bi-pencil"></i>
                    </a>

                    <button type="button"
                            class="btn btn-sm btn-outline-danger"
                            onclick="deleteStudent('${escapeHTML(getStudentId(student))}')"
                            title="Delete student">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function filterTable() {
    const searchInput = document.getElementById('searchInput');

    if (!searchInput) return;

    const searchTerm = searchInput.value.trim().toLowerCase();

    const filtered = allStudents.filter(student => {
        const id = String(getStudentId(student) || '').toLowerCase();
        const name = String(student.studentName || '').toLowerCase();
        const room = String(student.roomNumber || '').toLowerCase();

        return id.includes(searchTerm) ||
            name.includes(searchTerm) ||
            room.includes(searchTerm);
    });

    renderStudentTable(filtered);
}
// Dashboard quick links and room occupancy summary.
function renderDashboardQuickActions() {
    const content = document.getElementById('content');
    if (!content || document.getElementById('dashboardQuickActions')) return;

    const section = document.createElement('section');
    section.id = 'dashboardQuickActions';
    section.className = 'mt-4';

    section.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <div>
                <h5 class="fw-bold mb-1">Quick Actions</h5>
                <p class="text-muted small mb-0">Manage your hostel from one place</p>
            </div>
        </div>
        <div class="row g-3">
            <div class="col-md-4">
                <a href="add.html" class="card h-100 text-decoration-none shadow-sm border-0">
                    <div class="card-body d-flex align-items-center gap-3">
                        <span class="rounded-circle bg-primary-subtle text-primary p-3"><i class="bi bi-person-plus fs-4"></i></span>
                        <div><h6 class="fw-bold text-dark mb-1">Add Student</h6><small class="text-muted">Register a new hostel student</small></div>
                    </div>
                </a>
            </div>
            <div class="col-md-4">
                <a href="manage.html" class="card h-100 text-decoration-none shadow-sm border-0">
                    <div class="card-body d-flex align-items-center gap-3">
                        <span class="rounded-circle bg-success-subtle text-success p-3"><i class="bi bi-people fs-4"></i></span>
                        <div><h6 class="fw-bold text-dark mb-1">Manage Students</h6><small class="text-muted">View, search, edit and delete records</small></div>
                    </div>
                </a>
            </div>
            <div class="col-md-4">
                <a href="reports.html" class="card h-100 text-decoration-none shadow-sm border-0">
                    <div class="card-body d-flex align-items-center gap-3">
                        <span class="rounded-circle bg-warning-subtle text-warning p-3"><i class="bi bi-file-earmark-bar-graph fs-4"></i></span>
                        <div><h6 class="fw-bold text-dark mb-1">Reports</h6><small class="text-muted">View fee and admission reports</small></div>
                    </div>
                </a>
            </div>
        </div>
        <div class="row g-3 mt-1">
            <div class="col-md-4">
                <div class="card border-0 shadow-sm h-100"><div class="card-body">
                    <small class="text-muted">Rooms in Use</small>
                    <h4 class="fw-bold mb-0" id="dashboardRooms">—</h4>
                </div></div>
            </div>
            <div class="col-md-4">
                <div class="card border-0 shadow-sm h-100"><div class="card-body">
                    <small class="text-muted">Available Beds in Listed Rooms</small>
                    <h4 class="fw-bold text-success mb-0" id="dashboardBeds">—</h4>
                </div></div>
            </div>
            <div class="col-md-4">
                <div class="card border-0 shadow-sm h-100"><div class="card-body">
                    <small class="text-muted">Full Rooms</small>
                    <h4 class="fw-bold text-danger mb-0" id="dashboardFullRooms">—</h4>
                </div></div>
            </div>
        </div>`;

    content.appendChild(section);
}

async function loadDashboardRoomOccupancy() {
    const roomsElement = document.getElementById('dashboardRooms');
    const bedsElement = document.getElementById('dashboardBeds');
    const fullElement = document.getElementById('dashboardFullRooms');

    if (!roomsElement || !bedsElement || !fullElement) return;

    try {
        const response = await fetch(`${API}/rooms/occupancy`);

        if (!response.ok) {
            throw new Error('Room occupancy is unavailable.');
        }

        const data = await response.json();

        const rooms = Array.isArray(data)
            ? data
            : (Array.isArray(data.content) ? data.content : []);

        const availableBeds = rooms.reduce(
            (sum, room) => sum + Number(room.availableBeds || 0),
            0
        );

        const fullRooms = rooms.filter(room =>
            String(room.status || '').toUpperCase() === 'FULL'
        ).length;

        roomsElement.textContent = rooms.length;
        bedsElement.textContent = availableBeds;
        fullElement.textContent = fullRooms;

    } catch (error) {
        console.error('Room occupancy error:', error);
        roomsElement.textContent = 'N/A';
        bedsElement.textContent = 'N/A';
        fullElement.textContent = 'N/A';
    }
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

        const submitButton = document.getElementById('submitBtn');

        try {
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = editingStudentId
                    ? 'Updating...'
                    : 'Saving...';
            }

            if (editingStudentId) {
                await apiRequest(
                    `${API}/${editingStudentId}`,
                    'PUT',
                    payload
                );

                showToast('Student updated successfully.', 'success');
                window.location.href = 'manage.html';

            } else {
                await apiRequest(API, 'POST', payload);

                showToast('Student added successfully.', 'success');
                form.reset();
            }

        } catch (error) {
            console.error('Student save error:', error);
            showToast(
                error.message || 'Unable to save student.',
                'danger'
            );

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = editingStudentId
                    ? 'Update Student'
                    : 'Add Student';
            }
        }
    });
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
                showToast(
                    'Unable to delete selected students.',
                    'danger'
                );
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