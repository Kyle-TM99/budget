package com.kyle.budget.liability;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface LiabilityRepaymentRepository extends JpaRepository<LiabilityRepayment, Long> {
    List<LiabilityRepayment> findAllByLiabilityIdAndUserIdOrderByPaidOnDescIdDesc(Long liabilityId, Long userId);
    Optional<LiabilityRepayment> findByIdAndUserId(Long id, Long userId);

    @Query("""
            select coalesce(sum(r.principalAmount), 0) from LiabilityRepayment r
            where r.userId = :userId and r.liabilityId = :liabilityId
            """)
    BigDecimal sumPaidPrincipal(Long userId, Long liabilityId);

    @Query("""
            select coalesce(sum(r.interestAmount), 0) from LiabilityRepayment r
            where r.userId = :userId and r.liabilityId = :liabilityId
            """)
    BigDecimal sumPaidInterest(Long userId, Long liabilityId);
}
