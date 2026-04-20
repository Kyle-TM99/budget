package com.kyle.budget.category;

import com.kyle.budget.category.dto.CategoryDtos.Request;
import com.kyle.budget.category.dto.CategoryDtos.Response;
import com.kyle.budget.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<Response> list(Long userId) {
        return categoryRepository.findAllByUserIdOrderByIdAsc(userId).stream()
                .map(Response::from)
                .toList();
    }

    @Transactional
    public Response create(Long userId, Request req) {
        Category category = Category.builder()
                .userId(userId)
                .name(req.name())
                .type(req.type())
                .color(req.color())
                .build();
        return Response.from(categoryRepository.save(category));
    }

    @Transactional
    public Response update(Long userId, Long id, Request req) {
        Category category = categoryRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("Category"));
        category.update(req.name(), req.type(), req.color());
        return Response.from(category);
    }

    @Transactional
    public void delete(Long userId, Long id) {
        Category category = categoryRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("Category"));
        categoryRepository.delete(category);
    }
}
