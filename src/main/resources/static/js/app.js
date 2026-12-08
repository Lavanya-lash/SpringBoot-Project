
// =====================================================
// HOSTEL MANAGEMENT SYSTEM - PREMIUM APP.JS
// Premium navy-blue theme + complete HMS functionality
// =====================================================

const API = '/api/v1/hostel-students';
const ROOM_API = '/api/v1/rooms';
const ROOM_CAPACITY = 3;

let allStudents = [];
let reportStudents = [];
let currentReportData = [];
let currentReportTitle = 'HMS Report';
let revenueChart = null;
let editingStudentId = null;
let formIsDirty = false;
let formInitiallyLoaded = false;
let roomDropdownRequestId = 0;
let registeredRooms = [];

// =====================================================
// PREMIUM GLOBAL WEBSITE THEME
// =====================================================

// =====================================================
// PREMIUM RAILWAY-STYLE CORPORATE THEME
// =====================================================

function applyPremiumTheme() {

    if (document.getElementById('hmsPremiumTheme')) return;

    const style = document.createElement('style');
    style.id = 'hmsPremiumTheme';

    style.textContent = `

        :root {
            --hms-navy: #142B4A;
            --hms-navy-dark: #0B1120;
            --hms-blue: #244D78;
            --hms-accent: #65B7D9;
            --hms-teal: #138F83;
            --hms-bg: #0B1120;
            --hms-surface: #161F2E;
            --hms-text: #E5E7EB;
            --hms-muted: #9CA3AF;
            --hms-border: #303C4D;
            --hms-radius: 13px;
            --hms-shadow: 0 4px 15px rgba(0,0,0,.20);
        }

        /* PAGE BACKGROUND */

        body {
            background: #0B1120 !important;
            color: #E5E7EB !important;
            font-family: Inter, "Segoe UI", Arial, sans-serif;
            -webkit-font-smoothing: antialiased;
        }

        #content,
        .main-content,
        .main-area,
        .content,
        .page-content {
            background: #0B1120 !important;
            color: #E5E7EB !important;
        }

        /* SIDEBAR */

        .sidebar,
        #sidebar,
        .app-sidebar,
        aside.sidebar {
            background: #142B4A !important;
            color: #FFFFFF !important;
            box-shadow: 4px 0 18px rgba(0,0,0,.20);
        }

        .sidebar a,
        #sidebar a,
        .app-sidebar a {
            color: #D5DFEC !important;
            border-radius: 8px;
            transition: .2s ease;
        }

        .sidebar a:hover,
        #sidebar a:hover,
        .app-sidebar a:hover {
            background: rgba(101,183,217,.12) !important;
            color: #FFFFFF !important;
        }

        .sidebar a.active,
        #sidebar a.active,
        .app-sidebar a.active {
            background: rgba(101,183,217,.18) !important;
            color: #65B7D9 !important;
            font-weight: 700;
            box-shadow: inset 3px 0 #65B7D9;
        }

        .sidebar h1,
        .sidebar h2,
        .sidebar h3,
        .sidebar h4,
        .sidebar h5,
        .sidebar h6 {
            color: #FFFFFF !important;
        }

        /* HEADINGS */

        h1, h2, h3, h4, h5, h6,
        .page-title,
        .section-title {
            color: #F9FAFB !important;
            font-weight: 700;
        }

        p {
            color: #E5E7EB;
        }

        /* TOP NAVIGATION */

        .navbar,
        .topbar,
        header {
            background: #142B4A;
            color: #E5E7EB;
        }

        /* CARDS */

        .card,
        .dashboard-card,
        .section-card,
        .stat-card,
        .summary-card {
            background: #161F2E !important;
            color: #E5E7EB !important;
            border: 1px solid #303C4D !important;
            border-radius: 13px !important;
            box-shadow: var(--hms-shadow) !important;
        }

        .card-header,
        .section-card .card-header {
            background: #161F2E !important;
            color: #F9FAFB !important;
            border-bottom: 1px solid #303C4D !important;
            font-weight: 700;
        }

        .card-body {
            color: #E5E7EB !important;
        }

        /* REPORT CARDS - OVERRIDE INLINE STYLES */

        #reportBox > .card {
            background: #161F2E !important;
            color: #E5E7EB !important;
            border-color: #303C4D !important;
        }

        #reportBox .row.g-3.mb-4 > div > div {
            background: #161F2E !important;
            color: #E5E7EB !important;
            border: 1px solid #303C4D !important;
            box-shadow: var(--hms-shadow) !important;
        }

        #reportBox .row.g-3.mb-4 small {
            color: #9CA3AF !important;
        }

        #reportBox .row.g-3.mb-4 h4,
        #reportBox .row.g-3.mb-4 h5 {
            color: #F9FAFB !important;
        }

        /* BUTTONS */

        .btn {
            border-radius: 8px;
            font-weight: 600;
            transition: .2s ease;
        }

        .btn-primary {
            background: #138F83 !important;
            border-color: #20A99A !important;
            color: #FFFFFF !important;
        }

        .btn-primary:hover,
        .btn-primary:focus {
            background: #0F766E !important;
            border-color: #0F766E !important;
            color: #FFFFFF !important;
            box-shadow: 0 4px 12px rgba(19,143,131,.25);
        }

        .btn-success {
            background: #138F83 !important;
            border-color: #20A99A !important;
            color: #FFFFFF !important;
        }

        .btn-outline-primary {
            color: #65B7D9 !important;
            border-color: #65B7D9 !important;
        }

        .btn-outline-primary:hover {
            background: #244D78 !important;
            color: #FFFFFF !important;
        }

        .btn-light {
            background: #244D78 !important;
            border-color: #303C4D !important;
            color: #E5E7EB !important;
        }

        /* FORMS */

        .form-control,
        .form-select,
        input.form-control,
        select.form-select,
        textarea.form-control {
            background: #111C2D !important;
            color: #E5E7EB !important;
            border: 1px solid #303C4D !important;
            border-radius: 8px;
            min-height: 42px;
        }

        .form-control::placeholder,
        textarea::placeholder {
            color: #9CA3AF !important;
            opacity: 1;
        }

        .form-control:focus,
        .form-select:focus,
        textarea.form-control:focus {
            background: #111C2D !important;
            color: #FFFFFF !important;
            border-color: #20A99A !important;
            box-shadow: 0 0 0 3px rgba(32,169,154,.16) !important;
        }

        .form-select option {
            background: #161F2E;
            color: #E5E7EB;
        }

        .form-label,
        label {
            color: #CBD5E1 !important;
            font-weight: 600;
        }

        /* TABLES */

        .table {
            color: #E5E7EB !important;
            border-color: #303C4D !important;
            vertical-align: middle;
            --bs-table-bg: #161F2E;
            --bs-table-color: #E5E7EB;
            --bs-table-border-color: #303C4D;
        }

        .table thead th {
            background: #142B4A !important;
            color: #F9FAFB !important;
            border-color: #303C4D !important;
            font-size: 13px;
            font-weight: 600;
            padding: 13px 12px;
            white-space: nowrap;
        }

        .table tbody td {
            background: #161F2E !important;
            color: #E5E7EB !important;
            padding: 12px;
            border-color: #303C4D !important;
        }

        .table tbody tr:nth-child(even) td {
            background: #1B293B !important;
        }

        .table-hover tbody tr:hover td {
            background: #202E40 !important;
            color: #FFFFFF !important;
        }

        /* TEXT VISIBILITY */

        .text-muted,
        small.text-muted,
        .form-text {
            color: #9CA3AF !important;
        }

        .text-dark {
            color: #E5E7EB !important;
        }

        /* REPORT TABLE */

        #reportBox .table thead th {
            background: #142B4A !important;
            color: #FFFFFF !important;
        }

        #reportBox .table tbody td {
            background: #161F2E !important;
            color: #E5E7EB !important;
        }

        /* MODALS */

        .modal-content {
            background: #161F2E !important;
            color: #E5E7EB !important;
            border: 1px solid #303C4D !important;
            border-radius: 15px;
            box-shadow: 0 15px 45px rgba(0,0,0,.35);
        }

        .modal-header,
        .modal-footer {
            border-color: #303C4D !important;
        }

        .modal-title {
            color: #F9FAFB !important;
        }

        .modal-body {
            color: #E5E7EB !important;
        }

        /* DROPDOWNS */

        .dropdown-menu {
            background: #161F2E !important;
            border: 1px solid #303C4D !important;
            border-radius: 10px;
            box-shadow: var(--hms-shadow);
        }

        .dropdown-item {
            color: #E5E7EB !important;
            border-radius: 6px;
        }

        .dropdown-item:hover {
            background: #244D78 !important;
            color: #FFFFFF !important;
        }

        /* QUICK ACTIONS */

        #dashboardQuickActions a.card {
            text-decoration: none;
            transition: transform .2s ease, box-shadow .2s ease;
        }

        #dashboardQuickActions a.card:hover {
            transform: translateY(-3px);
            box-shadow: 0 9px 22px rgba(0,0,0,.30) !important;
        }

        /* TOAST */

        .toast {
            background: #161F2E;
            color: #E5E7EB;
            border: 1px solid #303C4D;
            border-radius: 11px;
            box-shadow: 0 8px 25px rgba(0,0,0,.25);
        }

        /* IMAGE */

        #dashboardHostelImage {
            border-radius: 13px;
            object-fit: cover;
        }

        /* ACCESSIBILITY */

        button:focus-visible,
        a:focus-visible,
        input:focus-visible,
        select:focus-visible {
            outline: 3px solid #65B7D9;
            outline-offset: 2px;
        }

        /* SCROLLBAR */

        ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
        }

        ::-webkit-scrollbar-track {
            background: #0B1120;
        }

        ::-webkit-scrollbar-thumb {
            background: #303C4D;
            border-radius: 10px;
        }

        ::-webkit-scrollbar-thumb:hover {
            background: #52677F;
        }

        /* RESPONSIVE */

        @media (max-width: 768px) {

            .card {
                border-radius: 11px !important;
            }

            .btn {
                padding: 8px 11px;
            }

            .table thead th,
            .table tbody td {
                padding: 10px 8px;
                font-size: 12px;
            }
        }

    `;

    document.head.appendChild(style);
}

