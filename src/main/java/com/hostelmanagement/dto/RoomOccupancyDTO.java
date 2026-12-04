
package com.hostelmanagement.dto;

public class RoomOccupancyDTO {

    private String roomNumber;
    private long occupiedMembers;
    private long availableBeds;
    private long capacity;
    private String status;

    public RoomOccupancyDTO() {
    }

    public RoomOccupancyDTO(String roomNumber, long occupiedMembers,
            long availableBeds, long capacity, String status) {
        this.roomNumber = roomNumber;
        this.occupiedMembers = occupiedMembers;
        this.availableBeds = availableBeds;
        this.capacity = capacity;
        this.status = status;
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
        this.occupiedMembers = occupiedMembers;
    }

    public long getAvailableBeds() {
        return availableBeds;
    }

    public void setAvailableBeds(long availableBeds) {
        this.availableBeds = availableBeds;
    }

    public long getCapacity() {
        return capacity;
    }

    public void setCapacity(long capacity) {
        this.capacity = capacity;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
