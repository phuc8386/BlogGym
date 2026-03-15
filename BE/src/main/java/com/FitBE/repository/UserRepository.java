package com.FitBE.repository;

import com.FitBE.entity.User;
import org.springframework.data.neo4j.repository.Neo4jRepository;

public interface UserRepository extends Neo4jRepository<User, String> {

    boolean existsByEmail(String email);
    User findByEmail(String email);

}
