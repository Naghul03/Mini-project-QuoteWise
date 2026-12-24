package com.quotewise.repository;

import com.quotewise.entity.AuditLogEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLogEntity, String> {
    List<AuditLogEntity> findByEntityIdOrderByCreatedAtDesc(String entityId);
    List<AuditLogEntity> findByCompanyIdOrderByCreatedAtDesc(String companyId);
}
