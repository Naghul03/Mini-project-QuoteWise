package com.quotewise.repository;

import com.quotewise.entity.PricingFeatureEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PricingFeatureRepository extends JpaRepository<PricingFeatureEntity, String> {
    List<PricingFeatureEntity> findByVersionId(String versionId);
    List<PricingFeatureEntity> findByVersionIdAndActiveTrue(String versionId);
}
