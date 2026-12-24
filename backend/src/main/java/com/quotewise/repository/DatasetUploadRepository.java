package com.quotewise.repository;

import com.quotewise.entity.DatasetUploadEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DatasetUploadRepository extends JpaRepository<DatasetUploadEntity, String> {
    List<DatasetUploadEntity> findByCompanyIdOrderByCreatedAtDesc(String companyId);
}
