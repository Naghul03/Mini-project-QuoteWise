package com.quotewise.repository;

import com.quotewise.entity.PricingRuleSnapshotEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PricingRuleSnapshotRepository extends JpaRepository<PricingRuleSnapshotEntity, String> {
}