// =====================================================
// HOSTEL SELECTION
// =====================================================

function getSelectedHostel() {
    return localStorage.getItem('selectedHostel') || '';
}

function setSelectedHostel(type) {
    if (type === 'BOYS' || type === 'GIRLS') {
        localStorage.setItem('selectedHostel', type);
    }
}

function getHostelName() {
    return getSelectedHostel() === 'BOYS'
        ? 'Boys Hostel'
        : 'Girls Hostel';
}

function selectHostel(type) {
    setSelectedHostel(type);
    window.location.href = '/index.html';
}

function switchHostel() {
    localStorage.removeItem('selectedHostel');
    window.location.href = '/index.html';
}

function updateHostelNavigation() {
    const hostel = getSelectedHostel();
    if (!hostel) return;

    document.querySelectorAll('.sidebar a[href]').forEach(link => {
        const url = new URL(link.href, window.location.origin);

        if (
            url.origin === window.location.origin &&
            url.pathname.endsWith('.html') &&
            !url.pathname.endsWith('index.html')
        ) {
            url.searchParams.set('hostelType', hostel);
            link.href = url.pathname + url.search;
        }
    });
}

function initializeHostelPage() {
    document.title = 'Hostel Management System';

    const systemTitle =
        document.getElementById('systemTitle') ||
        document.getElementById('pageTitle');

    if (systemTitle) {
        systemTitle.textContent = 'Hostel Management System';
    }

    const selection = document.getElementById('hostelSelection');
    const layout = document.getElementById('appLayout');

    if (!selection || !layout) return false;

    const hostel = getSelectedHostel();

    if (!hostel) {
        selection.style.display = 'flex';
        layout.style.display = 'none';
        return false;
    }

    selection.style.display = 'none';
    layout.style.display = 'block';

    const hostelName = hostel === 'BOYS'
        ? 'Boys Hostel'
        : 'Girls Hostel';

    const hostelImage = hostel === 'BOYS'
        ? '/images/boys-hostel.jpg'
        : '/images/girls-hostel.jpg';

    const sidebarName =
        document.getElementById('sidebarHostelName');

    const heading =
        document.getElementById('dashboardHeading');

    const subheading =
        document.getElementById('dashboardSubheading');

    const welcome =
        document.getElementById('welcomeHeading');

    const image =
        document.getElementById('dashboardHostelImage');

    if (sidebarName) sidebarName.textContent = hostelName;
    if (heading) heading.textContent = hostelName + ' Dashboard';

    if (subheading) {
        subheading.textContent =
            'Overview of ' + hostelName.toLowerCase() + ' operations';
    }

    if (welcome) welcome.textContent = 'Welcome to ' + hostelName;
    if (image) image.src = hostelImage;

    updateHostelNavigation();
    return true;
}

window.selectHostel = selectHostel;
window.switchHostel = switchHostel;

// =====================================================
// COMMON FUNCTIONS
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
    const totalFees = Number(student.totalFees || 0);
    const feesPaid = Number(student.feesPaid || 0);

    return Math.max(0, totalFees - feesPaid);
}

function getRoomOccupancy(students) {
    const occupancy = {};

    students.forEach(student => {
        const room = String(student.roomNumber || '')
            .trim()
            .toUpperCase();

        if (!room) return;

        occupancy[room] = (occupancy[room] || 0) + 1;
    });

    return occupancy;
}

// =====================================================
// STUDENT API
// =====================================================

a
async function getStudents() {
    const selectedHostel = getSelectedHostel();

    if (!selectedHostel) {
        throw new Error('Please select Boys Hostel or Girls Hostel.');
    }

    const response = await fetch(`${API}?size=1000`);

    if (!response.ok) {
        throw new Error('Unable to load student records.');
    }

    const data = await response.json();

    let students = [];

    if (Array.isArray(data)) {
        students = data;
    } else if (Array.isArray(data.content)) {
        students = data.content;
    } else if (Array.isArray(data.data)) {
        students = data.data;
    } else if (Array.isArray(data.data?.content)) {
        students = data.data.content;
    }

    console.log('Student API response:', data);
    console.log('Selected hostel:', selectedHostel);
    console.log('Total students received:', students.length);

    if (students.length > 0) {
        const hasHostelType = students.some(student =>
            student.hostelType !== undefined ||
            student.hostel_type !== undefined
        );

        if (!hasHostelType) {
            throw new Error(
                'Hostel type is missing from the student API response. Check your backend response.'
            );
        }
    }

    const filteredStudents = students.filter(student => {
        const hostelType = String(
            student.hostelType ?? student.hostel_type ?? ''
        ).trim().toUpperCase();

        return hostelType === selectedHostel;
    });

    console.log(
        'Students matching selected hostel:',
        filteredStudents.length
    );

    return filteredStudents;
}

// =====================================================
// FIXED ROOM LIST - 100 ROOMS
// =====================================================

function getFixedRooms() {
    const rooms = [];

    ['A', 'B', 'C', 'D'].forEach(block => {
        for (let number = 101; number <= 125; number++) {
            rooms.push({
                roomNumber: `${block}-${number}`,
                capacity: ROOM_CAPACITY,
                active: true
            });
        }
    });

    return rooms;
}

