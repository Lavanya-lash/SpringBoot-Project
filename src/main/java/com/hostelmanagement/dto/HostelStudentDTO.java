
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
    @Pattern(
        regexp = "^[a-zA-Z ]+$",
        message = "Student name must contain only letters and spaces"
    )
    private String studentName;

    @NotBlank(message = "Room number is required")
    @Pattern(
        regexp = "^[A-Z]-[0-9]{3}$",
        message = "Room number must match format A-101"
    )
    private String roomNumber;

    private String hostelType;

    @NotNull(message = "Admission date is required")
    private LocalDate admissionDate;

    @NotNull(message = "Fees paid is required")
    @DecimalMin(
        value = "0.0",
        inclusive = true,
        message = "Fees paid cannot be negative"
    )
    private BigDecimal feesPaid;

    private BigDecimal pendingFees;

    @NotNull(message = "Total fees is required")
    @DecimalMin(
        value = "0.0",
        inclusive = false,
        message = "Total fees must be greater than zero"
    )
    private BigDecimal totalFees;

    // Constructors
    public HostelStudentDTO() {
    }

    public HostelStudentDTO(
        Integer studentId,
        String studentName,
        String roomNumber,
        String hostelType,
        LocalDate admissionDate,
        BigDecimal feesPaid,
        BigDecimal pendingFees,
        BigDecimal totalFees
    ) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.roomNumber = roomNumber;
        this.hostelType = hostelType;
        this.admissionDate = admissionDate;
        this.feesPaid = feesPaid;
        this.pendingFees = pendingFees;
        this.totalFees = totalFees;
    }

    // Getters and Setters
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

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public String getHostelType() {
        return hostelType;
    }

    public void setHostelType(String hostelType) {
        this.hostelType = hostelType;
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
