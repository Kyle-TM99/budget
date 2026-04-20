package com.kyle.budget.category;

import com.kyle.budget.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(name = "categories", indexes = @Index(name = "idx_category_user", columnList = "user_id"))
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Category extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 50)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CategoryType type;

    @Column(length = 16)
    private String color;

    @Builder
    private Category(Long userId, String name, CategoryType type, String color) {
        this.userId = userId;
        this.name = name;
        this.type = type;
        this.color = color;
    }

    public void update(String name, CategoryType type, String color) {
        this.name = name;
        this.type = type;
        this.color = color;
    }
}
