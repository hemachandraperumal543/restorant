package com.restoran.repository;

import com.restoran.model.Newsletter;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface NewsletterRepository extends MongoRepository<Newsletter, String> {

    boolean existsByEmail(String email);
}
