package com.quotewise.repository;

import com.quotewise.entity.PricingCatalogEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PricingCatalogRepository extends JpaRepository<PricingCatalogEntity, String> {
    Optional<PricingCatalogEntity> findByCompanyId(String companyId);
}
