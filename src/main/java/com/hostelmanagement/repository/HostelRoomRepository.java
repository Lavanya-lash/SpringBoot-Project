
package com.hostelmanagement.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hostelmanagement.model.HostelRoom;

public interface HostelRoomRepository
        extends JpaRepository<HostelRoom, Integer> {

    List<HostelRoom> findByHostelTypeAndActiveTrue(String hostelType);

    Optional<HostelRoom> findByHostelTypeAndRoomNumber(
            String hostelType,
            String roomNumber
    );

    boolean existsByHostelTypeAndRoomNumber(
            String hostelType,
            String roomNumber
    );

    List<HostelRoom> findByActiveTrue();

    // Find existing rooms in the selected hostel, block and floor
    List<HostelRoom> findByHostelTypeAndBlockAndFloor(
            String hostelType,
            String block,
            Integer floor
    );
}
