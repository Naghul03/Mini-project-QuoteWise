package com.quotewise.repository;

import com.quotewise.entity.SavedCompanyEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SavedCompanyRepository extends JpaRepository<SavedCompanyEntity, String> {
    List<SavedCompanyEntity> findByUserId(String userId);
    Optional<SavedCompanyEntity> findByUserIdAndCompanyId(String userId, String companyId);
}
