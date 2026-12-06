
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

        room.setHostelType(
            room.getHostelType().trim().toUpperCase()
        );

        room.setRoomNumber(
            room.getRoomNumber().trim().toUpperCase()
        );

        if (!room.getHostelType().equals("BOYS")
                && !room.getHostelType().equals("GIRLS")) {
            throw new IllegalArgumentException(
                "Hostel type must be BOYS or GIRLS"
            );
        }

        if (roomRepository.existsByHostelTypeAndRoomNumber(
                room.getHostelType(), room.getRoomNumber())) {
            throw new IllegalArgumentException(
                "This room already exists in the selected hostel"
            );
        }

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
    public HostelRoom updateRoom(Integer roomId, HostelRoom updatedRoom) {

        HostelRoom existingRoom = getRoomById(roomId);

        String newType = updatedRoom.getHostelType()
            .trim().toUpperCase();

        String newNumber = updatedRoom.getRoomNumber()
            .trim().toUpperCase();

        if (!newType.equals("BOYS") && !newType.equals("GIRLS")) {
            throw new IllegalArgumentException("Invalid hostel type");
        }

        boolean duplicate = roomRepository
            .findByHostelTypeAndRoomNumber(newType, newNumber)
            .filter(room -> !room.getRoomId().equals(roomId))
            .isPresent();

        if (duplicate) {
            throw new IllegalArgumentException(
                "This room already exists"
            );
        }

        existingRoom.setHostelType(newType);
        existingRoom.setBlock(updatedRoom.getBlock().trim());
        existingRoom.setFloor(updatedRoom.getFloor());
        existingRoom.setRoomNumber(newNumber);
        existingRoom.setCapacity(updatedRoom.getCapacity());

        return roomRepository.save(existingRoom);
    }

    @Override
    public void deactivateRoom(Integer roomId) {

        HostelRoom room = getRoomById(roomId);

        room.setActive(false);

        roomRepository.save(room);
    }
}
