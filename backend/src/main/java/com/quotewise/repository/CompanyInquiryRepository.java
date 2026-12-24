package com.quotewise.repository;

import com.quotewise.entity.CompanyInquiryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CompanyInquiryRepository extends JpaRepository<CompanyInquiryEntity, String> {
    List<CompanyInquiryEntity> findByCompanyIdOrderByCreatedAtDesc(String companyId);
    List<CompanyInquiryEntity> findByCustomerIdOrderByCreatedAtDesc(String customerId);
    List<CompanyInquiryEntity> findByProjectId(String projectId);
    Optional<CompanyInquiryEntity> findByProjectIdAndCompanyId(String projectId, String companyId);
}
