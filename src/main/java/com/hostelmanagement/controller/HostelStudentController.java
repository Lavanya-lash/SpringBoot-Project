
package com.hostelmanagement.controller;

import com.hostelmanagement.dto.HostelStudentDTO;
import com.hostelmanagement.dto.RoomOccupancyDTO;
import com.hostelmanagement.exception.BusinessException;
import com.hostelmanagement.service.HostelService;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/hostel-students")
@CrossOrigin
public class HostelStudentController {

    private final HostelService service;

    public HostelStudentController(HostelService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<HostelStudentDTO> add(
            @Valid @RequestBody HostelStudentDTO dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.addStudent(dto));
    }

    @GetMapping
    public Page<HostelStudentDTO> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return service.getAllStudents(page, size);
    }

    @GetMapping("/{id}")
    public HostelStudentDTO getById(@PathVariable Integer id) {
        return service.getStudentById(id);
    }

    @PutMapping("/{id}")
    public HostelStudentDTO update(
            @PathVariable Integer id,
            @Valid @RequestBody HostelStudentDTO dto) {

        return service.updateStudent(id, dto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        service.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    // GET ALL ROOM OCCUPANCY
    @GetMapping("/rooms/occupancy")
    public List<RoomOccupancyDTO> roomOccupancy() {
        return service.getRoomOccupancy();
    }

    // GET ONE ROOM OCCUPANCY
    // Example: /rooms/A-101/occupancy?hostelType=BOYS
    @GetMapping("/rooms/{roomNo}/occupancy")
    public RoomOccupancyDTO roomOccupancy(
            @PathVariable String roomNo,
            @RequestParam(required = false) String hostelType,
            @RequestParam(required = false) Integer excludeStudentId) {

        if (hostelType == null || hostelType.isBlank()) {
            return service.getRoomOccupancy(
                    roomNo, excludeStudentId);
        }

        return service.getRoomOccupancy(
                hostelType, roomNo, excludeStudentId);
    }

    // PENDING FEES REPORT
    @GetMapping("/reports/pending-fees")
    public List<HostelStudentDTO> reportPendingFees(
            @RequestParam BigDecimal amount) {
        return service.getPendingFeesStudents(amount);
    }

    // ROOM REPORT
    @GetMapping("/reports/room")
    public List<HostelStudentDTO> reportByRoom(
            @RequestParam String roomNo) {
        return service.getStudentsByRoom(roomNo);
    }

    // ADMISSION REPORT
    @GetMapping("/reports/admissions")
    public List<HostelStudentDTO> reportByAdmissionRange(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate start,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate end) {

        if (start.isAfter(end)) {
            throw new BusinessException(
                    "Start date must be before or equal to End date");
        }

        return service.getStudentsByAdmissionRange(start, end);
    }
}
