package com.kyle.budget.liability;

public enum RepaymentMethod {
    EQUAL_PAYMENT,      // 원리금균등상환
    EQUAL_PRINCIPAL,    // 원금균등상환
    INTEREST_ONLY,      // 만기일시상환 (매월 이자만, 만기에 원금)
    LUMP_SUM            // 일시상환 (만기에 원금+이자)
}
