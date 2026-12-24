package com.quotewise.repository;

import com.quotewise.entity.PricingRuleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PricingRuleRepository extends JpaRepository<PricingRuleEntity, String> {
    Optional<PricingRuleEntity> findByCompanyId(String companyId);
}
