package com.quotewise.repository;

import com.quotewise.entity.ServiceCompletionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ServiceCompletionRepository extends JpaRepository<ServiceCompletionEntity, String> {
    Optional<ServiceCompletionEntity> findByDealId(String dealId);
}
