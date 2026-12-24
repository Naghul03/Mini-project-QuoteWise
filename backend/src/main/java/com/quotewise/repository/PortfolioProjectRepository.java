package com.quotewise.repository;

import com.quotewise.entity.PortfolioProjectEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PortfolioProjectRepository extends JpaRepository<PortfolioProjectEntity, String> {
    List<PortfolioProjectEntity> findByCompanyId(String companyId);
}
