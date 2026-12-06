
package com.hostelmanagement.service;

import com.hostelmanagement.dto.HostelStudentDTO;
import com.hostelmanagement.dto.RoomOccupancyDTO;
import com.hostelmanagement.exception.BusinessException;
import com.hostelmanagement.exception.NotFoundException;
import com.hostelmanagement.model.HostelRoom;
import com.hostelmanagement.model.HostelStudent;
import com.hostelmanagement.repository.HostelRepository;
import com.hostelmanagement.repository.HostelRoomRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class HostelServiceImpl implements HostelService {

    private final HostelRepository repo;
    private final HostelRoomRepository roomRepository;

    public HostelServiceImpl(
            HostelRepository repo,
            HostelRoomRepository roomRepository) {

        this.repo = repo;
        this.roomRepository = roomRepository;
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

        // Get every active room from the room database.
        // This includes rooms with zero students.
        List<HostelRoom> rooms = roomRepository.findByActiveTrue();

        return rooms.stream()
                .map(room -> {

                    long occupied =
                            repo.countByHostelTypeAndRoomNumber(
                                    room.getHostelType(),
                                    room.getRoomNumber()
                            );

                    return new RoomOccupancyDTO(
                            room.getHostelType(),
                            room.getRoomNumber(),
                            occupied,
                            room.getCapacity()
                    );
                })
                .collect(Collectors.toList());
    }

    // GET OCCUPANCY OF ONE ROOM WITH HOSTEL TYPE
    @Override
    public RoomOccupancyDTO getRoomOccupancy(
            String hostelType,
            String roomNo,
            Integer excludeStudentId) {

        if (roomNo == null || roomNo.isBlank()) {
            throw new BusinessException("Room number is required");
        }

        String type = normalizeHostelType(hostelType);
        String number = normalizeRoomNumber(roomNo);

        HostelRoom room = roomRepository
                .findByHostelTypeAndRoomNumber(type, number)
                .orElseThrow(() -> new BusinessException(
                        "Room " + number + " does not exist in "
                                + type + " hostel"
                ));

        if (!room.isActive()) {
            throw new BusinessException(
                    "This room is inactive"
            );
        }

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
                room.getCapacity()
        );
    }

    // OLD OCCUPANCY METHOD FOR COMPATIBILITY
    @Override
    public RoomOccupancyDTO getRoomOccupancy(
            String roomNo,
            Integer excludeStudentId) {

        if (roomNo == null || roomNo.isBlank()) {
            throw new BusinessException("Room number is required");
        }

        List<HostelRoom> matchingRooms =
                roomRepository.findByActiveTrue()
                        .stream()
                        .filter(room -> room.getRoomNumber()
                                .equalsIgnoreCase(roomNo.trim()))
                        .collect(Collectors.toList());

        if (matchingRooms.isEmpty()) {
            throw new BusinessException(
                    "Room not found: " + roomNo
            );
        }

        if (matchingRooms.size() > 1) {
            throw new BusinessException(
                    "Hostel type is required because this room number "
                            + "exists in multiple hostels"
            );
        }

        HostelRoom room = matchingRooms.get(0);

        return getRoomOccupancy(
                room.getHostelType(),
                room.getRoomNumber(),
                excludeStudentId
        );
    }

    // VALIDATE ROOM CAPACITY
    private void validateRoomCapacity(
            String hostelType,
            String roomNo,
            Integer excludeStudentId) {

        HostelRoom room = roomRepository
                .findByHostelTypeAndRoomNumber(hostelType, roomNo)
                .orElseThrow(() -> new BusinessException(
                        "Room " + roomNo + " does not exist in "
                                + hostelType + " hostel. "
                                + "Please add the room first."
                ));

        if (!room.isActive()) {
            throw new BusinessException(
                    "Cannot assign a student to an inactive room"
            );
        }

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

        if (occupied >= room.getCapacity()) {
            throw new BusinessException(
                    "Room " + roomNo + " is full. Capacity: "
                            + room.getCapacity()
                            + ". Please select another room."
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

        if (!type.equals("BOYS") && !type.equals("GIRLS")) {
            throw new BusinessException(
                    "Hostel type must be BOYS or GIRLS"
            );
        }

        return type;
    }

    // NORMALIZE ROOM NUMBER
    private String normalizeRoomNumber(String roomNo) {

        if (roomNo == null || roomNo.isBlank()) {
            throw new BusinessException(
                    "Room number is required"
            );
        }

        return roomNo.trim().toUpperCase();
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
                e.getHostelType(),
                e.getRoomNumber(),
                e.getAdmissionDate(),
                e.getFeesPaid(),
                e.getPendingFees(),
                totalFees
        );
    }
}
