
package com.hostelmanagement.dto;

public class RoomOccupancyDTO {

    private String roomNumber;

    private long occupiedMembers;

    private long availableBeds;

    private long capacity;

    private String status;

    // Maximum students allowed in one room
    private static final long ROOM_CAPACITY = 3;

    public RoomOccupancyDTO() {
    }

    public RoomOccupancyDTO(String roomNumber, long occupiedMembers,
            long availableBeds, long capacity, String status) {

        this.roomNumber = roomNumber;

        this.capacity = ROOM_CAPACITY;

        this.occupiedMembers = Math.max(0, Math.min(occupiedMembers, ROOM_CAPACITY));

        this.availableBeds = ROOM_CAPACITY - this.occupiedMembers;

        this.status = this.occupiedMembers >= ROOM_CAPACITY
                ? "FULL"
                : "AVAILABLE";
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public long getOccupiedMembers() {
        return occupiedMembers;
    }

    public void setOccupiedMembers(long occupiedMembers) {
        this.occupiedMembers = Math.max(0,
                Math.min(occupiedMembers, ROOM_CAPACITY));

        updateOccupancy();
    }

    public long getAvailableBeds() {
        return availableBeds;
    }

    public void setAvailableBeds(long availableBeds) {
        this.availableBeds = Math.max(0,
                Math.min(availableBeds, ROOM_CAPACITY));
    }

    public long getCapacity() {
        return capacity;
    }

    public void setCapacity(long capacity) {
        this.capacity = ROOM_CAPACITY;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    private void updateOccupancy() {
        this.capacity = ROOM_CAPACITY;
        this.availableBeds = ROOM_CAPACITY - this.occupiedMembers;
        this.status = this.occupiedMembers >= ROOM_CAPACITY
                ? "FULL"
                : "AVAILABLE";
    }
}
