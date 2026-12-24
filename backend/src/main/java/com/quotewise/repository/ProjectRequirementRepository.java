package com.quotewise.repository;

import com.quotewise.entity.ProjectRequirementEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProjectRequirementRepository extends JpaRepository<ProjectRequirementEntity, String> {
    List<ProjectRequirementEntity> findByConversationId(String conversationId);
    List<ProjectRequirementEntity> findByCompanyId(String companyId);
}
