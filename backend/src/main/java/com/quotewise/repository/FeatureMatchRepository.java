package com.quotewise.repository;

import com.quotewise.entity.FeatureMatchEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FeatureMatchRepository extends JpaRepository<FeatureMatchEntity, String> {
    Optional<FeatureMatchEntity> findByRequirementId(String requirementId);
}
