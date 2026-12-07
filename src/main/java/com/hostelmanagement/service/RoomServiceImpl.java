
package com.hostelmanagement.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.hostelmanagement.model.HostelRoom;
import com.hostelmanagement.repository.HostelRoomRepository;

@Service
@Transactional
public class RoomServiceImpl implements RoomService {

    private final HostelRoomRepository roomRepository;

    public RoomServiceImpl(HostelRoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    @Override
    public HostelRoom addRoom(HostelRoom room) {

        String hostelType = room.getHostelType().trim().toUpperCase();
        String block = room.getBlock().trim().toUpperCase();
        Integer floor = room.getFloor();

        if (!hostelType.equals("BOYS") && !hostelType.equals("GIRLS")) {
            throw new IllegalArgumentException(
                "Hostel type must be BOYS or GIRLS"
            );
        }

        if (!block.matches("[A-C]")) {
            throw new IllegalArgumentException(
                "Block must be A, B or C"
            );
        }

        if (floor == null || floor < 0 || floor > 5) {
            throw new IllegalArgumentException(
                "Select a valid floor"
            );
        }

        room.setHostelType(hostelType);
        room.setBlock(block);
        room.setCapacity(3);

        // Find existing rooms in this hostel, block and floor
        List<HostelRoom> existingRooms =
            roomRepository.findByHostelTypeAndBlockAndFloor(
                hostelType, block, floor
            );

        int highestSequence = 0;

        for (HostelRoom existingRoom : existingRooms) {

            String existingNumber = existingRoom.getRoomNumber();

            if (existingNumber == null ||
                    !existingNumber.startsWith(block + "-")) {
                continue;
            }

            String numberPart =
                existingNumber.substring(block.length() + 1);

            // Only consider numbers generated for this floor
            if (numberPart.length() < 2 ||
                    numberPart.charAt(0) != Character.forDigit(floor, 10)) {
                continue;
            }

            try {
                int sequence = Integer.parseInt(
                    numberPart.substring(1)
                );

                // Ignore old room numbers such as A-101
                if (sequence >= 1 &&
                        (sequence <= 9 || numberPart.length() > 2)) {
                    highestSequence = Math.max(
                        highestSequence, sequence
                    );
                }
            } catch (NumberFormatException ignored) {
                // Ignore room numbers that do not follow the new format
            }
        }

        int nextSequence = highestSequence + 1;
        String roomNumber;

        do {
            String sequenceText = nextSequence < 10
                ? String.valueOf(nextSequence)
                : String.format("%02d", nextSequence);

            roomNumber = block + "-" + floor + sequenceText;
            nextSequence++;

        } while (roomRepository.existsByHostelTypeAndRoomNumber(
            hostelType, roomNumber
        ));

        room.setRoomNumber(roomNumber);
        room.setActive(true);

        return roomRepository.save(room);
    }

    @Override
    public List<HostelRoom> getAllRooms(String hostelType) {

        if (hostelType == null || hostelType.isBlank()) {
            return roomRepository.findByActiveTrue();
        }

        String type = hostelType.trim().toUpperCase();

        if (!type.equals("BOYS") && !type.equals("GIRLS")) {
            throw new IllegalArgumentException(
                "Invalid hostel type"
            );
        }

        return roomRepository.findByHostelTypeAndActiveTrue(type);
    }

    @Override
    public HostelRoom getRoomById(Integer roomId) {

        return roomRepository.findById(roomId)
            .orElseThrow(() -> new IllegalArgumentException(
                "Room not found"
            ));
    }

    @Override
    public HostelRoom updateRoom(
            Integer roomId, HostelRoom updatedRoom) {

        HostelRoom existingRoom = getRoomById(roomId);

        String newType = updatedRoom.getHostelType()
            .trim().toUpperCase();

        if (!newType.equals("BOYS") && !newType.equals("GIRLS")) {
            throw new IllegalArgumentException("Invalid hostel type");
        }

        String newNumber = updatedRoom.getRoomNumber();

        if (newNumber != null && !newNumber.isBlank()) {
            newNumber = newNumber.trim().toUpperCase();

            boolean duplicate = roomRepository
                .findByHostelTypeAndRoomNumber(newType, newNumber)
                .filter(room -> !room.getRoomId().equals(roomId))
                .isPresent();

            if (duplicate) {
                throw new IllegalArgumentException(
                    "This room already exists"
                );
            }

            existingRoom.setRoomNumber(newNumber);
        }

        existingRoom.setHostelType(newType);
        existingRoom.setBlock(updatedRoom.getBlock().trim().toUpperCase());
        existingRoom.setFloor(updatedRoom.getFloor());
        existingRoom.setCapacity(3);

        return roomRepository.save(existingRoom);
    }

    @Override
    public void deactivateRoom(Integer roomId) {

        HostelRoom room = getRoomById(roomId);
        room.setActive(false);

        roomRepository.save(room);
    }
}
