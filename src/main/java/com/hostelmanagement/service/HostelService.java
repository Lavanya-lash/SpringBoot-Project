
package com.hostelmanagement.service;

import com.hostelmanagement.dto.HostelStudentDTO;
import com.hostelmanagement.dto.RoomOccupancyDTO;

import org.springframework.data.domain.Page;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface HostelService {

    HostelStudentDTO addStudent(HostelStudentDTO dto);

    Page<HostelStudentDTO> getAllStudents(int page, int size);

    HostelStudentDTO getStudentById(Integer id);

    HostelStudentDTO updateStudent(Integer id, HostelStudentDTO dto);

    void deleteStudent(Integer id);

    List<HostelStudentDTO> getPendingFeesStudents(BigDecimal amount);

    List<HostelStudentDTO> getStudentsByRoom(String roomNo);

    List<RoomOccupancyDTO> getRoomOccupancy();

    RoomOccupancyDTO getRoomOccupancy(
            String roomNo, Integer excludeStudentId);

    List<HostelStudentDTO> getStudentsByAdmissionRange(
            LocalDate start, LocalDate end);
}
