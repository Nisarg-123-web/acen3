package com.flowsense.backend.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.flowsense.backend.entity.Application;

@Repository
public interface ApplicationRepository
        extends MongoRepository<Application, String> {

}