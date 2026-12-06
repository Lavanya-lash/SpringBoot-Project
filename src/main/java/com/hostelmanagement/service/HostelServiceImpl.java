
package com.hostelmanagement.service;

import com.hostelmanagement.dto.HostelStudentDTO;
import com.hostelmanagement.dto.RoomOccupancyDTO;
import com.hostelmanagement.exception.BusinessException;
import com.hostelmanagement.exception.NotFoundException;
import com.hostelmanagement.model.HostelStudent;
import com.hostelmanagement.repository.HostelRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class HostelServiceImpl implements HostelService {

    private static final int ROOM_CAPACITY = 3;

    private final HostelRepository repo;

    public HostelServiceImpl(HostelRepository repo) {
        this.repo = repo;
    }

    // ADD STUDENT
    @Override
    @Transactional
    public HostelStudentDTO addStudent(HostelStudentDTO dto) {

        validate(dto);
        validateRoomCapacity(dto.getRoomNumber(), null);

        HostelStudent entity = toEntity(dto);

        entity.setPendingFees(
                dto.getTotalFees().subtract(dto.getFeesPaid())
        );

        return toDTO(repo.save(entity), dto.getTotalFees());
    }

    // GET ALL STUDENTS WITH PAGINATION
    @Override
    public Page<HostelStudentDTO> getAllStudents(int page, int size) {

        Sort.TypedSort<HostelStudent> studentSort =
                Sort.sort(HostelStudent.class);

        Sort sort = studentSort.by(HostelStudent::getStudentId)
                .descending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return repo.findAll(pageable)
                .map(e -> toDTO(
                        e,
                        e.getPendingFees().add(e.getFeesPaid())
                ));
    }

    // GET STUDENT BY ID
    @Override
    public HostelStudentDTO getStudentById(Integer id) {

        HostelStudent e = findOrThrow(id);

        return toDTO(
                e,
                e.getPendingFees().add(e.getFeesPaid())
        );
    }

    // UPDATE STUDENT
    @Override
    @Transactional
    public HostelStudentDTO updateStudent(
            Integer id, HostelStudentDTO dto) {

        HostelStudent existing = findOrThrow(id);

        validate(dto);

        // Exclude current student while checking room capacity
        validateRoomCapacity(dto.getRoomNumber(), id);

        existing.setStudentName(dto.getStudentName());
        existing.setRoomNumber(dto.getRoomNumber());
        existing.setAdmissionDate(dto.getAdmissionDate());
        existing.setFeesPaid(dto.getFeesPaid());

        existing.setPendingFees(
                dto.getTotalFees().subtract(dto.getFeesPaid())
        );

        HostelStudent saved = repo.save(existing);

        return toDTO(saved, dto.getTotalFees());
    }

    // DELETE STUDENT
    @Override
    @Transactional
    public void deleteStudent(Integer id) {

        if (!repo.existsById(id)) {
            throw new NotFoundException(
                    "Student not found with ID " + id
            );
        }

        repo.deleteById(id);
    }

    // GET STUDENTS WITH PENDING FEES
    @Override
    public List<HostelStudentDTO> getPendingFeesStudents(
            BigDecimal amount) {

        return repo.findByPendingFeesGreaterThan(amount)
                .stream()
                .map(e -> toDTO(
                        e,
                        e.getPendingFees().add(e.getFeesPaid())
                ))
                .collect(Collectors.toList());
    }

    // GET STUDENTS BY ROOM
    @Override
    public List<HostelStudentDTO> getStudentsByRoom(String roomNo) {

        if (roomNo == null || roomNo.isBlank()) {
            throw new BusinessException("Room number is required");
        }

        return repo.findByRoomNumber(roomNo.trim())
                .stream()
                .map(e -> toDTO(
                        e,
                        e.getPendingFees().add(e.getFeesPaid())
                ))
                .collect(Collectors.toList());
    }

    // GET ALL ROOM OCCUPANCY DETAILS
    @Override
    public List<RoomOccupancyDTO> getRoomOccupancy() {

        // Get actual student records from database
        List<HostelStudent> students = repo.findAll();

        // Count students in each room
        // TreeMap keeps room numbers sorted
        Map<String, Long> roomCounts = new TreeMap<>();

        for (HostelStudent student : students) {

            String roomNo = student.getRoomNumber();

            if (roomNo == null || roomNo.isBlank()) {
                continue;
            }

            String normalizedRoom = roomNo.trim().toUpperCase();

            roomCounts.merge(normalizedRoom, 1L, Long::sum);
        }

        // Calculate occupancy for every room
        return roomCounts.entrySet()
                .stream()
                .map(entry -> {

                    String roomNo = entry.getKey();

                    long occupied = entry.getValue();

                    long available = Math.max(
                            0,
                            ROOM_CAPACITY - occupied
                    );

                    String status = occupied >= ROOM_CAPACITY
                            ? "FULL"
                            : "AVAILABLE";

                    return new RoomOccupancyDTO(
                            roomNo,
                            occupied,
                            available,
                            ROOM_CAPACITY,
                            status
                    );
                })
                .collect(Collectors.toList());
    }

    // GET OCCUPANCY OF ONE ROOM
    @Override
    public RoomOccupancyDTO getRoomOccupancy(
            String roomNo, Integer excludeStudentId) {

        if (roomNo == null || roomNo.isBlank()) {
            throw new BusinessException("Room number is required");
        }

        long occupied;

        if (excludeStudentId == null) {

            occupied = repo.countByRoomNumber(roomNo.trim());

        } else {

            occupied = repo.countByRoomNumberAndStudentIdNot(
                    roomNo.trim(), excludeStudentId
            );
        }

        long available = Math.max(
                0,
                ROOM_CAPACITY - occupied
        );

        String status = occupied >= ROOM_CAPACITY
                ? "FULL"
                : "AVAILABLE";

        return new RoomOccupancyDTO(
                roomNo.trim(),
                occupied,
                available,
                ROOM_CAPACITY,
                status
        );
    }

    // VALIDATE ROOM CAPACITY
    private void validateRoomCapacity(
            String roomNo, Integer excludeStudentId) {

        if (roomNo == null || roomNo.isBlank()) {
            throw new BusinessException("Room number is required");
        }

        long occupied;

        if (excludeStudentId == null) {

            occupied = repo.countByRoomNumber(roomNo.trim());

        } else {

            occupied = repo.countByRoomNumberAndStudentIdNot(
                    roomNo.trim(), excludeStudentId
            );
        }

        if (occupied >= ROOM_CAPACITY) {

            throw new BusinessException(
                    "Room " + roomNo
                    + " is full. Maximum capacity is 3 students. "
                    + "Please select another room."
            );
        }
    }

    // GET STUDENTS BETWEEN ADMISSION DATES
    @Override
    public List<HostelStudentDTO> getStudentsByAdmissionRange(
            LocalDate start, LocalDate end) {

        if (start == null || end == null) {
            throw new BusinessException(
                    "Both start and end dates are required"
            );
        }

        if (start.isAfter(end)) {
            throw new BusinessException(
                    "Start date must be before end date"
            );
        }

        return repo.findByAdmissionDateBetween(start, end)
                .stream()
                .map(e -> toDTO(
                        e,
                        e.getPendingFees().add(e.getFeesPaid())
                ))
                .collect(Collectors.toList());
    }

    // FIND STUDENT OR THROW ERROR
    private HostelStudent findOrThrow(Integer id) {

        return repo.findById(id)
                .orElseThrow(() ->
                        new NotFoundException(
                                "Student not found with ID " + id
                        )
                );
    }

    // VALIDATE STUDENT FEES
    private void validate(HostelStudentDTO dto) {

        if (dto.getFeesPaid() == null ||
                dto.getTotalFees() == null) {

            throw new BusinessException(
                    "Fees fields are required"
            );
        }

        if (dto.getFeesPaid().compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessException(
                    "Fees paid cannot be negative"
            );
        }

        if (dto.getTotalFees().compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessException(
                    "Total fees cannot be negative"
            );
        }

        if (dto.getFeesPaid().compareTo(dto.getTotalFees()) > 0) {
            throw new BusinessException(
                    "Fees paid cannot exceed total fees"
            );
        }
    }

    // CONVERT DTO TO ENTITY
    private HostelStudent toEntity(HostelStudentDTO dto) {

        HostelStudent e = new HostelStudent();

        e.setStudentName(dto.getStudentName());
        e.setRoomNumber(dto.getRoomNumber());
        e.setAdmissionDate(dto.getAdmissionDate());
        e.setFeesPaid(dto.getFeesPaid());

        e.setPendingFees(
                dto.getTotalFees().subtract(dto.getFeesPaid())
        );

        return e;
    }

    // CONVERT ENTITY TO DTO
    private HostelStudentDTO toDTO(
            HostelStudent e, BigDecimal totalFees) {

        return new HostelStudentDTO(
                e.getStudentId(),
                e.getStudentName(),
                e.getRoomNumber(),
                e.getAdmissionDate(),
                e.getFeesPaid(),
                e.getPendingFees(),
                totalFees
        );
    }
}
