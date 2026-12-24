package com.quotewise.repository;

import com.quotewise.entity.RequirementSuggestionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RequirementSuggestionRepository extends JpaRepository<RequirementSuggestionEntity, String> {
    List<RequirementSuggestionEntity> findByConversationId(String conversationId);
}
