package com.quotewise.repository;

import com.quotewise.entity.DealEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DealRepository extends JpaRepository<DealEntity, String> {
    Optional<DealEntity> findByQuotationId(String quotationId);
    List<DealEntity> findByCompanyIdOrderByConfirmedAtDesc(String companyId);
    List<DealEntity> findByCustomerIdOrderByConfirmedAtDesc(String customerId);
}
