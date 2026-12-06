
package com.hostelmanagement.dto;

public class RoomOccupancyDTO {

    private String hostelType;
    private String roomNumber;
    private long occupiedMembers;
    private long availableBeds;
    private long capacity;
    private String status;

    public RoomOccupancyDTO() {
    }

    // Constructor with hostel type
    public RoomOccupancyDTO(
            String hostelType,
            String roomNumber,
            long occupiedMembers,
            long capacity) {

        this.hostelType = hostelType;
        this.roomNumber = roomNumber;
        this.capacity = Math.max(0, capacity);

        this.occupiedMembers = Math.max(
                0, Math.min(occupiedMembers, this.capacity));

        updateOccupancy();
    }

    // Retain the old constructor for compatibility
    public RoomOccupancyDTO(
            String roomNumber,
            long occupiedMembers,
            long availableBeds,
            long capacity,
            String status) {

        this(null, roomNumber, occupiedMembers, capacity);
    }

    public String getHostelType() {
        return hostelType;
    }

    public void setHostelType(String hostelType) {
        this.hostelType = hostelType;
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
        this.occupiedMembers = Math.max(
                0, Math.min(occupiedMembers, capacity));
        updateOccupancy();
    }

    public long getAvailableBeds() {
        return availableBeds;
    }

    public void setAvailableBeds(long availableBeds) {
        updateOccupancy();
    }

    public long getCapacity() {
        return capacity;
    }

    public void setCapacity(long capacity) {
        this.capacity = Math.max(0, capacity);
        this.occupiedMembers = Math.min(
                occupiedMembers, this.capacity);
        updateOccupancy();
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    private void updateOccupancy() {

        this.availableBeds = Math.max(
                0, capacity - occupiedMembers);

        if (occupiedMembers == 0) {
            this.status = "VACANT";
        } else if (availableBeds == 0) {
            this.status = "FULL";
        } else {
            this.status = "AVAILABLE";
        }
    }
}
