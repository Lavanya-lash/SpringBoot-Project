
// =====================================================
// HOSTELPRO - CLEAN APP.JS
// =====================================================

const API = '/api/v1/hostel-students';

let allStudents = [];
let reportStudents = [];
let currentReportData = [];
let revenueChart = null;
let editingStudentId = null;
let formInitiallyLoaded = false;
let formIsDirty = false;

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
    if (student.pendingFees !== null &&
        student.pendingFees !== undefined &&
        student.pendingFees !== '') {
        return Number(student.pendingFees);
    }

    return Math.max(
        0,
        Number(student.totalFees || 0) -
        Number(student.feesPaid || 0)
    );
}

async function getStudents() {
    const response = await fetch(`${API}?size=1000`);

    if (!response.ok) {
        throw new Error('Unable to load student records.');
    }

    const data = await response.json();

    if (Array.isArray(data)) return data;
    if (Array.isArray(data.content)) return data.content;
    if (Array.isArray(data.data)) return data.data;

    return [];
}

// =====================================================
// 2. FRIENDLY API ERROR HANDLING
// =====================================================

async function apiRequest(url, method = 'GET', body = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    let response;

    try {
        response = await fetch(url, options);
    } catch (error) {
        throw new Error(
            'Unable to connect to the server. Please check your internet connection and try again.'
        );
    }

    if (!response.ok) {
        const responseText = await response.text();
        let message = '';

        try {
            const data = JSON.parse(responseText);

            message =
                data.message ||
                data.errorMessage ||
                data.detail ||
                data.error ||
                '';
        } catch {
            message = '';
        }

        const statusMessages = {
            400: 'The information entered is invalid. Please check the details.',
            401: 'Your session has expired. Please log in again.',
            403: 'You do not have permission to perform this action.',
            404: 'The requested student record could not be found.',
            409: 'This operation conflicts with an existing record.',
            500: 'Something went wrong on the server. Please try again later.',
            503: 'The service is temporarily unavailable. Please try again.'
        };

        throw new Error(
            message || statusMessages[response.status] ||
            'The request could not be completed. Please try again.'
        );
    }

    if (response.status === 204) return null;

    const text = await response.text();

    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

function friendlyError(error, fallback) {
    const message = String(error?.message || '');

    if (
        !message ||
        message.trim().startsWith('{') ||
        message.trim().startsWith('<')
    ) {
        return fallback;
    }

    return message;
}

// =====================================================
// 3. PROFESSIONAL TOAST NOTIFICATIONS
// =====================================================

function showToast(message, type = 'success') {
    let container = document.getElementById('toastContainer');

    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className =
            'toast-container position-fixed bottom-0 end-0 p-3';
        container.style.zIndex = '1200';
        document.body.appendChild(container);
    }

    const configurations = {
        success: {
            title: 'Success',
            icon: 'bi-check-circle-fill',
            color: 'text-success'
        },
        danger: {
            title: 'Something went wrong',
            icon: 'bi-exclamation-circle-fill',
            color: 'text-danger'
        },
        warning: {
            title: 'Attention required',
            icon: 'bi-exclamation-triangle-fill',
            color: 'text-warning'
        },
        info: {
            title: 'Information',
            icon: 'bi-info-circle-fill',
            color: 'text-primary'
        }
    };

    const config = configurations[type] || configurations.info;

    const toast = document.createElement('div');
    toast.className = 'toast border-0 shadow mb-2';
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'polite');

    toast.innerHTML = `
        <div class="toast-header">
            <i class="bi ${config.icon} ${config.color} me-2"></i>
            <strong class="me-auto">${config.title}</strong>
            <small class="text-muted">Just now</small>
            <button type="button"
                    class="btn-close"
                    data-bs-dismiss="toast"
                    aria-label="Close"></button>
        </div>
        <div class="toast-body"></div>
    `;

    toast.querySelector('.toast-body').textContent = String(message);
    container.appendChild(toast);

    if (window.bootstrap?.Toast) {
        const instance = new bootstrap.Toast(toast, {
            animation: true,
            autohide: true,
            delay: 4500
        });

        toast.addEventListener('hidden.bs.toast', () => toast.remove());
        instance.show();
    } else {
        toast.classList.add('show');
        setTimeout(() => toast.remove(), 4500);
    }
}

