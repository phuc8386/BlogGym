package com.FitBE.repository;

import com.FitBE.entity.Stats;
import org.springframework.data.neo4j.repository.Neo4jRepository;

public interface StatsRepository extends Neo4jRepository<Stats, String> {
}