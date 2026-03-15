package com.FitBE.repository;

import com.FitBE.entity.Nutrition;
import org.springframework.data.neo4j.repository.Neo4jRepository;

public interface NutritionRepository extends Neo4jRepository<Nutrition, String> {


}