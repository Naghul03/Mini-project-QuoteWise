package com.quotewise.repository;

import com.quotewise.entity.ConversationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ConversationRepository extends JpaRepository<ConversationEntity, String> {
    List<ConversationEntity> findByCustomerIdOrderByLastMessageAtDesc(String customerId);
    List<ConversationEntity> findByCompanyIdOrderByLastMessageAtDesc(String companyId);
}
