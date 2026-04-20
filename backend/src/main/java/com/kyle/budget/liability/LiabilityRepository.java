package com.kyle.budget.liability;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LiabilityRepository extends JpaRepository<Liability, Long> {
    List<Liability> findAllByUserIdOrderByClosedAscIdAsc(Long userId);
    Optional<Liability> findByIdAndUserId(Long id, Long userId);
}
