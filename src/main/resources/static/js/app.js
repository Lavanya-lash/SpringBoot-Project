// ================= 4. REPORTS =================

if (path.includes('reports.html')) {

    let reportStudents = [];

    async function loadReportStudents() {
        try {
            reportStudents = await getStudents();
            return true;
        } catch (error) {
            console.error(error);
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
            (sum, s) => sum + Number(s.pendingFees || 0), 0
        );

        reportBox.innerHTML = `
            <div class="card border-0 shadow-sm p-3">

                <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">

                    <h5 class="fw-bold mb-0" style="color:#142B4A;">
                        <i class="bi bi-file-earmark-bar-graph me-2"></i>
                        ${escapeHTML(title)}
                    </h5>

                    <button class="btn btn-success btn-sm"
                            onclick="exportReportCSV()">
                        <i class="bi bi-download me-1"></i>
                        Export CSV
                    </button>

                </div>

                ${enteredAmount !== null ? `
                    <div class="alert alert-info">
                        Minimum Pending Amount:
                        <strong>${formatCurrency(enteredAmount)}</strong>

                        <br>

                        Matching Condition:
                        <strong>Pending Fees >= Entered Amount</strong>
                    </div>
                ` : ''}

                <div class="row g-3 mb-4">

                    <div class="col-md-3">
                        <div class="p-3 rounded" style="background:#F1F5F9;">
                            <small class="text-muted">Matching Students</small>
                            <h4 class="fw-bold" style="color:#142B4A;">
                                ${students.length}
                            </h4>
                        </div>
                    </div>

                    <div class="col-md-3">
                        <div class="p-3 rounded" style="background:#F1F5F9;">
                            <small class="text-muted">Total Fees</small>
                            <h5 style="color:#142B4A;">
                                ${formatCurrency(totalFees)}
                            </h5>
                        </div>
                    </div>

                    <div class="col-md-3">
                        <div class="p-3 rounded" style="background:#E0F2F1;">
                            <small class="text-muted">Fees Collected</small>
                            <h5 style="color:#0D9488;">
                                ${formatCurrency(collected)}
                            </h5>
                        </div>
                    </div>

                    <div class="col-md-3">
                        <div class="p-3 rounded" style="background:#FFF7ED;">
                            <small class="text-muted">Total Pending</small>
                            <h5 style="color:#D97706;">
                                ${formatCurrency(pending)}
                            </h5>
                        </div>
                    </div>

                </div>

                <div class="table-responsive">

                    <table class="table table-hover align-middle">

                        <thead>
                            <tr style="color:#142B4A;">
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
                                    <td>#${escapeHTML(s.studentId)}</td>

                                    <td class="fw-bold">
                                        ${escapeHTML(s.studentName)}
                                    </td>

                                    <td>${escapeHTML(s.roomNumber)}</td>

                                    <td>${formatCurrency(s.totalFees)}</td>

                                    <td class="text-success">
                                        ${formatCurrency(s.feesPaid)}
                                    </td>

                                    <td class="text-danger fw-bold">
                                        ${formatCurrency(s.pendingFees)}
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
                    Report generated successfully.
                    Total matching records: ${students.length}
                </p>

            </div>
        `;
    }

    // PENDING FEES REPORT
    window.reportPending = async function() {

        const amountInput = document.getElementById('pendingAmount');

        const amount = Number(amountInput?.value);

        if (!amountInput || amountInput.value.trim() === '' ||
            !Number.isFinite(amount) || amount < 0) {

            showToast('Please enter a valid amount.', 'danger');
            return;
        }

        const loaded = await loadReportStudents();

        if (!loaded) return;

        // Compare entered amount with every student's pending fees
        const matchingStudents = reportStudents.filter(s => {

            const pending = Number(s.pendingFees || 0);

            return pending >= amount;

        });

        // Display matching report
        displayReport(
            'Pending Fees Report',
            matchingStudents,
            amount
        );

        // Store matching students for CSV export
        window.currentReportData = matchingStudents;

        showToast(
            `${matchingStudents.length} matching student(s) found.`
        );
    };

    // ROOM REPORT
    window.reportRoom = async function() {

        const room = document.getElementById('roomFilter')?.value
            .trim().toLowerCase();

        if (!room) {
            return showToast('Please enter a room number.', 'danger');
        }

        const loaded = await loadReportStudents();
        if (!loaded) return;

        const students = reportStudents.filter(s =>
            String(s.roomNumber || '').toLowerCase() === room
        );

        window.currentReportData = students;

        displayReport(`Room ${room.toUpperCase()} Report`, students);
    };

    // DATE RANGE REPORT
    window.reportRange = async function() {

        const from = document.getElementById('dateFrom')?.value;
        const to = document.getElementById('dateTo')?.value;

        if (!from || !to) {
            return showToast('Please select both dates.', 'danger');
        }

        if (from > to) {
            return showToast('Start date cannot be after end date.', 'danger');
        }

        const loaded = await loadReportStudents();
        if (!loaded) return;

        const students = reportStudents.filter(s => {

            const date = String(s.admissionDate || '');

            return date >= from && date <= to;

        });

        window.currentReportData = students;

        displayReport(
            `Admissions Report: ${from} to ${to}`,
            students
        );
    };

    // EXPORT CURRENT REPORT
    window.exportReportCSV = function() {

        const students = window.currentReportData || [];

        if (!students.length) {
            return showToast('No report data to export.', 'danger');
        }

        const headers = [
            'Student ID',
            'Student Name',
            'Room Number',
            'Total Fees',
            'Fees Paid',
            'Pending Fees'
        ];

        const rows = students.map(s => [
            s.studentId,
            s.studentName,
            s.roomNumber,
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

        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');

        link.href = url;
        link.download = 'HostelPro_Pending_Fees_Report.csv';

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        showToast('Report exported successfully.');
    };

    loadReportStudents();
}