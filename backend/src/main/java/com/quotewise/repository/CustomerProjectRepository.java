package com.quotewise.repository;

import com.quotewise.entity.CustomerProjectEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CustomerProjectRepository extends JpaRepository<CustomerProjectEntity, String> {
    List<CustomerProjectEntity> findByCustomerIdOrderByCreatedAtDesc(String customerId);
}
