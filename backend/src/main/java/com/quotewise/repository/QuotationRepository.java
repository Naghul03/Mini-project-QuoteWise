package com.quotewise.repository;

import com.quotewise.entity.QuotationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuotationRepository extends JpaRepository<QuotationEntity, String> {
    List<QuotationEntity> findByCompanyIdOrderByUpdatedAtDesc(String companyId);
    List<QuotationEntity> findByCustomerIdOrderByUpdatedAtDesc(String customerId);
    List<QuotationEntity> findByProjectId(String projectId);
    List<QuotationEntity> findByConversationId(String conversationId);
}
