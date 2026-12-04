
package com.hostelmanagement.repository;

import com.hostelmanagement.model.HostelStudent;
import com.hostelmanagement.dto.RoomOccupancyDTO;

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

    // Count students in a room
    long countByRoomNumber(String roomNumber);

    // Count students excluding the student being updated
    long countByRoomNumberAndStudentIdNot(
            String roomNumber, Integer studentId);

    // Get occupancy details of all rooms
    @Query("SELECT new com.hostelmanagement.dto.RoomOccupancyDTO("
            + "h.roomNumber, COUNT(h), 3 - COUNT(h), 3, "
            + "CASE WHEN COUNT(h) >= 3 "
            + "THEN 'FULL' ELSE 'AVAILABLE' END) "
            + "FROM HostelStudent h GROUP BY h.roomNumber")
    List<RoomOccupancyDTO> findRoomOccupancy();
}
