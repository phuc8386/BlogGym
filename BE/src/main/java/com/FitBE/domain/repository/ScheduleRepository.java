package com.FitBE.domain.repository;

import com.FitBE.entity.Schedule;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ScheduleRepository extends Neo4jRepository<Schedule, String> {
    
    @Query("MATCH (s:Schedule)-[:HAS_SCHEDULE]->(u:User) WHERE u.id = $userId RETURN s ORDER BY s.createdAt DESC")
    List<Schedule> findSchedulesByUser(@Param("userId") String userId);
    
    @Query("MATCH (u:User {id: $userId}), (s:Schedule {id: $scheduleId}) MERGE (u)-[:HAS_SCHEDULE]->(s)")
    void createRelationship(@Param("userId") String userId, @Param("scheduleId") String scheduleId);
}

