package com.kyle.budget.budget;

import com.kyle.budget.budget.dto.BudgetDtos.Request;
import com.kyle.budget.budget.dto.BudgetDtos.Response;
import com.kyle.budget.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final BudgetRepository budgetRepository;

    @Transactional(readOnly = true)
    public List<Response> list(Long userId, int year, int month) {
        return budgetRepository.findAllByUserIdAndYearAndMonthOrderByIdAsc(userId, year, month).stream()
                .map(Response::from)
                .toList();
    }

    @Transactional
    public Response upsert(Long userId, Request req) {
        Budget budget = budgetRepository
                .findByUserIdAndCategoryIdAndYearAndMonth(userId, req.categoryId(), req.year(), req.month())
                .orElseGet(() -> Budget.builder()
                        .userId(userId)
                        .categoryId(req.categoryId())
                        .year(req.year())
                        .month(req.month())
                        .amount(req.amount())
                        .build());
        budget.changeAmount(req.amount());
        return Response.from(budgetRepository.save(budget));
    }

    @Transactional
    public void delete(Long userId, Long id) {
        Budget b = budgetRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("Budget"));
        budgetRepository.delete(b);
    }
}
