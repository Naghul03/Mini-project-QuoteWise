package com.quotewise.repository;

import com.quotewise.entity.CompanyEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CompanyRepository extends JpaRepository<CompanyEntity, String> {
    List<CompanyEntity> findByProfileStatus(String profileStatus);
    List<CompanyEntity> findByProfileStatusAndDemoFalse(String profileStatus);
}
