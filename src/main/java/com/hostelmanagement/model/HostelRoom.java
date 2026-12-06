
package com.hostelmanagement.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

@Entity
@Table(
    name = "hostel_rooms",
    uniqueConstraints = {
        @UniqueConstraint(
            columnNames = {"hostel_type", "room_number"}
        )
    }
)
public class HostelRoom {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer roomId;

    @NotBlank(message = "Hostel type is required")
    @Column(name = "hostel_type", nullable = false)
    private String hostelType;

    @NotBlank(message = "Block is required")
    @Column(nullable = false)
    private String block;

    @Min(value = 0, message = "Floor cannot be negative")
    @Column(nullable = false)
    private Integer floor;

    @NotBlank(message = "Room number is required")
    @Pattern(
        regexp = "^[A-Z]-[0-9]{3}$",
        message = "Room number must look like A-101"
    )
    @Column(name = "room_number", nullable = false)
    private String roomNumber;

    @Min(value = 1, message = "Capacity must be at least 1")
    @Column(nullable = false)
    private Integer capacity;

    @Column(nullable = false)
    private boolean active = true;

    public Integer getRoomId() {
        return roomId;
    }

    public void setRoomId(Integer roomId) {
        this.roomId = roomId;
    }

    public String getHostelType() {
        return hostelType;
    }

    public void setHostelType(String hostelType) {
        this.hostelType = hostelType;
    }

    public String getBlock() {
        return block;
    }

    public void setBlock(String block) {
        this.block = block;
    }

    public Integer getFloor() {
        return floor;
    }

    public void setFloor(Integer floor) {
        this.floor = floor;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
