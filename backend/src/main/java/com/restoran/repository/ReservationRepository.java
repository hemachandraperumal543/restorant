package com.restoran.repository;

import com.restoran.model.Reservation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReservationRepository extends MongoRepository<Reservation, String> {

    List<Reservation> findAllByOrderByCreatedAtDesc();

    List<Reservation> findByEmailOrderByCreatedAtDesc(String email);
}