async function getRegisteredRooms() {
    return getFixedRooms();
}

// =====================================================
// API REQUEST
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
    } catch {
        throw new Error(
            'Unable to connect to the server. Please check your internet connection.'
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
            404: 'The requested record could not be found.',
            409: 'This operation conflicts with an existing record.',
            500: 'Something went wrong on the server. Please try again later.',
            503: 'The service is temporarily unavailable. Please try again.'
        };

        throw new Error(
            message ||
            statusMessages[response.status] ||
            'The request could not be completed.'
        );
    }

    if (response.status === 204) return null;

    const responseText = await response.text();

    if (!responseText) return null;

    try {
        return JSON.parse(responseText);
    } catch {
        return responseText;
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
// TOAST NOTIFICATIONS
// =====================================================

function showToast(message, type = 'success') {
    let container = document.getElementById('toastContainer');

    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className =
            'toast-container position-fixed top-0 end-0 p-3';
        container.style.zIndex = '1200';
        container.style.maxWidth = '380px';
        document.body.appendChild(container);
    }

    const configurations = {
        success: {
            title: 'Success',
            icon: 'bi-check-circle-fill',
            color: '#198754',
            background: '#eaf7ef'
        },
        danger: {
            title: 'Error',
            icon: 'bi-exclamation-circle-fill',
            color: '#dc3545',
            background: '#fff0f0'
        },
        warning: {
            title: 'Attention',
            icon: 'bi-exclamation-triangle-fill',
            color: '#d97706',
            background: '#fff7e6'
        },
        info: {
            title: 'Information',
            icon: 'bi-info-circle-fill',
            color: '#0d6efd',
            background: '#eef5ff'
        }
    };

    const config = configurations[type] || configurations.info;
    const toast = document.createElement('div');

    toast.className = 'toast border-0 shadow-lg mb-2';
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');

    toast.style.borderRadius = '12px';
    toast.style.overflow = 'hidden';
    toast.style.borderLeft = `4px solid ${config.color}`;

    const header = document.createElement('div');
    header.className = 'toast-header border-0';
    header.style.background = config.background;
    header.style.padding = '12px 14px';

    const icon = document.createElement('i');
    icon.className = `bi ${config.icon} me-2`;
    icon.style.color = config.color;

    const heading = document.createElement('strong');
    heading.className = 'me-auto';
    heading.textContent = config.title;

    const time = document.createElement('small');
    time.className = 'text-muted';
    time.textContent = 'Just now';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'btn-close ms-2';
    closeButton.setAttribute('data-bs-dismiss', 'toast');
    closeButton.setAttribute('aria-label', 'Close');

    header.append(icon, heading, time, closeButton);

    const body = document.createElement('div');
    body.className = 'toast-body';
    body.style.padding = '14px';
    body.style.fontSize = '14px';
    body.textContent = String(message);

    toast.append(header, body);
    container.appendChild(toast);

    if (window.bootstrap?.Toast) {
        const instance = new bootstrap.Toast(toast, {
            animation: true,
            autohide: true,
            delay: 4000
        });

        toast.addEventListener('hidden.bs.toast', () => toast.remove());
        instance.show();
    } else {
        toast.classList.add('show');
        setTimeout(() => toast.remove(), 4000);
    }
}

// =====================================================
// CONFIRMATION MODAL
// =====================================================

