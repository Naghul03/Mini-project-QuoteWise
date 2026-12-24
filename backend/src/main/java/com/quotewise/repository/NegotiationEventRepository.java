package com.quotewise.repository;

import com.quotewise.entity.NegotiationEventEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NegotiationEventRepository extends JpaRepository<NegotiationEventEntity, String> {
    List<NegotiationEventEntity> findByNegotiationIdOrderByCreatedAtAsc(String negotiationId);
}
