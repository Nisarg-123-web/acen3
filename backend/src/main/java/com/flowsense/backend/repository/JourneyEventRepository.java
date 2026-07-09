package com.flowsense.backend.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.flowsense.backend.entity.JourneyEvent;

@Repository
public interface JourneyEventRepository
        extends MongoRepository<JourneyEvent, String> {

}