package com.quotewise.repository;

import com.quotewise.entity.NegotiationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface NegotiationRepository extends JpaRepository<NegotiationEntity, String> {
    Optional<NegotiationEntity> findByQuotationId(String quotationId);
    List<NegotiationEntity> findByCompanyIdOrderByUpdatedAtDesc(String companyId);
    List<NegotiationEntity> findByCustomerIdOrderByUpdatedAtDesc(String customerId);
}
