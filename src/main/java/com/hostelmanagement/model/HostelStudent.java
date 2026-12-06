
package com.hostelmanagement.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "HostelStudents")
public class HostelStudent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "StudentID")
    private Integer studentId;

    @NotBlank(message = "Student name is required")
    @Column(name = "StudentName", nullable = false, length = 100)
    private String studentName;

    // Nullable temporarily to preserve existing student records
    @Column(name = "HostelType", nullable = true, length = 10)
    private String hostelType;

    @NotBlank(message = "Room number is required")
    @Pattern(
        regexp = "^[A-Z]-[0-9]{3}$",
        message = "Room number must match format A-101"
    )
    @Column(name = "RoomNumber", nullable = false, length = 10)
    private String roomNumber;

    @NotNull(message = "Admission date is required")
    @Column(name = "AdmissionDate", nullable = false)
    private LocalDate admissionDate;

    @NotNull(message = "Fees paid is required")
    @DecimalMin(
        value = "0.0",
        inclusive = true,
        message = "Fees paid cannot be negative"
    )
    @Column(name = "FeesPaid", nullable = false, precision = 10, scale = 2)
    private BigDecimal feesPaid;

    @Column(name = "PendingFees", nullable = false, precision = 10, scale = 2)
    private BigDecimal pendingFees;

    public Integer getStudentId() {
        return studentId;
    }

    public void setStudentId(Integer studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getHostelType() {
        return hostelType;
    }

    public void setHostelType(String hostelType) {
        this.hostelType = hostelType;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public LocalDate getAdmissionDate() {
        return admissionDate;
    }

    public void setAdmissionDate(LocalDate admissionDate) {
        this.admissionDate = admissionDate;
    }

    public BigDecimal getFeesPaid() {
        return feesPaid;
    }

    public void setFeesPaid(BigDecimal feesPaid) {
        this.feesPaid = feesPaid;
    }

    public BigDecimal getPendingFees() {
        return pendingFees;
    }

    public void setPendingFees(BigDecimal pendingFees) {
        this.pendingFees = pendingFees;
    }
}
