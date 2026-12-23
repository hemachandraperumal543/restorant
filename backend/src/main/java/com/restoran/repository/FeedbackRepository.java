package com.restoran.repository;

import com.restoran.model.Feedback;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeedbackRepository extends MongoRepository<Feedback, String> {

    // Good reviews: rating >= 4
    List<Feedback> findByRatingGreaterThanEqualOrderByCreatedAtDesc(Integer rating);

    // Bad reviews: rating < 4
    List<Feedback> findByRatingLessThanOrderByCreatedAtDesc(Integer rating);

    List<Feedback> findAllByOrderByCreatedAtDesc();
}
