package com.kyle.budget.transaction;

public enum TransactionType {
    INCOME,        // 수입
    EXPENSE,       // 지출
    TRANSFER,      // 이체
    REPAYMENT,     // 부채 상환 (출금 계좌 → 부채)
    SAVINGS        // 예적금 납입 (출금 계좌 → 예적금)
}