function confirmAction({
    title = 'Confirm Action',
    message = 'Are you sure you want to continue?',
    buttonText = 'Confirm',
    buttonClass = 'btn-primary'
}) {
    return new Promise(resolve => {
        let modalElement =
            document.getElementById('hmsConfirmModal');

        if (!modalElement) {
            modalElement = document.createElement('div');

            modalElement.id = 'hmsConfirmModal';
            modalElement.className = 'modal fade';
            modalElement.tabIndex = -1;
            modalElement.setAttribute('aria-hidden', 'true');

            modalElement.innerHTML = `
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content border-0 shadow-lg"
                         style="border-radius:16px;">
                        <div class="modal-body text-center p-4">
                            <div id="hmsConfirmIcon"
                                 class="mx-auto mb-3 rounded-circle
                                        d-flex align-items-center
                                        justify-content-center"
                                 style="width:64px;height:64px;background:#eff6ff;">
                                <i class="bi bi-question-circle-fill
                                          text-primary fs-2"></i>
                            </div>

                            <h5 id="hmsConfirmTitle"
                                class="fw-bold mb-2">Confirm Action</h5>

                            <p id="hmsConfirmMessage"
                               class="text-muted mb-4"></p>

                            <div class="d-flex justify-content-center gap-2">
                                <button type="button"
                                        class="btn btn-light border px-4"
                                        data-bs-dismiss="modal">
                                    Cancel
                                </button>

                                <button type="button"
                                        id="hmsConfirmButton"
                                        class="btn btn-primary px-4">
                                    Confirm
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            document.body.appendChild(modalElement);
        }

        if (!window.bootstrap?.Modal) {
            resolve(window.confirm(message));
            return;
        }

        const titleElement =
            document.getElementById('hmsConfirmTitle');

        const messageElement =
            document.getElementById('hmsConfirmMessage');

        const confirmButton =
            document.getElementById('hmsConfirmButton');

        const iconElement =
            document.getElementById('hmsConfirmIcon');

        titleElement.textContent = title;
        messageElement.textContent = message;
        confirmButton.textContent = buttonText;
        confirmButton.className = `btn ${buttonClass} px-4`;

        if (buttonClass.includes('danger')) {
            iconElement.style.background = '#fef2f2';
            iconElement.innerHTML =
                '<i class="bi bi-exclamation-triangle-fill text-danger fs-2"></i>';
        } else {
            iconElement.style.background = '#eff6ff';
            iconElement.innerHTML =
                '<i class="bi bi-question-circle-fill text-primary fs-2"></i>';
        }

        const modal =
            bootstrap.Modal.getOrCreateInstance(modalElement);

        let confirmed = false;
        let completed = false;

        const cleanup = () => {
            confirmButton.removeEventListener('click', onConfirm);
            modalElement.removeEventListener('hidden.bs.modal', onHide);
        };

        const onConfirm = () => {
            confirmed = true;
            modal.hide();
        };

        const onHide = () => {
            if (completed) return;

            completed = true;
            cleanup();
            resolve(confirmed);
        };

        confirmButton.addEventListener('click', onConfirm);
        modalElement.addEventListener('hidden.bs.modal', onHide);

        modal.show();
    });
}

// =====================================================
// DASHBOARD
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

	            backgroundColor: ['#16804A', '#D97706'],

	            borderWidth: 3,

	            borderColor: '#FFFFFF',

	            hoverOffset: 5

	        }]

	    },

	    options: {

	        responsive: true,

	        maintainAspectRatio: false,

	        cutout: '68%',

	        plugins: {

	            legend: {

	                display: true,

	                position: 'bottom',

	                labels: {

	                    usePointStyle: true,

	                    padding: 18,

	                    color: '#E5E7EB',

	                    font: {

	                        size: 13,

	                        weight: '600'

	                    }

	                }

	            }

	        }

	    }

	});

	}

function renderDashboardQuickActions() {
    const content = document.getElementById('content');

    if (
        !content ||
        document.getElementById('dashboardQuickActions')
    ) return;

    const hostel = getSelectedHostel();
    const section = document.createElement('section');

    section.id = 'dashboardQuickActions';
    section.className = 'mt-4';

    section.innerHTML = `
        <h5 class="fw-bold mb-3">Hostel Management</h5>

        <div class="row g-3">
            <div class="col-md-4">
                <a href="/add.html?hostelType=${encodeURIComponent(hostel)}"
                    class="card h-100 text-decoration-none shadow-sm border-0">
                    <div class="card-body d-flex align-items-center gap-3 p-4">
                        <div class="rounded-3 p-3"
                             style="background:#EAF2F9;">
                            <i class="bi bi-person-plus fs-3"
                               style="color:#163A5F;"></i>
                        </div>
                        <div>
                            <h6 class="fw-bold text-dark mb-1">Add Student</h6>
                            <small class="text-muted">Register a new resident</small>
                        </div>
                    </div>
                </a>
            </div>

            <div class="col-md-4">
                <a href="/manage.html?hostelType=${encodeURIComponent(hostel)}"
                    class="card h-100 text-decoration-none shadow-sm border-0">
                    <div class="card-body d-flex align-items-center gap-3 p-4">
                        <div class="rounded-3 p-3"
                             style="background:#E8F5EE;">
                            <i class="bi bi-people fs-3 text-success"></i>
                        </div>
                        <div>
                            <h6 class="fw-bold text-dark mb-1">Manage Students</h6>
                            <small class="text-muted">Manage resident records</small>
                        </div>
                    </div>
                </a>
            </div>

            <div class="col-md-4">
                <a href="/reports.html?hostelType=${encodeURIComponent(hostel)}"
                    class="card h-100 text-decoration-none shadow-sm border-0">
                    <div class="card-body d-flex align-items-center gap-3 p-4">
                        <div class="rounded-3 p-3"
                             style="background:#FFF4E5;">
                            <i class="bi bi-file-earmark-pdf fs-3 text-warning"></i>
                        </div>
                        <div>
                            <h6 class="fw-bold text-dark mb-1">Reports</h6>
                            <small class="text-muted">Generate PDF reports</small>
                        </div>
                    </div>
                </a>
            </div>
        </div>

        <div class="row g-3 mt-2">
            <div class="col-md-4">
                <div class="card border-0 shadow-sm h-100">
                    <div class="card-body p-4">
                        <small class="text-muted">Rooms in Use</small>
                        <h4 id="dashboardRooms" class="fw-bold mt-2"
                            style="color:#163A5F;">—</h4>
                    </div>
                </div>
            </div>

            <div class="col-md-4">
                <div class="card border-0 shadow-sm h-100">
                    <div class="card-body p-4">
                        <small class="text-muted">Available Beds</small>
                        <h4 id="dashboardBeds" class="fw-bold mt-2"
                            style="color:#16804A;">—</h4>
                    </div>
                </div>
            </div>

            <div class="col-md-4">
                <div class="card border-0 shadow-sm h-100">
                    <div class="card-body p-4">
                        <small class="text-muted">Full Rooms</small>
                        <h4 id="dashboardFullRooms" class="fw-bold mt-2"
                            style="color:#B42318;">—</h4>
                    </div>
                </div>
            </div>
        </div>
    `;

    content.appendChild(section);
}

// =====================================================
// DASHBOARD ROOM OCCUPANCY - 100 FIXED ROOMS
// =====================================================

async function loadDashboardRoomOccupancy() {
    const roomsElement = document.getElementById('dashboardRooms');
    const bedsElement = document.getElementById('dashboardBeds');
    const fullElement = document.getElementById('dashboardFullRooms');

    if (!roomsElement || !bedsElement || !fullElement) return;

    try {
        const students = await getStudents();
        const rooms = getFixedRooms();
        const occupancy = getRoomOccupancy(students);

        let roomsInUse = 0;
        let fullRooms = 0;
        let availableBeds = 0;

        rooms.forEach(room => {
            const roomNumber = room.roomNumber;
            const capacity = ROOM_CAPACITY;
            const occupied = occupancy[roomNumber] || 0;
            const available = Math.max(0, capacity - occupied);

            if (occupied > 0) roomsInUse++;
            if (available === 0) fullRooms++;

            availableBeds += available;
        });

        roomsElement.textContent = `${roomsInUse} / ${rooms.length}`;
        bedsElement.textContent = availableBeds;
        fullElement.textContent = fullRooms;

    } catch (error) {
        console.error('Dashboard room occupancy error:', error);

        roomsElement.textContent = '—';
        bedsElement.textContent = '—';
        fullElement.textContent = '—';
    }
}

// =====================================================
// LIVE CLOCK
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

// =====================================================
// STUDENT NAME VALIDATION
// =====================================================

function initializeStudentNameInput() {
    const nameInput = document.getElementById('sName');

    if (
        !nameInput ||
        nameInput.dataset.nameFilterReady === 'true'
    ) return;

    nameInput.dataset.nameFilterReady = 'true';

    nameInput.addEventListener('input', function () {
        this.value = this.value
            .replace(/[^a-zA-Z ]/g, '')
            .replace(/ {2,}/g, ' ');
    });
}

// =====================================================
// ROOM DROPDOWN - 100 FIXED ROOMS
// =====================================================

function ensureRoomDropdown() {
    let roomField = document.getElementById('sRoom');

    if (!roomField) return null;

    if (roomField.tagName.toLowerCase() !== 'select') {
        const dropdown = document.createElement('select');

        dropdown.id = roomField.id;
        dropdown.name = roomField.name || 'roomNumber';
        dropdown.className = roomField.className || 'form-select';
        dropdown.required = roomField.required;
        dropdown.disabled = roomField.disabled;
        dropdown.setAttribute('aria-label', 'Room Number');

        roomField.replaceWith(dropdown);
        roomField = dropdown;
    }

    return roomField;
}

async function loadRoomDropdown(selectedRoom = '') {
    const roomSelect = ensureRoomDropdown();
    const roomHelp = document.getElementById('roomHelp');

    if (!roomSelect) return;

    const requestId = ++roomDropdownRequestId;
    const selected = String(selectedRoom || '')
        .trim()
        .toUpperCase();

    roomSelect.disabled = true;
    roomSelect.innerHTML =
        '<option value="">Loading rooms...</option>';

    try {
        const students = await getStudents();

        if (requestId !== roomDropdownRequestId) return;

        const rooms = getFixedRooms();
        registeredRooms = rooms;

        const occupancy = getRoomOccupancy(students);

        roomSelect.innerHTML =
            '<option value="">Select Room Number</option>';

        rooms.forEach(room => {
            const roomNumber = room.roomNumber;
            const occupied = occupancy[roomNumber] || 0;
            const available = Math.max(
                0,
                ROOM_CAPACITY - occupied
            );

            const isFull = available === 0;
            const isCurrentRoom = roomNumber === selected;

            const option = document.createElement('option');

            option.value = roomNumber;

            option.textContent = isFull
                ? `${roomNumber} (FULL)`
                : `${roomNumber} (${available} beds available)`;

            option.disabled = isFull && !isCurrentRoom;

            if (isCurrentRoom) {
                option.selected = true;
            }

            roomSelect.appendChild(option);
        });

        if (selected && !rooms.some(room =>
            room.roomNumber === selected
        )) {
            const oldRoomOption = document.createElement('option');
            oldRoomOption.value = selected;
            oldRoomOption.textContent = `${selected} (Current room)`;
            oldRoomOption.selected = true;
            roomSelect.appendChild(oldRoomOption);
        }

        if (roomHelp) {
            roomHelp.textContent =
                '100 rooms: A-101 to A-125, B-101 to B-125, C-101 to C-125 and D-101 to D-125. Each room has 3 beds.';
        }

    } catch (error) {
        console.error('Room dropdown error:', error);

        if (requestId !== roomDropdownRequestId) return;

        roomSelect.innerHTML =
            '<option value="">Unable to load rooms</option>';

        if (roomHelp) {
            roomHelp.textContent =
                'Unable to load room availability. Please refresh the page.';
        }

        showToast(
            friendlyError(error, 'Unable to load student records for room availability.'),
            'danger'
        );

    } finally {
        if (requestId === roomDropdownRequestId) {
            roomSelect.disabled = false;
        }
    }
}

// =====================================================
// STUDENT FORM VALUES AND VALIDATION
// =====================================================

function getFormValues() {
    const totalFeesInput =
        document.getElementById('sFees') ||
        document.getElementById('sTotal');

    return {
        studentName:
            document.getElementById('sName')?.value.trim() || '',

        hostelType: getSelectedHostel(),

        roomNumber:
            document.getElementById('sRoom')?.value.trim().toUpperCase() || '',

        admissionDate:
            document.getElementById('sDate')?.value || '',

        totalFees:
            Number(totalFeesInput?.value || 0),

        feesPaid:
            Number(document.getElementById('sPaid')?.value || 0)
    };
}

function validateStudent(student) {

    if (
        !/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(student.studentName) ||
        student.studentName.length > 60 ||
        student.studentName.replace(/ /g, '').length < 2
    ) {
        return 'Student name can contain English letters (A-Z, a-z) and spaces only.';
    }

    if (!student.roomNumber) {
        return 'Please select a room number.';
    }

    const roomExists = registeredRooms.some(room =>
        String(room.roomNumber || '').trim().toUpperCase() ===
        student.roomNumber
    );

    if (!roomExists) {
        return 'Please select a valid room number.';
    }

    if (!student.admissionDate) {
        return 'Please select the admission date.';
    }

    if (!student.hostelType) {
        return 'Please select Boys Hostel or Girls Hostel.';
    }

    if (
        !Number.isFinite(student.totalFees) ||
        !Number.isFinite(student.feesPaid) ||
        student.totalFees <= 0 ||
        student.feesPaid < 0
    ) {
        return 'Total fees must be greater than zero. Fees paid cannot be negative.';
    }

    if (student.feesPaid > student.totalFees) {
        return 'Fees paid cannot be greater than total fees.';
    }

    return null;
}


// =====================================================
// INITIALIZE ADD / UPDATE STUDENT FORM
// =====================================================

async function initializeStudentForm() {
    const form = document.getElementById('studentForm');
    if (!form) return;

    initializeStudentNameInput();

    const params = new URLSearchParams(window.location.search);
    editingStudentId = params.get('id');

    const submitButton =
        document.getElementById('submitStudentBtn') ||
        document.getElementById('submitBtn');

    const totalFeesInput =
        document.getElementById('sFees') ||
        document.getElementById('sTotal');

    const formHeading =
        document.getElementById('formHeader') ||
        document.querySelector('.form-card-header h5');

    if (editingStudentId) {
        try {
            const student =
                await apiRequest(`${API}/${editingStudentId}`);

            if (
                String(student.hostelType || '').toUpperCase() !==
                getSelectedHostel()
            ) {
                showToast(
                    'This student does not belong to the selected hostel.',
                    'danger'
                );
                return;
            }

            document.getElementById('sName').value =
                student.studentName || '';

            await loadRoomDropdown(student.roomNumber || '');

            document.getElementById('sDate').value =
                String(student.admissionDate || '').slice(0, 10);

            if (totalFeesInput) {
                totalFeesInput.value = student.totalFees ?? 0;
            }

            document.getElementById('sPaid').value =
                student.feesPaid ?? 0;

            if (formHeading) {
                formHeading.innerHTML =
                    '<i class="bi bi-pencil-square me-2"></i>Update Student Details';
            }

            if (submitButton) {
                submitButton.innerHTML =
                    '<i class="bi bi-check-circle me-1"></i>Update Student';
            }

        } catch (error) {
            console.error('Edit loading error:', error);

            showToast(
                friendlyError(error, 'Unable to load student details.'),
                'danger'
            );
            return;
        }
    } else {
        await loadRoomDropdown();
    }

    form.addEventListener('input', () => {
        if (formInitiallyLoaded) formIsDirty = true;
    });

    form.addEventListener('change', () => {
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

        const originalText = submitButton?.innerHTML;

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent =
                editingStudentId ? 'Updating...' : 'Saving...';
        }

        try {
            if (editingStudentId) {
                const confirmed = await confirmAction({
                    title: 'Confirm Student Update',
                    message:
                        'Are you sure you want to save these changes to this student record?',
                    buttonText: 'Yes, Update',
                    buttonClass: 'btn-primary'
                });

                if (!confirmed) return;

                await apiRequest(
                    `${API}/${editingStudentId}`,
                    'PUT',
                    student
                );

                formIsDirty = false;

                showToast(
                    'Student details have been updated successfully.',
                    'success'
                );

                setTimeout(() => {
                    window.location.href =
                        `/manage.html?hostelType=${getSelectedHostel()}`;
                }, 900);

            } else {
                await apiRequest(API, 'POST', student);

                showToast(
                    'New student has been registered successfully.',
                    'success'
                );

                form.reset();
                form.classList.remove('was-validated');
                formIsDirty = false;

                await loadRoomDropdown();
            }

        } catch (error) {
            console.error('Student save error:', error);

            showToast(
                friendlyError(error, 'Unable to save student details.'),
                'danger'
            );

        } finally {
            if (submitButton) {
                submitButton.disabled = false;

                submitButton.innerHTML = originalText ||
                    (editingStudentId
                        ? '<i class="bi bi-check-circle me-1"></i>Update Student'
                        : '<i class="bi bi-check-circle me-1"></i>Save Student');
            }
        }
    });

    const cancelButton =
        document.getElementById('cancelFormBtn');

    if (cancelButton) {
        cancelButton.addEventListener('click', async event => {
            event.preventDefault();

            if (formIsDirty) {
                const confirmed = await confirmAction({
                    title: 'Discard Your Changes?',
                    message:
                        'You have unsaved changes. Are you sure you want to discard them and leave this page?',
                    buttonText: 'Discard Changes',
                    buttonClass: 'btn-danger'
                });

                if (!confirmed) return;
            }

            formIsDirty = false;

            window.location.href =
                `/manage.html?hostelType=${getSelectedHostel()}`;
        });
    }

    const resetButton =
        document.getElementById('resetStudentForm');

    if (resetButton) {
        resetButton.addEventListener('click', () => {
            setTimeout(() => {
                formIsDirty = false;
                form.classList.remove('was-validated');

                if (!editingStudentId) {
                    loadRoomDropdown();
                }
            }, 0);
        });
    }
}

// =====================================================
// MANAGE STUDENTS
// =====================================================

async function loadStudents() {

    const tableBody = document.getElementById('studentTable');

    try {

        allStudents = await getStudents();

        // Update student table
        if (tableBody) {
            renderStudentTable(allStudents);
        }

        // Update dashboard recent admissions
        renderRecentAdmissions(allStudents);

    } catch (error) {

        console.error('Student loading error:', error);

        if (tableBody) {

            tableBody.innerHTML = `

                <tr>

                    <td colspan="9" class="text-center text-danger py-4">

                        Unable to load student records. Please refresh the page.

                    </td>

                </tr>

            `;

        }

        console.error('Recent admissions loading error:', error);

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
                <td colspan="9" class="text-center text-muted py-4">
                    <i class="bi bi-people fs-3 d-block mb-2"></i>
                    No student records found.
                </td>
            </tr>
        `;

        toggleRow();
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

                <td class="fw-semibold">#${escapeHTML(id)}</td>

                <td class="fw-semibold">
                    ${escapeHTML(student.studentName)}
                </td>

                <td>${escapeHTML(student.roomNumber)}</td>

                <td>${escapeHTML(student.admissionDate)}</td>

                <td style="white-space:nowrap;">
                    ${formatCurrency(student.totalFees)}
                </td>

                <td class="fw-semibold"
                    style="color:#16804A !important; white-space:nowrap;">
                    ${formatCurrency(student.feesPaid)}
                </td>

                <td class="fw-bold"
                    style="color:#B42318 !important; white-space:nowrap;">
                    ${formatCurrency(getPendingFees(student))}
                </td>

                <td>
                    <div class="d-flex gap-2">
                        <a href="/add.html?id=${encodeURIComponent(id)}&hostelType=${getSelectedHostel()}"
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

    toggleRow();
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
    const selected =
        document.querySelectorAll('.student-checkbox:checked');

    const count = document.getElementById('selectedCount');
    if (count) count.textContent = selected.length;

    const selectAll = document.getElementById('selectAll');

    if (selectAll) {
        const all = document.querySelectorAll('.student-checkbox');

        selectAll.checked =
            all.length > 0 && selected.length === all.length;
    }
}

function toggleAll(checkbox) {
    document.querySelectorAll('.student-checkbox').forEach(item => {
        item.checked = checkbox.checked;
    });

    toggleRow();
}

// =====================================================
// DELETE STUDENT
// =====================================================

async function deleteStudent(id) {
    const student = allStudents.find(
        item => String(getStudentId(item)) === String(id)
    );

    const studentName = student?.studentName || `Student #${id}`;

    const confirmed = await confirmAction({
        title: 'Delete Student Record?',
        message:
            `Are you sure you want to permanently delete ${studentName}'s record? This action cannot be undone.`,
        buttonText: 'Yes, Delete',
        buttonClass: 'btn-danger'
    });

    if (!confirmed) return;

    try {
        await apiRequest(`${API}/${id}`, 'DELETE');

        showToast(
            `${studentName}'s record has been deleted successfully.`,
            'success'
        );

        await loadStudents();

    } catch (error) {
        console.error('Delete error:', error);

        showToast(
            friendlyError(error, 'Unable to delete this student.'),
            'danger'
        );
    }
}

window.deleteStudent = deleteStudent;

// =====================================================
// DELETE SELECTED STUDENTS
// =====================================================

async function deleteSelected() {
    const selected = [
        ...document.querySelectorAll('.student-checkbox:checked')
    ].map(item => item.value);

    if (!selected.length) {
        showToast(
            'Please select at least one student to delete.',
            'warning'
        );
        return;
    }

    const confirmed = await confirmAction({
        title: 'Delete Selected Students?',
        message:
            `You are about to permanently delete ${selected.length} student record(s). This action cannot be undone. Do you want to continue?`,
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
            friendlyError(
                error,
                'Some student records could not be deleted. Please refresh and check the records.'
            ),
            'danger'
        );

        await loadStudents();
    }
}

// =====================================================
// CSV DOWNLOAD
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
        showToast(
            'There are no student records available to export.',
            'warning'
        );
        return;
    }

    const headers = [
        'Student ID',
        'Student Name',
        'Hostel Type',
        'Room Number',
        'Admission Date',
        'Total Fees',
        'Fees Paid',
        'Pending Fees'
    ];

    const rows = allStudents.map(student => [
        getStudentId(student),
        student.studentName,
        student.hostelType,
        student.roomNumber,
        student.admissionDate,
        student.totalFees,
        student.feesPaid,
        getPendingFees(student)
    ]);

    downloadCSV(headers, rows, 'HMS_Students.csv');

    showToast('Student report exported successfully.', 'success');
}

// =====================================================
// REPORTS
// =====================================================

let currentReportCriteria = '';
let currentReportGeneratedAt = null;

async function loadReportStudents() {
    try {
        reportStudents = await getStudents();
        return true;
    } catch (error) {
        console.error('Report loading error:', error);
        showToast(
            friendlyError(error, 'Unable to load report data.'),
            'danger'
        );
        return false;
    }
}

function getReportDateTime(date = new Date()) {
    return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });
}

