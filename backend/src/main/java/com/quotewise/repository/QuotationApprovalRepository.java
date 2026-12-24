package com.quotewise.repository;

import com.quotewise.entity.QuotationApprovalEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuotationApprovalRepository extends JpaRepository<QuotationApprovalEntity, String> {
    List<QuotationApprovalEntity> findByQuotationIdOrderByCreatedAtDesc(String quotationId);
}
