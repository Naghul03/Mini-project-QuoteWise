package com.quotewise.repository;

import com.quotewise.entity.CompanyMemberEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CompanyMemberRepository extends JpaRepository<CompanyMemberEntity, String> {
    List<CompanyMemberEntity> findByCompanyId(String companyId);
    Optional<CompanyMemberEntity> findByCompanyIdAndUserId(String companyId, String userId);
}
