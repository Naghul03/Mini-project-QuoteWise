package com.quotewise.repository;

import com.quotewise.entity.FeatureDependencyEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FeatureDependencyRepository extends JpaRepository<FeatureDependencyEntity, String> {
    List<FeatureDependencyEntity> findByFeatureId(String featureId);
}
