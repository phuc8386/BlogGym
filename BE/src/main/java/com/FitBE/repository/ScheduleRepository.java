package com.FitBE.repository;

import com.FitBE.entity.Schedule;
import org.springframework.data.neo4j.repository.Neo4jRepository;

public interface ScheduleRepository extends Neo4jRepository<Schedule, String> {
}