// =====================================================
// 4. PROFESSIONAL CONFIRMATION MODAL
// =====================================================

function confirmAction({
    title = 'Confirm Action',
    message = 'Are you sure you want to continue?',
    buttonText = 'Yes, Proceed',
    buttonClass = 'btn-primary'
}) {
    return new Promise(resolve => {
        const modalElement = document.getElementById('confirmModal');
        const titleElement = document.getElementById('confirmTitle');
        const messageElement = document.getElementById('confirmMessage');
        const confirmButton = document.getElementById('confirmBtn');

        if (!modalElement || !window.bootstrap?.Modal) {
            resolve(window.confirm(message));
            return;
        }

        titleElement.textContent = title;
        messageElement.textContent = message;
        confirmButton.textContent = buttonText;
        confirmButton.className = `btn ${buttonClass}`;

        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

        let result = false;

        const cleanup = () => {
            confirmButton.removeEventListener('click', onConfirm);
            modalElement.removeEventListener('hidden.bs.modal', onHide);
        };

        const onConfirm = () => {
            result = true;
            cleanup();
            modal.hide();
            resolve(true);
        };

        const onHide = () => {
            cleanup();
            resolve(result);
        };

        confirmButton.addEventListener('click', onConfirm);
        modalElement.addEventListener('hidden.bs.modal', onHide, {
            once: true
        });

        modal.show();
    });
}

// =====================================================
// 5. DASHBOARD
// =====================================================

async function loadDashboard() {
    try {
        allStudents = await getStudents();

        const totalStudents = allStudents.length;

        const collected = allStudents.reduce(
            (sum, student) => sum + Number(student.feesPaid || 0),
            0
        );

        const pending = allStudents.reduce(
            (sum, student) => sum + getPendingFees(student),
            0
        );

        const studentElement = document.getElementById('statStudents');
        const collectedElement = document.getElementById('statCollected');
        const pendingElement = document.getElementById('statPending');

        if (studentElement) studentElement.textContent = totalStudents;
        if (collectedElement) collectedElement.textContent = formatCurrency(collected);
        if (pendingElement) pendingElement.textContent = formatCurrency(pending);

        renderRevenueChart(collected, pending);
        renderRecentAdmissions(allStudents);
        renderDashboardQuickActions();

        await loadDashboardRoomOccupancy();

    } catch (error) {
        console.error('Dashboard error:', error);
        showToast(
            friendlyError(error, 'Unable to load dashboard information.'),
            'danger'
        );
    }
}

function renderRevenueChart(collected, pending) {
    const canvas = document.getElementById('revenueChart');

    if (!canvas || typeof Chart === 'undefined') return;

    if (revenueChart) revenueChart.destroy();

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
                legend: { position: 'bottom' }
            }
        }
    });
}

