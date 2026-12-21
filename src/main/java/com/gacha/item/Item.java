package com.gacha.item;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** 뽑기 대상 (사람·펫·무기 공통) */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ItemType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Job job;

    /** 별 1~5 */
    @Column(nullable = false)
    private int star;

    // TODO 능력치(공격, 방어 등), 보너스 효과

    private String illustPath; // 일러 경로 (★3 이상)
    private String spritePath; // 도트 경로
}
