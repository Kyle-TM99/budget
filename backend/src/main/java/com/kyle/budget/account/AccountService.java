package com.kyle.budget.account;

import com.kyle.budget.account.dto.AccountDtos.Request;
import com.kyle.budget.account.dto.AccountDtos.Response;
import com.kyle.budget.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;

    @Transactional(readOnly = true)
    public List<Response> list(Long userId) {
        return accountRepository.findAllByUserIdOrderByIdAsc(userId).stream()
                .map(Response::from)
                .toList();
    }

    @Transactional
    public Response create(Long userId, Request req) {
        Account account = Account.builder()
                .userId(userId)
                .name(req.name())
                .type(req.type())
                .initialBalance(req.initialBalance())
                .build();
        return Response.from(accountRepository.save(account));
    }

    @Transactional
    public Response update(Long userId, Long id, Request req) {
        Account account = accountRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("Account"));
        account.update(req.name(), req.type(), req.initialBalance());
        return Response.from(account);
    }

    @Transactional
    public void delete(Long userId, Long id) {
        Account account = accountRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("Account"));
        accountRepository.delete(account);
    }
}
