package com.kyle.budget.category.dto;

import com.kyle.budget.category.Category;
import com.kyle.budget.category.CategoryType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class CategoryDtos {

    public record Request(
            @NotBlank @Size(max = 50) String name,
            @NotNull CategoryType type,
            @Size(max = 16) String color
    ) {}

    public record Response(Long id, String name, CategoryType type, String color) {
        public static Response from(Category c) {
            return new Response(c.getId(), c.getName(), c.getType(), c.getColor());
        }
    }
}