function renderRecentAdmissions(students) {
    const container = document.getElementById('activityFeed');

    if (!container) return;

    const recent = [...students]
        .sort((a, b) =>
            String(b.admissionDate || '').localeCompare(
                String(a.admissionDate || '')
            )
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

function renderDashboardQuickActions() {
    const content = document.getElementById('content');

    if (!content || document.getElementById('dashboardQuickActions')) return;

    const section = document.createElement('section');
    section.id = 'dashboardQuickActions';
    section.className = 'mt-4';

    section.innerHTML = `
        <h5 class="fw-bold mb-3">Quick Actions</h5>

        <div class="row g-3">
            <div class="col-md-4">
                <a href="/add.html"
                   class="card h-100 text-decoration-none shadow-sm border-0">
                    <div class="card-body d-flex align-items-center gap-3">
                        <i class="bi bi-person-plus fs-3 text-primary"></i>
                        <div>
                            <h6 class="fw-bold text-dark mb-1">Add Student</h6>
                            <small class="text-muted">Register a new student</small>
                        </div>
                    </div>
                </a>
            </div>

            <div class="col-md-4">
                <a href="/manage.html"
                   class="card h-100 text-decoration-none shadow-sm border-0">
                    <div class="card-body d-flex align-items-center gap-3">
                        <i class="bi bi-people fs-3 text-success"></i>
                        <div>
                            <h6 class="fw-bold text-dark mb-1">Manage Students</h6>
                            <small class="text-muted">View and manage records</small>
                        </div>
                    </div>
                </a>
            </div>

            <div class="col-md-4">
                <a href="/reports.html"
                   class="card h-100 text-decoration-none shadow-sm border-0">
                    <div class="card-body d-flex align-items-center gap-3">
                        <i class="bi bi-file-earmark-bar-graph fs-3 text-warning"></i>
                        <div>
                            <h6 class="fw-bold text-dark mb-1">Reports</h6>
                            <small class="text-muted">View hostel reports</small>
                        </div>
                    </div>
                </a>
            </div>
        </div>

        <div class="row g-3 mt-2">
            <div class="col-md-4">
                <div class="card border-0 shadow-sm">
                    <div class="card-body">
                        <small class="text-muted">Rooms in Use</small>
                        <h4 id="dashboardRooms">—</h4>
                    </div>
                </div>
            </div>

            <div class="col-md-4">
                <div class="card border-0 shadow-sm">
                    <div class="card-body">
                        <small class="text-muted">Available Beds</small>
                        <h4 id="dashboardBeds">—</h4>
                    </div>
                </div>
            </div>

            <div class="col-md-4">
                <div class="card border-0 shadow-sm">
                    <div class="card-body">
                        <small class="text-muted">Full Rooms</small>
                        <h4 id="dashboardFullRooms">—</h4>
                    </div>
                </div>
            </div>
        </div>
    `;

    content.appendChild(section);
}

async function loadDashboardRoomOccupancy() {
    const roomsElement = document.getElementById('dashboardRooms');
    const bedsElement = document.getElementById('dashboardBeds');
    const fullElement = document.getElementById('dashboardFullRooms');

    if (!roomsElement || !bedsElement || !fullElement) return;

    try {
        const rooms = await apiRequest(`${API}/rooms/occupancy`);

        const roomList = Array.isArray(rooms)
            ? rooms
            : (Array.isArray(rooms?.content) ? rooms.content : []);

        roomsElement.textContent = roomList.length;

        bedsElement.textContent = roomList.reduce(
            (sum, room) => sum + Number(room.availableBeds || 0),
            0
        );

        fullElement.textContent = roomList.filter(
            room => String(room.status || '').toUpperCase() === 'FULL'
        ).length;

    } catch (error) {
        console.error('Room occupancy error:', error);
        roomsElement.textContent = 'N/A';
        bedsElement.textContent = 'N/A';
        fullElement.textContent = 'N/A';
    }
}

// =====================================================
// 6. LIVE CLOCK
// =====================================================

function updateClock() {
    const now = new Date();

    const clock = document.getElementById('liveClock');
    const date = document.getElementById('liveDate');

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

updateClock();
setInterval(updateClock, 1000);

// =====================================================
// 7. ADD / EDIT STUDENT FORM
// =====================================================

function getFormValues() {
    return {
        studentName: document.getElementById('sName')?.value.trim() || '',
        roomNumber: document.getElementById('sRoom')?.value.trim().toUpperCase() || '',
        admissionDate: document.getElementById('sDate')?.value || '',
        totalFees: Number(document.getElementById('sTotal')?.value || 0),
        feesPaid: Number(document.getElementById('sPaid')?.value || 0)
    };
}

function validateStudent(student) {
    if (!student.studentName) return 'Please enter the student name.';

    if (!/^[A-Za-z\s.'-]+$/.test(student.studentName)) {
        return 'Student name should contain valid letters only.';
    }

    if (!/^[A-Z]-[0-9]{3}$/.test(student.roomNumber)) {
        return 'Please enter a valid room number, for example A-101.';
    }

    if (!student.admissionDate) return 'Please select the admission date.';

    if (!Number.isFinite(student.totalFees) ||
        !Number.isFinite(student.feesPaid) ||
        student.totalFees < 0 ||
        student.feesPaid < 0) {
        return 'Please enter valid fee amounts.';
    }

    if (student.feesPaid > student.totalFees) {
        return 'Fees paid cannot be greater than total fees.';
    }

    return null;
}

async function initializeStudentForm() {
    const form = document.getElementById('studentForm');

    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    editingStudentId = params.get('id');

    if (editingStudentId) {
        try {
            const student = await apiRequest(`${API}/${editingStudentId}`);

            document.getElementById('sName').value = student.studentName || '';
            document.getElementById('sRoom').value = student.roomNumber || '';
            document.getElementById('sDate').value =
                String(student.admissionDate || '').slice(0, 10);
            document.getElementById('sTotal').value = student.totalFees ?? 0;
            document.getElementById('sPaid').value = student.feesPaid ?? 0;

            document.getElementById('formHeader').innerHTML =
                '<i class="bi bi-pencil-square me-2"></i>Update Student Details';

            document.getElementById('submitBtn').innerHTML =
                '<i class="bi bi-check-circle me-1"></i>Update Student';

        } catch (error) {
            console.error('Edit loading error:', error);
            showToast(
                friendlyError(error, 'Unable to load student details.'),
                'danger'
            );
            return;
        }
    }

    form.addEventListener('input', () => {
        if (formInitiallyLoaded) formIsDirty = true;
    });

    formInitiallyLoaded = true;
    formIsDirty = false;

    form.addEventListener('submit', async event => {
        event.preventDefault();

        const student = getFormValues();
        const validationMessage = validateStudent(student);

        if (validationMessage) {
            showToast(validationMessage, 'warning');
            return;
        }

        if (editingStudentId) {
            const confirmed = await confirmAction({
                title: 'Confirm Student Update',
                message: 'Are you sure you want to save these changes to this student record?',
                buttonText: 'Yes, Update',
                buttonClass: 'btn-primary'
            });

            if (!confirmed) return;
        }

        const submitButton = document.getElementById('submitBtn');
        const originalText = submitButton?.innerHTML;

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = editingStudentId
                ? 'Updating...'
                : 'Saving...';
        }

        try {
            if (editingStudentId) {
                await apiRequest(
                    `${API}/${editingStudentId}`,
                    'PUT',
                    student
                );

                showToast('Student details have been updated successfully.', 'success');
                formIsDirty = false;

                setTimeout(() => {
                    window.location.href = '/manage.html';
                }, 900);

            } else {
                await apiRequest(API, 'POST', student);

                showToast('New student has been registered successfully.', 'success');
                form.reset();
                form.classList.remove('was-validated');
                formIsDirty = false;
            }

        } catch (error) {
            console.error('Student save error:', error);

            showToast(
                friendlyError(error, 'Unable to save student details. Please try again.'),
                'danger'
            );

        } finally {
            if (submitButton) {
                submitButton.disabled = false;

                if (!editingStudentId) {
                    submitButton.innerHTML = originalText ||
                        '<i class="bi bi-check-circle me-1"></i>Save Student';
                } else {
                    submitButton.innerHTML =
                        '<i class="bi bi-check-circle me-1"></i>Update Student';
                }
            }
        }
    });

    const cancelButton = document.getElementById('cancelFormBtn');

    if (cancelButton) {
        cancelButton.addEventListener('click', async event => {
            event.preventDefault();

            if (formIsDirty) {
                const confirmed = await confirmAction({
                    title: 'Discard Changes?',
                    message: 'You have unsaved changes. Are you sure you want to leave this page and discard them?',
                    buttonText: 'Discard Changes',
                    buttonClass: 'btn-danger'
                });

                if (!confirmed) return;
            }

            window.location.href = '/index.html';
        });
    }
}

// =====================================================
// 8. MANAGE STUDENTS
// =====================================================

async function loadStudents() {
    const tableBody = document.getElementById('studentTable');

    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="8" class="text-center py-4">
                <div class="spinner-border spinner-border-sm text-primary me-2"></div>
                Loading student records...
            </td>
        </tr>
    `;

    try {
        allStudents = await getStudents();
        renderStudentTable(allStudents);

    } catch (error) {
        console.error('Student loading error:', error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger py-4">
                    Unable to load student records. Please refresh the page.
                </td>
            </tr>
        `;

        showToast(
            friendlyError(error, 'Unable to load student records.'),
            'danger'
        );
    }
}

function renderStudentTable(students) {
    const tableBody = document.getElementById('studentTable');

    if (!tableBody) return;

    if (!students.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-muted py-4">
                    <i class="bi bi-people fs-3 d-block mb-2"></i>
                    No student records found.
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = students.map(student => {
        const id = getStudentId(student);

        return `
            <tr>
                <td class="text-center">
                    <input type="checkbox"
                           class="form-check-input student-checkbox"
                           value="${escapeHTML(id)}"
                           onchange="toggleRow()">
                </td>

                <td>#${escapeHTML(id)}</td>

                <td class="fw-semibold">
                    ${escapeHTML(student.studentName)}
                </td>

                <td>${escapeHTML(student.roomNumber)}</td>
                <td>${escapeHTML(student.admissionDate)}</td>
                <td>${formatCurrency(student.totalFees)}</td>

                <td class="text-danger fw-semibold">
                    ${formatCurrency(getPendingFees(student))}
                </td>

                <td>
                    <div class="d-flex gap-2">
                        <a href="/add.html?id=${encodeURIComponent(id)}"
                           class="btn btn-sm btn-outline-primary"
                           title="Edit student">
                            <i class="bi bi-pencil"></i>
                        </a>

                        <button type="button"
                                class="btn btn-sm btn-outline-danger"
                                onclick="deleteStudent('${escapeHTML(id)}')"
                                title="Delete student">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function filterTable() {
    const searchInput = document.getElementById('searchInput');

    if (!searchInput) return;

    const searchTerm = searchInput.value.trim().toLowerCase();

    const filtered = allStudents.filter(student =>
        String(getStudentId(student)).toLowerCase().includes(searchTerm) ||
        String(student.studentName || '').toLowerCase().includes(searchTerm) ||
        String(student.roomNumber || '').toLowerCase().includes(searchTerm)
    );

    renderStudentTable(filtered);
}

function toggleRow() {
    const selected = document.querySelectorAll('.student-checkbox:checked');
    const count = document.getElementById('selectedCount');

    if (count) count.textContent = selected.length;

    const selectAll = document.getElementById('selectAll');

    if (selectAll) {
        const all = document.querySelectorAll('.student-checkbox');

        selectAll.checked = all.length > 0 &&
            selected.length === all.length;
    }
}

function toggleAll(checkbox) {
    document.querySelectorAll('.student-checkbox').forEach(item => {
        item.checked = checkbox.checked;
    });

    toggleRow();
}

// =====================================================
// 9. DELETE STUDENT
// =====================================================

async function deleteStudent(id) {
    const student = allStudents.find(
        item => String(getStudentId(item)) === String(id)
    );

    const studentName = student?.studentName || `Student #${id}`;

    const confirmed = await confirmAction({
        title: 'Delete Student Record?',
        message: `Are you sure you want to permanently delete ${studentName}'s record? This action cannot be undone.`,
        buttonText: 'Yes, Delete',
        buttonClass: 'btn-danger'
    });

    if (!confirmed) return;

    try {
        await apiRequest(`${API}/${id}`, 'DELETE');

        showToast(`${studentName}'s record has been deleted successfully.`, 'success');

        await loadStudents();

    } catch (error) {
        console.error('Delete error:', error);

        showToast(
            friendlyError(error, 'Unable to delete this student. Please try again.'),
            'danger'
        );
    }
}

// Expose the delete function for HTML onclick handlers.
window.deleteStudent = deleteStudent;

async function deleteSelected() {
    const selected = [
        ...document.querySelectorAll('.student-checkbox:checked')
    ].map(item => item.value);

    if (!selected.length) {
        showToast('Please select at least one student to delete.', 'warning');
        return;
    }

    const confirmed = await confirmAction({
        title: 'Delete Selected Students?',
        message: `You are about to permanently delete ${selected.length} student record(s). This action cannot be undone. Do you want to continue?`,
        buttonText: 'Yes, Delete Selected',
        buttonClass: 'btn-danger'
    });

    if (!confirmed) return;

    try {
        for (const id of selected) {
            await apiRequest(`${API}/${id}`, 'DELETE');
        }

        showToast(
            `${selected.length} student record(s) deleted successfully.`,
            'success'
        );

        const selectAll = document.getElementById('selectAll');
        if (selectAll) selectAll.checked = false;

        await loadStudents();

    } catch (error) {
        console.error('Bulk delete error:', error);

        showToast(
            friendlyError(error, 'Some student records could not be deleted. Please refresh and check the records.'),
            'danger'
        );

        await loadStudents();
    }
}

// =====================================================
// 10. CSV EXPORT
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

function exportToCSV() {
    if (!allStudents.length) {
        showToast('There are no student records available to export.', 'warning');
        return;
    }

    const headers = [
        'Student ID',
        'Student Name',
        'Room Number',
        'Admission Date',
        'Total Fees',
        'Fees Paid',
        'Pending Fees'
    ];

    const rows = allStudents.map(student => [
        getStudentId(student),
        student.studentName,
        student.roomNumber,
        student.admissionDate,
        student.totalFees,
        student.feesPaid,
        getPendingFees(student)
    ]);

    downloadCSV(headers, rows, 'HostelPro_Students.csv');

    showToast('Student report exported successfully.', 'success');
}

// =====================================================
// 11. REPORTS
// =====================================================

async function loadReportStudents() {
    try {
        reportStudents = await getStudents();
        return true;

    } catch (error) {
        console.error('Report loading error:', error);
        showToast('Unable to load report data.', 'danger');
        return false;
    }
}

function displayReport(title, students, enteredAmount = null) {
    const reportBox = document.getElementById('reportBox');

    if (!reportBox) return;

    const totalFees = students.reduce(
        (sum, student) => sum + Number(student.totalFees || 0),
        0
    );

    const collected = students.reduce(
        (sum, student) => sum + Number(student.feesPaid || 0),
        0
    );

    const pending = students.reduce(
        (sum, student) => sum + getPendingFees(student),
        0
    );

    reportBox.innerHTML = `
        <div class="card border-0 shadow-sm p-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h5 class="fw-bold">${escapeHTML(title)}</h5>

                <button class="btn btn-success btn-sm"
                        onclick="exportReportCSV()">
                    <i class="bi bi-download me-1"></i>Export CSV
                </button>
            </div>

            ${enteredAmount !== null ? `
                <div class="alert alert-info">
                    Pending fees greater than or equal to
                    <strong>${formatCurrency(enteredAmount)}</strong>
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
                    <div class="p-3 rounded" style="background:#E0F2F1">
                        <small>Fees Collected</small>
                        <h5>${formatCurrency(collected)}</h5>
                    </div>
                </div>

                <div class="col-md-3">
                    <div class="p-3 rounded" style="background:#FFF7ED">
                        <small>Pending Fees</small>
                        <h5>${formatCurrency(pending)}</h5>
                    </div>
                </div>
            </div>

            <div class="table-responsive">
                <table class="table table-hover align-middle">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Student Name</th>
                            <th>Room</th>
                            <th>Total Fees</th>
                            <th>Paid Fees</th>
                            <th>Pending Fees</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${students.map(student => `
                            <tr>
                                <td>#${escapeHTML(getStudentId(student))}</td>
                                <td>${escapeHTML(student.studentName)}</td>
                                <td>${escapeHTML(student.roomNumber)}</td>
                                <td>${formatCurrency(student.totalFees)}</td>
                                <td class="text-success">${formatCurrency(student.feesPaid)}</td>
                                <td class="text-danger fw-bold">${formatCurrency(getPendingFees(student))}</td>
                            </tr>
                        `).join('') || `
                            <tr>
                                <td colspan="6" class="text-center text-muted py-4">
                                    No matching student records found.
                                </td>
                            </tr>
                        `}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

window.reportPending = async function () {
    const input = document.getElementById('pendingAmount');

    if (!input || input.value.trim() === '') {
        showToast('Please enter a pending fee amount.', 'warning');
        return;
    }

    const amount = Number(input.value);

    if (!Number.isFinite(amount) || amount < 0) {
        showToast('Please enter a valid amount.', 'warning');
        return;
    }

    if (!await loadReportStudents()) return;

    const matching = reportStudents.filter(
        student => getPendingFees(student) >= amount
    );

    currentReportData = matching;
    displayReport('Pending Fees Comparison Report', matching, amount);

    showToast(`${matching.length} matching student(s) found.`, 'success');
};

window.reportRoom = async function () {
    const input = document.getElementById('roomFilter');
    const room = input?.value.trim().toUpperCase();

    if (!room) {
        showToast('Please enter a room number.', 'warning');
        return;
    }

    if (!await loadReportStudents()) return;

    const matching = reportStudents.filter(
        student => String(student.roomNumber || '').toUpperCase() === room
    );

    currentReportData = matching;
    displayReport(`Room ${room} Report`, matching);

    showToast(`${matching.length} student(s) found.`, 'success');
};

window.reportRange = async function () {
    const from = document.getElementById('dateFrom')?.value;
    const to = document.getElementById('dateTo')?.value;

    if (!from || !to) {
        showToast('Please select both start and end dates.', 'warning');
        return;
    }

    if (from > to) {
        showToast('Start date cannot be later than end date.', 'warning');
        return;
    }

    if (!await loadReportStudents()) return;

    const matching = reportStudents.filter(student => {
        const date = String(student.admissionDate || '').slice(0, 10);
        return date >= from && date <= to;
    });

    currentReportData = matching;
    displayReport(`Admissions Report: ${from} to ${to}`, matching);

    showToast(`${matching.length} student(s) found.`, 'success');
};

function exportReportCSV() {
    if (!currentReportData.length) {
        showToast('There is no report data to export.', 'warning');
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

    const rows = currentReportData.map(student => [
        getStudentId(student),
        student.studentName,
        student.roomNumber,
        student.totalFees,
        student.feesPaid,
        getPendingFees(student)
    ]);

    downloadCSV(headers, rows, 'HostelPro_Report.csv');
    showToast('Report exported successfully.', 'success');
}

window.exportReportCSV = exportReportCSV;
window.exportToCSV = exportToCSV;
window.filterTable = filterTable;
window.toggleRow = toggleRow;
window.toggleAll = toggleAll;
window.deleteSelected = deleteSelected;

// =====================================================
// 12. INITIALIZE PAGE
// =====================================================

document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;

    if (path.includes('add.html')) {
        initializeStudentForm();
    }

    if (path.includes('manage.html')) {
        loadStudents();
    }

    if (path.includes('reports.html')) {
        loadReportStudents();
    }

    if (path.includes('index.html') || path.endsWith('/')) {
        loadDashboard();
    }

    updateClock();
});
