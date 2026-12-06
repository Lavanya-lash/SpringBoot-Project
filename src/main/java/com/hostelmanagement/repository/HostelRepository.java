
package com.hostelmanagement.repository;

import com.hostelmanagement.model.HostelStudent;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface HostelRepository
        extends JpaRepository<HostelStudent, Integer> {

    @Query("SELECT h FROM HostelStudent h WHERE h.pendingFees > :amount")
    List<HostelStudent> findByPendingFeesGreaterThan(
            @Param("amount") BigDecimal amount);

    List<HostelStudent> findByRoomNumber(String roomNumber);

    List<HostelStudent> findByAdmissionDateBetween(
            LocalDate start, LocalDate end);

    // Count students in a particular hostel room
    long countByHostelTypeAndRoomNumber(
            String hostelType, String roomNumber);

    // Exclude the current student while updating
    long countByHostelTypeAndRoomNumberAndStudentIdNot(
            String hostelType,
            String roomNumber,
            Integer studentId);

    // Get students belonging to one hostel room
    List<HostelStudent> findByHostelTypeAndRoomNumber(
            String hostelType, String roomNumber);
}
