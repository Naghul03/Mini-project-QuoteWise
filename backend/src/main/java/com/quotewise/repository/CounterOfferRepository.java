package com.quotewise.repository;

import com.quotewise.entity.CounterOfferEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CounterOfferRepository extends JpaRepository<CounterOfferEntity, String> {
    List<CounterOfferEntity> findByNegotiationIdOrderByCreatedAtAsc(String negotiationId);
}
