package com.quotewise.repository;

import com.quotewise.entity.ReviewEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<ReviewEntity, String> {
    Optional<ReviewEntity> findByDealId(String dealId);
    List<ReviewEntity> findByCompanyIdAndModerationStatusOrderByCreatedAtDesc(String companyId, String moderationStatus);
    List<ReviewEntity> findByCustomerIdOrderByCreatedAtDesc(String customerId);
    List<ReviewEntity> findByReportedTrueOrModerationStatus(String moderationStatus);
}
