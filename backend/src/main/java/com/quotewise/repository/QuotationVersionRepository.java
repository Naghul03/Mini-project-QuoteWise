package com.quotewise.repository;

import com.quotewise.entity.QuotationVersionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuotationVersionRepository extends JpaRepository<QuotationVersionEntity, String> {
    List<QuotationVersionEntity> findByQuotationIdOrderByVersionNumberAsc(String quotationId);
}