// =====================================================
// PREMIUM REPORT DISPLAY
// =====================================================

function displayReport(title, students, criteria = '') {
    const reportBox = document.getElementById('reportBox');
    if (!reportBox) return;

    currentReportTitle = title;
    currentReportData = [...students];
    currentReportCriteria = criteria;
    currentReportGeneratedAt = new Date();

    const totalFees = students.reduce(
        (sum, student) => sum + Number(student.totalFees || 0), 0
    );

    const collected = students.reduce(
        (sum, student) => sum + Number(student.feesPaid || 0), 0
    );

    const pending = students.reduce(
        (sum, student) => sum + getPendingFees(student), 0
    );

    const hostelName = getHostelName();

    reportBox.innerHTML = `
        <div class="card border-0 shadow-sm overflow-hidden"
             style="background:#FFFFFF;border-radius:15px;">

            <div class="p-4"
                 style="background:#163A5F;
                        border-bottom:4px solid #477DAA;">

                <div class="d-flex justify-content-between
                            align-items-center flex-wrap gap-3">

                    <div>
                        <h4 class="fw-bold mb-2"
                            style="color:#FFFFFF !important;">
                            ${escapeHTML(title)}
                        </h4>

                        <p class="mb-0"
                           style="color:#E2EAF2 !important;">
                            <i class="bi bi-building me-2"></i>
                            ${escapeHTML(hostelName)}
                        </p>
                    </div>

                    <button class="btn btn-light fw-semibold"
                            type="button"
                            onclick="exportReportPDF()"
                            style="color:#163A5F;
                                   border-radius:8px;
                                   padding:10px 17px;">
                        <i class="bi bi-file-earmark-pdf me-2"></i>
                        Download PDF
                    </button>
                </div>
            </div>

            <div class="p-4">

                <div class="rounded-3 p-3 mb-4"
                     style="background:#163A5F;
                            border-left:5px solid #8CB5D8;">

                    <h6 class="fw-bold mb-2"
                        style="color:#FFFFFF !important;">
                        <i class="bi bi-funnel me-2"></i>
                        Report Criteria
                    </h6>

                    <p class="mb-0"
                       style="color:#EAF1F8 !important;
                              line-height:1.6;">
                        ${escapeHTML(criteria || 'All available student records.')}
                    </p>
                </div>

                <div class="row g-3 mb-4">

                    <div class="col-xl-3 col-md-6 col-6">
                        <div class="h-100 p-3 rounded-3"
                             style="background:#FFFFFF;
                                    border:1px solid #DCE5EE;
                                    border-top:4px solid #163A5F;
                                    box-shadow:0 3px 10px rgba(22,58,95,.07);">
                            <small class="d-block fw-semibold mb-2"
                                   style="color:#34495E;">
                                Matching Students
                            </small>
                            <h4 class="fw-bold mb-0"
                                style="color:#163A5F;">
                                ${students.length}
                            </h4>
                        </div>
                    </div>

                    <div class="col-xl-3 col-md-6 col-6">
                        <div class="h-100 p-3 rounded-3"
                             style="background:#FFFFFF;
                                    border:1px solid #DCE5EE;
                                    border-top:4px solid #477DAA;
                                    box-shadow:0 3px 10px rgba(22,58,95,.07);">
                            <small class="d-block fw-semibold mb-2"
                                   style="color:#34495E;">
                                Total Fees
                            </small>
                            <h5 class="fw-bold mb-0"
                                style="color:#163A5F;">
                                ${formatCurrency(totalFees)}
                            </h5>
                        </div>
                    </div>

                    <div class="col-xl-3 col-md-6 col-6">
                        <div class="h-100 p-3 rounded-3"
                             style="background:#FFFFFF;
                                    border:1px solid #DCE5EE;
                                    border-top:4px solid #16804A;
                                    box-shadow:0 3px 10px rgba(22,58,95,.07);">
                            <small class="d-block fw-semibold mb-2"
                                   style="color:#34495E;">
                                Fees Collected
                            </small>
                            <h5 class="fw-bold mb-0"
                                style="color:#16804A;">
                                ${formatCurrency(collected)}
                            </h5>
                        </div>
                    </div>

                    <div class="col-xl-3 col-md-6 col-6">
                        <div class="h-100 p-3 rounded-3"
                             style="background:#FFFFFF;
                                    border:1px solid #DCE5EE;
                                    border-top:4px solid #B42318;
                                    box-shadow:0 3px 10px rgba(22,58,95,.07);">
                            <small class="d-block fw-semibold mb-2"
                                   style="color:#34495E;">
                                Pending Fees
                            </small>
                            <h5 class="fw-bold mb-0"
                                style="color:#B42318;">
                                ${formatCurrency(pending)}
                            </h5>
                        </div>
                    </div>
                </div>

                <div class="d-flex align-items-center mb-3">
                    <div class="me-3"
                         style="width:5px;
                                height:27px;
                                background:#163A5F;
                                border-radius:5px;">
                    </div>

                    <h6 class="fw-bold mb-0"
                        style="color:#163A5F;">
                        Student-wise Details
                    </h6>
                </div>

                <div class="table-responsive rounded-3"
                     style="border:1px solid #DCE5EE;">

                    <table class="table table-hover align-middle mb-0">

                        <thead>
                            <tr>
                                <th class="py-3 px-3">ID</th>
                                <th class="py-3">Student Name</th>
                                <th class="py-3">Room</th>
                                <th class="py-3">Total Fees</th>
                                <th class="py-3">Paid Fees</th>
                                <th class="py-3 px-3">Pending Fees</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${students.map(student => `
                                <tr>
                                    <td class="px-3 fw-semibold"
                                        style="color:#34495E;">
                                        #${escapeHTML(getStudentId(student))}
                                    </td>

                                    <td class="fw-semibold"
                                        style="color:#243B53;">
                                        ${escapeHTML(student.studentName)}
                                    </td>

                                    <td style="color:#34495E;">
                                        ${escapeHTML(student.roomNumber)}
                                    </td>

                                    <td style="color:#34495E;white-space:nowrap;">
                                        ${formatCurrency(student.totalFees)}
                                    </td>

                                    <td class="fw-semibold"
                                        style="color:#16804A;white-space:nowrap;">
                                        ${formatCurrency(student.feesPaid)}
                                    </td>

                                    <td class="px-3 fw-bold"
                                        style="color:#B42318;white-space:nowrap;">
                                        ${formatCurrency(getPendingFees(student))}
                                    </td>
                                </tr>
                            `).join('') || `
                                <tr>
                                    <td colspan="6"
                                        class="text-center py-5"
                                        style="color:#34495E;">
                                        <i class="bi bi-inbox fs-2 d-block mb-2"
                                           style="color:#8296AA;"></i>
                                        <strong>No matching student records found.</strong>
                                    </td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>

                <div class="d-flex justify-content-between flex-wrap
                            gap-2 mt-3 pt-3"
                     style="border-top:1px solid #E1E8F0;">
                    <small style="color:#64748B;">
                        <i class="bi bi-shield-check me-1"></i>
                        Based on current student records
                    </small>
                    <small style="color:#64748B;">
                        Generated: ${escapeHTML(getReportDateTime(currentReportGeneratedAt))}
                    </small>
                </div>

            </div>
        </div>
    `;

    reportBox.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// =====================================================
// PENDING FEES REPORT
// =====================================================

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

    const matching = reportStudents.filter(student =>
        getPendingFees(student) >= amount
    );

    displayReport(
        'Pending Fees Report',
        matching,
        `Students with outstanding fees greater than or equal to ${formatCurrency(amount)}.`
    );

    showToast(`${matching.length} matching student(s) found.`, 'success');
};

// =====================================================
// ROOM OCCUPANCY REPORT
// =====================================================

window.reportRoom = async function () {
    const room = document.getElementById('roomFilter')
        ?.value.trim().toUpperCase();

    if (!room) {
        showToast('Please select a room number.', 'warning');
        return;
    }

    if (!await loadReportStudents()) return;

    const matching = reportStudents.filter(student =>
        String(student.roomNumber || '').trim().toUpperCase() === room
    );

    displayReport(
        `Room ${room} Occupancy Report`,
        matching,
        `Students currently assigned to room ${room}. Room capacity is ${ROOM_CAPACITY} beds. Occupancy is based on the current student records.`
    );

    showToast(`${matching.length} student(s) found.`, 'success');
};

// =====================================================
// ADMISSION DATE RANGE REPORT
// =====================================================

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

    displayReport(
        'Admission Date Report',
        matching,
        `Students admitted between ${from} and ${to}, inclusive. Only admission dates within this period are included.`
    );

    showToast(`${matching.length} student(s) found.`, 'success');
};

// =====================================================
// LOAD PDF LIBRARY
// =====================================================

async function loadPDFLibrary() {
    if (window.jspdf?.jsPDF) {
        return window.jspdf.jsPDF;
    }

    return new Promise((resolve, reject) => {
        const existingScript =
            document.querySelector('script[data-hms-jspdf]');

        if (existingScript) {
            existingScript.addEventListener('load', () => {
                if (window.jspdf?.jsPDF) {
                    resolve(window.jspdf.jsPDF);
                } else {
                    reject(new Error('PDF library could not be loaded.'));
                }
            }, { once: true });

            existingScript.addEventListener('error', () => {
                reject(new Error('Unable to load the PDF library.'));
            }, { once: true });

            return;
        }

        const script = document.createElement('script');

        script.src =
            'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';

        script.dataset.hmsJspdf = 'true';

        script.onload = () => {
            if (window.jspdf?.jsPDF) {
                resolve(window.jspdf.jsPDF);
            } else {
                reject(new Error('PDF library could not be initialized.'));
            }
        };

        script.onerror = () => {
            reject(new Error('Unable to load the PDF library.'));
        };

        document.head.appendChild(script);
    });
}

// =====================================================
// PROFESSIONAL PDF EXPORT
// =====================================================

async function exportReportPDF() {
    if (!currentReportGeneratedAt) {
        showToast('Please generate a report first.', 'warning');
        return;
    }

    try {
        showToast('Preparing your professional PDF report...', 'info');

        const jsPDF = await loadPDFLibrary();

        const doc = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a4'
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        const margin = 14;

        const hostelName = getHostelName();
        const generatedDate = getReportDateTime(currentReportGeneratedAt);

        const students = currentReportData;

        const totalFees = students.reduce(
            (sum, student) => sum + Number(student.totalFees || 0), 0
        );

        const collected = students.reduce(
            (sum, student) => sum + Number(student.feesPaid || 0), 0
        );

        const pending = students.reduce(
            (sum, student) => sum + getPendingFees(student), 0
        );

        const inr = value =>
            'INR ' + Number(value || 0).toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });

        const addText = (text, x, y, options = {}) => {
            doc.text(String(text), x, y, options);
        };

        // HEADER

        doc.setFillColor(22, 58, 95);
        doc.rect(0, 0, pageWidth, 39, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(21);

        addText('HMS', margin, 16);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);

        addText('HOSTEL MANAGEMENT SYSTEM', margin, 23);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);

        addText(
            currentReportTitle,
            pageWidth - margin,
            17,
            { align: 'right' }
        );

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);

        addText(
            hostelName,
            pageWidth - margin,
            24,
            { align: 'right' }
        );

        // REPORT INFORMATION

        let y = 49;

        doc.setTextColor(30, 41, 59);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);

        addText('REPORT INFORMATION', margin, y);

        y += 7;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);

        addText(`Report: ${currentReportTitle}`, margin, y);
        y += 6;

        addText(`Hostel: ${hostelName}`, margin, y);
        y += 6;

        addText(`Generated on: ${generatedDate}`, margin, y);
        y += 6;

        const criteriaLines = doc.splitTextToSize(
            `Reporting criteria: ${currentReportCriteria}`,
            pageWidth - margin * 2
        );

        doc.text(criteriaLines, margin, y);
        y += criteriaLines.length * 5 + 8;

        // SUMMARY CARDS

        const gap = 5;
        const cardWidth = (pageWidth - margin * 2 - gap * 3) / 4;
        const cardHeight = 23;

        const summary = [
            ['MATCHING STUDENTS', String(students.length), [234, 242, 249]],
            ['TOTAL FEES', inr(totalFees), [241, 245, 249]],
            ['FEES COLLECTED', inr(collected), [220, 252, 231]],
            ['PENDING FEES', inr(pending), [254, 226, 226]]
        ];

        summary.forEach((item, index) => {
            const x = margin + index * (cardWidth + gap);

            doc.setFillColor(...item[2]);
            doc.roundedRect(x, y, cardWidth, cardHeight, 2, 2, 'F');

            doc.setTextColor(71, 85, 105);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8);

            addText(item[0], x + 4, y + 7);

            doc.setTextColor(15, 23, 42);
            doc.setFontSize(11);

            addText(item[1], x + 4, y + 16);
        });

        y += cardHeight + 12;

        // TABLE TITLE

        doc.setTextColor(30, 41, 59);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);

        addText('STUDENT-WISE DETAILS', margin, y);

        y += 8;

        const columns = [
            { title: 'Student ID', x: 16 },
            { title: 'Student Name', x: 43 },
            { title: 'Room', x: 112 },
            { title: 'Total Fees (INR)', x: 143 },
            { title: 'Paid Fees (INR)', x: 187 },
            { title: 'Pending Fees (INR)', x: 232 }
        ];

        function drawTableHeader() {
            doc.setFillColor(22, 58, 95);
            doc.rect(
                margin,
                y - 5,
                pageWidth - margin * 2,
                10,
                'F'
            );

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8);
            doc.setTextColor(255, 255, 255);

            columns.forEach(column => {
                addText(column.title, column.x, y);
            });

            y += 11;
            doc.setTextColor(30, 41, 59);
            doc.setFont('helvetica', 'normal');
        }

        drawTableHeader();

        if (!students.length) {
            doc.setFontSize(10);
            addText(
                'No student records matched the selected report criteria.',
                margin + 3,
                y + 5
            );
            y += 15;
        }

        students.forEach((student, index) => {
            if (y > pageHeight - 23) {
                doc.addPage();
                y = 18;
                drawTableHeader();
            }

            if (index % 2 === 0) {
                doc.setFillColor(245, 247, 250);
                doc.rect(
                    margin,
                    y - 5,
                    pageWidth - margin * 2,
                    9,
                    'F'
                );
            }

            doc.setFontSize(8);
            doc.setTextColor(30, 41, 59);

            const values = [
                `#${getStudentId(student)}`,
                String(student.studentName || '').substring(0, 30),
                String(student.roomNumber || ''),
                Number(student.totalFees || 0).toFixed(2),
                Number(student.feesPaid || 0).toFixed(2),
                getPendingFees(student).toFixed(2)
            ];

            values.forEach((value, columnIndex) => {
                addText(value, columns[columnIndex].x, y);
            });

            y += 9;
        });

        // FINANCIAL EXPLANATION

        if (y > pageHeight - 43) {
            doc.addPage();
            y = 20;
        }

        y += 5;

        doc.setDrawColor(203, 213, 225);
        doc.line(margin, y, pageWidth - margin, y);

        y += 8;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(30, 41, 59);

        addText('FINANCIAL SUMMARY EXPLANATION', margin, y);

        y += 6;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);

        const explanation =
            'Total Fees represents the sum of total fees recorded for the students listed. ' +
            'Fees Collected represents the sum of their recorded payments. ' +
            'Pending Fees represents the outstanding balance calculated as Total Fees minus Fees Paid. ' +
            'These figures are based on the current student records at the time this report was generated.';

        const explanationLines = doc.splitTextToSize(
            explanation,
            pageWidth - margin * 2
        );

        doc.text(explanationLines, margin, y);

        // FOOTER ON EVERY PAGE

        const pageCount = doc.internal.getNumberOfPages();

        for (let page = 1; page <= pageCount; page++) {
            doc.setPage(page);

            doc.setDrawColor(203, 213, 225);
            doc.line(
                margin,
                pageHeight - 15,
                pageWidth - margin,
                pageHeight - 15
            );

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8);
            doc.setTextColor(100, 116, 139);

            addText(
                'HMS | Confidential Administrative Report',
                margin,
                pageHeight - 9
            );

            addText(
                `Page ${page} of ${pageCount}`,
                pageWidth - margin,
                pageHeight - 9,
                { align: 'right' }
            );
        }

        const filename = currentReportTitle
            .replace(/[^a-z0-9]+/gi, '_')
            .replace(/^_|_$/g, '');

        doc.save(`HMS_${filename}.pdf`);

        showToast('Professional PDF report downloaded successfully.', 'success');

    } catch (error) {
        console.error('PDF export error:', error);

        showToast(
            friendlyError(error, 'Unable to generate the PDF report.'),
            'danger'
        );
    }
}

