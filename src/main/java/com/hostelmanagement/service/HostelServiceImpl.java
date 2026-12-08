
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
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class HostelServiceImpl implements HostelService {

    private static final int ROOM_CAPACITY = 3;

    private static final List<String> BLOCKS =
            List.of("A", "B", "C", "D");

    private static final List<String> HOSTEL_TYPES =
            List.of("BOYS", "GIRLS");

    private final HostelRepository repo;

    public HostelServiceImpl(HostelRepository repo) {
        this.repo = repo;
    }

    // ADD STUDENT
    @Override
    @Transactional
    public HostelStudentDTO addStudent(HostelStudentDTO dto) {

        validate(dto);

        String hostelType = normalizeHostelType(dto.getHostelType());
        String roomNo = normalizeRoomNumber(dto.getRoomNumber());

        validateRoomCapacity(hostelType, roomNo, null);

        HostelStudent entity = toEntity(dto);

        entity.setHostelType(hostelType);
        entity.setRoomNumber(roomNo);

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

        String hostelType = normalizeHostelType(dto.getHostelType());
        String roomNo = normalizeRoomNumber(dto.getRoomNumber());

        validateRoomCapacity(hostelType, roomNo, id);

        existing.setStudentName(dto.getStudentName());
        existing.setHostelType(hostelType);
        existing.setRoomNumber(roomNo);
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

        String number = normalizeRoomNumber(roomNo);

        return repo.findByRoomNumber(number)
                .stream()
                .map(e -> toDTO(
                        e,
                        e.getPendingFees().add(e.getFeesPaid())
                ))
                .collect(Collectors.toList());
    }

    // GET OCCUPANCY OF ALL 100 ROOMS IN BOTH HOSTELS
    @Override
    public List<RoomOccupancyDTO> getRoomOccupancy() {

        List<RoomOccupancyDTO> occupancyList = new ArrayList<>();

        for (String hostelType : HOSTEL_TYPES) {

            for (String block : BLOCKS) {

                for (int room = 101; room <= 125; room++) {

                    String roomNo = block + "-" + room;

                    long occupied =
                            repo.countByHostelTypeAndRoomNumber(
                                    hostelType, roomNo
                            );

                    occupancyList.add(
                            new RoomOccupancyDTO(
                                    hostelType,
                                    roomNo,
                                    occupied,
                                    ROOM_CAPACITY
                            )
                    );
                }
            }
        }

        return occupancyList;
    }

    // GET OCCUPANCY OF ONE ROOM
    @Override
    public RoomOccupancyDTO getRoomOccupancy(
            String hostelType,
            String roomNo,
            Integer excludeStudentId) {

        String type = normalizeHostelType(hostelType);
        String number = normalizeRoomNumber(roomNo);

        long occupied;

        if (excludeStudentId == null) {

            occupied = repo.countByHostelTypeAndRoomNumber(
                    type, number
            );

        } else {

            occupied =
                    repo.countByHostelTypeAndRoomNumberAndStudentIdNot(
                            type, number, excludeStudentId
                    );
        }

        return new RoomOccupancyDTO(
                type,
                number,
                occupied,
                ROOM_CAPACITY
        );
    }

    // OLD OCCUPANCY METHOD FOR COMPATIBILITY
    @Override
    public RoomOccupancyDTO getRoomOccupancy(
            String roomNo,
            Integer excludeStudentId) {

        String number = normalizeRoomNumber(roomNo);

        List<HostelStudent> matchingStudents =
                repo.findByRoomNumber(number);

        List<String> matchingHostels =
                matchingStudents.stream()
                        .map(HostelStudent::getHostelType)
                        .filter(type -> type != null)
                        .map(String::toUpperCase)
                        .distinct()
                        .collect(Collectors.toList());

        if (matchingHostels.size() != 1) {
            throw new BusinessException(
                    "Please provide hostel type (BOYS or GIRLS) "
                    + "to check room occupancy."
            );
        }

        return getRoomOccupancy(
                matchingHostels.get(0),
                number,
                excludeStudentId
        );
    }

    // VALIDATE ROOM CAPACITY
    private void validateRoomCapacity(
            String hostelType,
            String roomNo,
            Integer excludeStudentId) {

        long occupied;

        if (excludeStudentId == null) {

            occupied = repo.countByHostelTypeAndRoomNumber(
                    hostelType, roomNo
            );

        } else {

            occupied =
                    repo.countByHostelTypeAndRoomNumberAndStudentIdNot(
                            hostelType, roomNo, excludeStudentId
                    );
        }

        if (occupied >= ROOM_CAPACITY) {

            throw new BusinessException(
                    "Room " + roomNo + " is full. "
                    + "Maximum capacity is 3 students. "
                    + "Please select another room."
            );
        }
    }

    // NORMALIZE HOSTEL TYPE
    private String normalizeHostelType(String hostelType) {

        if (hostelType == null || hostelType.isBlank()) {
            throw new BusinessException(
                    "Hostel type is required"
            );
        }

        String type = hostelType.trim().toUpperCase();

        if (!HOSTEL_TYPES.contains(type)) {
            throw new BusinessException(
                    "Hostel type must be BOYS or GIRLS"
            );
        }

        return type;
    }

    // VALIDATE AND NORMALIZE ROOM NUMBER
    private String normalizeRoomNumber(String roomNo) {

        if (roomNo == null || roomNo.isBlank()) {
            throw new BusinessException(
                    "Room number is required"
            );
        }

        String number = roomNo.trim().toUpperCase();

        if (!number.matches("^[A-D]-[0-9]{3}$")) {
            throw new BusinessException(
                    "Invalid room number. Use A-101 to D-125."
            );
        }

        String block = number.substring(0, 1);

        int room = Integer.parseInt(number.substring(2));

        if (!BLOCKS.contains(block) || room < 101 || room > 125) {
            throw new BusinessException(
                    "Room number must be between A-101 and D-125."
            );
        }

        return number;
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

        // Total fees must be greater than zero
        if (dto.getTotalFees().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException(
                    "Total fees must be greater than zero"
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
        e.setHostelType(normalizeHostelType(dto.getHostelType()));
        e.setRoomNumber(normalizeRoomNumber(dto.getRoomNumber()));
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
                e.getRoomNumber(),       // Correct: room number
                e.getHostelType(),       // Correct: hostel type
                e.getAdmissionDate(),
                e.getFeesPaid(),
                e.getPendingFees(),
                totalFees
        );
    }
}
