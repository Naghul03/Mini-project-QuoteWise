package com.quotewise.repository;

import com.quotewise.entity.CompanyServiceEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CompanyServiceRepository extends JpaRepository<CompanyServiceEntity, String> {
    List<CompanyServiceEntity> findByCompanyId(String companyId);
}
