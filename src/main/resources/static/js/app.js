
// =====================================================
// REPORTS - PROFESSIONAL REPORT GENERATION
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
        <div class="card border-0 shadow-sm p-4">

            <div class="d-flex justify-content-between align-items-start
                        flex-wrap gap-3 mb-4">

                <div>
                    <div class="text-uppercase small fw-bold text-info mb-2">
                        Hostel Management System
                    </div>

                    <h4 class="fw-bold mb-1">
                        ${escapeHTML(title)}
                    </h4>

                    <p class="text-muted mb-0">
                        ${escapeHTML(hostelName)}
                    </p>
                </div>

                <button class="btn btn-danger"
                        type="button"
                        onclick="exportReportPDF()">
                    <i class="bi bi-file-earmark-pdf me-2"></i>
                    Download PDF
                </button>

            </div>

            <div class="rounded p-3 mb-4"
                 style="background:#1E293B;border:1px solid #334155;">

                <h6 class="fw-bold mb-2">
                    <i class="bi bi-funnel me-2"></i>
                    Report Criteria
                </h6>

                <p class="mb-2">
                    ${escapeHTML(criteria)}
                </p>

                <small class="text-muted">
                    Data source: Current student records for
                    ${escapeHTML(hostelName)}.
                </small>

            </div>

            <div class="row g-3 mb-4">

                <div class="col-md-3 col-6">
                    <div class="p-3 rounded bg-light">
                        <small>Matching Students</small>
                        <h4>${students.length}</h4>
                    </div>
                </div>

                <div class="col-md-3 col-6">
                    <div class="p-3 rounded bg-light">
                        <small>Total Fees</small>
                        <h5>${formatCurrency(totalFees)}</h5>
                    </div>
                </div>

                <div class="col-md-3 col-6">
                    <div class="p-3 rounded"
                         style="background:#E0F2F1">
                        <small>Fees Collected</small>
                        <h5>${formatCurrency(collected)}</h5>
                    </div>
                </div>

                <div class="col-md-3 col-6">
                    <div class="p-3 rounded"
                         style="background:#FFF7ED">
                        <small>Pending Fees</small>
                        <h5>${formatCurrency(pending)}</h5>
                    </div>
                </div>

            </div>

            <h6 class="fw-bold mb-3">Student-wise Details</h6>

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
                                <td class="text-success">
                                    ${formatCurrency(student.feesPaid)}
                                </td>
                                <td class="text-danger fw-bold">
                                    ${formatCurrency(getPendingFees(student))}
                                </td>
                            </tr>
                        `).join('') || `
                            <tr>
                                <td colspan="6" class="text-center py-4">
                                    No matching student records found.
                                </td>
                            </tr>
                        `}
                    </tbody>

                </table>
            </div>

            <div class="border-top pt-3 mt-3">
                <small class="text-muted">
                    Financial totals above represent the students
                    included in this report. Pending fees are calculated
                    as total fees minus fees paid, using current records.
                </small>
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

        doc.setFillColor(20, 43, 74);
        doc.rect(0, 0, pageWidth, 39, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(21);

        addText('HMS', margin, 16);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);

        addText(
            'HOSTEL MANAGEMENT SYSTEM',
            margin,
            23
        );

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

        addText(
            `Reporting criteria: ${currentReportCriteria}`,
            margin,
            y,
            { maxWidth: pageWidth - margin * 2 }
        );

        y += 13;

        // SUMMARY CARDS

        const gap = 5;
        const cardWidth = (pageWidth - margin * 2 - gap * 3) / 4;
        const cardHeight = 23;

        const summary = [
            ['MATCHING STUDENTS', String(students.length), [239, 246, 255]],
            ['TOTAL FEES', inr(totalFees), [241, 245, 249]],
            ['FEES COLLECTED', inr(collected), [220, 252, 231]],
            ['PENDING FEES', inr(pending), [255, 237, 213]]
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

            addText(
                item[1],
                x + 4,
                y + 16
            );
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
            doc.setFillColor(20, 43, 74);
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
