
package com.hostelmanagement.service;

import java.util.List;

import com.hostelmanagement.model.HostelRoom;

public interface RoomService {

    HostelRoom addRoom(HostelRoom room);

    List<HostelRoom> getAllRooms(String hostelType);

    HostelRoom getRoomById(Integer roomId);

    HostelRoom updateRoom(Integer roomId, HostelRoom room);

    void deactivateRoom(Integer roomId);
}
