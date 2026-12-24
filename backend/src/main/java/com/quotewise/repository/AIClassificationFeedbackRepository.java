package com.quotewise.repository;

import com.quotewise.entity.AIClassificationFeedbackEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AIClassificationFeedbackRepository extends JpaRepository<AIClassificationFeedbackEntity, String> {
    List<AIClassificationFeedbackEntity> findByCompanyIdOrderByCreatedAtDesc(String companyId);
}
