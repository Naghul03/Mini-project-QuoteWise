package com.quotewise.repository;

import com.quotewise.entity.QuotationItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuotationItemRepository extends JpaRepository<QuotationItemEntity, String> {
    List<QuotationItemEntity> findByVersionId(String versionId);
}
