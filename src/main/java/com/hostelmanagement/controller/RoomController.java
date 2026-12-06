
package com.hostelmanagement.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.hostelmanagement.model.HostelRoom;
import com.hostelmanagement.service.RoomService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/rooms")
@CrossOrigin
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @PostMapping
    public ResponseEntity<HostelRoom> addRoom(
            @Valid @RequestBody HostelRoom room) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(roomService.addRoom(room));
    }

    @GetMapping
    public ResponseEntity<List<HostelRoom>> getAllRooms(
            @RequestParam(required = false) String hostelType) {

        return ResponseEntity.ok(
                roomService.getAllRooms(hostelType)
        );
    }

    @GetMapping("/{roomId}")
    public ResponseEntity<HostelRoom> getRoomById(
            @PathVariable Integer roomId) {

        return ResponseEntity.ok(
                roomService.getRoomById(roomId)
        );
    }

    @PutMapping("/{roomId}")
    public ResponseEntity<HostelRoom> updateRoom(
            @PathVariable Integer roomId,
            @Valid @RequestBody HostelRoom room) {

        return ResponseEntity.ok(
                roomService.updateRoom(roomId, room)
        );
    }

    @PatchMapping("/{roomId}/deactivate")
    public ResponseEntity<String> deactivateRoom(
            @PathVariable Integer roomId) {

        roomService.deactivateRoom(roomId);

        return ResponseEntity.ok("Room deactivated successfully");
    }
}
