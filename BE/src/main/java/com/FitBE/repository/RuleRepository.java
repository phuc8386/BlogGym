package com.FitBE.repository;

import com.FitBE.entity.Rule;
import org.springframework.data.neo4j.repository.Neo4jRepository;

public interface RuleRepository extends Neo4jRepository<Rule, String> {
}