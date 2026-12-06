
package com.hostelmanagement.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;
import java.time.LocalDate;

public class HostelStudentDTO {

    private Integer studentId;

    @NotBlank(message = "Student name is required")
    private String studentName;

    @NotBlank(message = "Hostel type is required")
    @Pattern(
        regexp = "BOYS|GIRLS",
        message = "Hostel type must be BOYS or GIRLS"
    )
    private String hostelType;

    @NotBlank(message = "Room number is required")
    @Pattern(
        regexp = "^[A-Z]-[0-9]{3}$",
        message = "Room number must match format A-101"
    )
    private String roomNumber;

    @NotNull(message = "Admission date is required")
    private LocalDate admissionDate;

    @NotNull(message = "Fees paid is required")
    @DecimalMin(value = "0.0", inclusive = true)
    private BigDecimal feesPaid;

    private BigDecimal pendingFees;

    @NotNull(message = "Total fees is required")
    @DecimalMin(value = "0.0", inclusive = true)
    private BigDecimal totalFees;

    public HostelStudentDTO() {
    }

    // Constructor with hostel type
    public HostelStudentDTO(
            Integer studentId,
            String studentName,
            String hostelType,
            String roomNumber,
            LocalDate admissionDate,
            BigDecimal feesPaid,
            BigDecimal pendingFees,
            BigDecimal totalFees) {

        this.studentId = studentId;
        this.studentName = studentName;
        this.hostelType = hostelType;
        this.roomNumber = roomNumber;
        this.admissionDate = admissionDate;
        this.feesPaid = feesPaid;
        this.pendingFees = pendingFees;
        this.totalFees = totalFees;
    }

    // Retain old constructor for compatibility
    public HostelStudentDTO(
            Integer studentId,
            String studentName,
            String roomNumber,
            LocalDate admissionDate,
            BigDecimal feesPaid,
            BigDecimal pendingFees,
            BigDecimal totalFees) {

        this(studentId, studentName, null, roomNumber,
                admissionDate, feesPaid, pendingFees, totalFees);
    }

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

    public BigDecimal getTotalFees() {
        return totalFees;
    }

    public void setTotalFees(BigDecimal totalFees) {
        this.totalFees = totalFees;
    }
}
