package com.kyle.budget.transaction;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Optional<Transaction> findByIdAndUserId(Long id, Long userId);

    @Query("""
            select t from Transaction t
            where t.userId = :userId
              and (:from is null or t.occurredOn >= :from)
              and (:to is null or t.occurredOn <= :to)
              and (:type is null or t.type = :type)
              and (:categoryId is null or t.categoryId = :categoryId)
            order by t.occurredOn desc, t.id desc
            """)
    List<Transaction> search(Long userId, LocalDate from, LocalDate to, TransactionType type, Long categoryId);
}