// =====================================================
// GLOBAL FUNCTIONS
// =====================================================

window.exportReportPDF = exportReportPDF;
window.exportToCSV = exportToCSV;
window.filterTable = filterTable;
window.toggleRow = toggleRow;
window.toggleAll = toggleAll;
window.deleteSelected = deleteSelected;

// =====================================================
// PAGE INITIALIZATION
// =====================================================

document.addEventListener('DOMContentLoaded', () => {
    // Apply the premium theme on every page using app.js.
    applyPremiumTheme();

    document.title = 'Hostel Management System';

    const systemTitle =
        document.getElementById('systemTitle') ||
        document.getElementById('pageTitle');

    if (systemTitle) {
        systemTitle.textContent = 'Hostel Management System';
    }

    const path = window.location.pathname;

    // DASHBOARD
    if (path.includes('index.html') || path.endsWith('/')) {
        if (!initializeHostelPage()) return;
        loadDashboard();
    }

    // OTHER HOSTEL PAGES
    if (
        path.includes('add.html') ||
        path.includes('manage.html') ||
        path.includes('rooms.html') ||
        path.includes('reports.html')
    ) {
        const params = new URLSearchParams(window.location.search);
        const hostelFromUrl = params.get('hostelType');

        if (
            hostelFromUrl === 'BOYS' ||
            hostelFromUrl === 'GIRLS'
        ) {
            setSelectedHostel(hostelFromUrl);
        }

        if (!getSelectedHostel()) {
            window.location.href = '/index.html';
            return;
        }

        updateHostelNavigation();
    }

    if (path.includes('add.html')) {
        initializeStudentForm();
    }

    if (path.includes('manage.html')) {
        loadStudents();
    }

    if (path.includes('reports.html')) {
        loadReportStudents();
    }

    updateClock();
});

setInterval(updateClock, 1000);

function renderRecentAdmissions(students) {

    const container = document.getElementById('activityFeed');

    if (!container) return;

    const recent = [...(students || [])]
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

        <div class="d-flex justify-content-between align-items-center border-bottom py-3">

            <div>

                <strong style="color:#F8FAFC;">
                    ${escapeHTML(student.studentName || '')}
                </strong>

                <div class="small" style="color:#AAB8CA;">
                    Room ${escapeHTML(student.roomNumber || '')}
                </div>

            </div>

            <small style="color:#AAB8CA;">
                ${escapeHTML(student.admissionDate || '')}
            </small>

        </div>

    `).join('');

}

