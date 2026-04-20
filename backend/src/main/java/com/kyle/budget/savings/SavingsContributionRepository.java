package com.kyle.budget.savings;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface SavingsContributionRepository extends JpaRepository<SavingsContribution, Long> {

    List<SavingsContribution> findAllBySavingsPlanIdAndUserIdOrderByPaidOnDescIdDesc(
            Long savingsPlanId, Long userId);

    Optional<SavingsContribution> findByIdAndUserId(Long id, Long userId);

    @Query("""
            select coalesce(sum(c.amount), 0) from SavingsContribution c
            where c.userId = :userId and c.savingsPlanId = :planId
            """)
    BigDecimal sumByPlan(Long userId, Long planId);
}
