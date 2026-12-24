package com.quotewise.repository;

import com.quotewise.entity.PricingCatalogVersionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PricingCatalogVersionRepository extends JpaRepository<PricingCatalogVersionEntity, String> {
    List<PricingCatalogVersionEntity> findByCatalogIdOrderByVersionNumberDesc(String catalogId);
}
