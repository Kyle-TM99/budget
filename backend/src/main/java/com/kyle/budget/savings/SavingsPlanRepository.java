package com.kyle.budget.savings;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavingsPlanRepository extends JpaRepository<SavingsPlan, Long> {
    List<SavingsPlan> findAllByUserIdOrderByClosedAscIdAsc(Long userId);
    Optional<SavingsPlan> findByIdAndUserId(Long id, Long userId);
}
