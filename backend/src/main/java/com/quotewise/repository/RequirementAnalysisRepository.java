package com.quotewise.repository;

import com.quotewise.entity.RequirementAnalysisEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RequirementAnalysisRepository extends JpaRepository<RequirementAnalysisEntity, String> {
    Optional<RequirementAnalysisEntity> findByConversationId(String conversationId);
}
