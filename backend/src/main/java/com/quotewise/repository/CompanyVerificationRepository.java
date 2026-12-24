package com.quotewise.repository;

import com.quotewise.entity.CompanyVerificationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CompanyVerificationRepository extends JpaRepository<CompanyVerificationEntity, String> {
    List<CompanyVerificationEntity> findByCompanyIdOrderByCreatedAtDesc(String companyId);
}
