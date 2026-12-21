# 가챠 도트 게임

캐릭터·펫·무기를 별 등급(★1~★5)으로 뽑고, 팀을 짜서 탐험을 보내는 도트 게임.

## 기술
- Java 21, Spring Boot 3
- MySQL 8
- 화면: HTML + JavaScript (나중에 React)

## 폴더
```
src/main/java/com/gacha/
  item/        뽑기 대상 (Item, ItemType, Job)
  user/        회원
  gacha/       뽑기, 천장, 뽑기 기록
  inventory/   가진 것
  team/        팀 편성
  expedition/  탐험
```

## 실행
1. MySQL에 `gacha` DB 만들기: `CREATE DATABASE gacha;`
2. 환경변수 `DB_USER`, `DB_PASSWORD` 설정
3. IntelliJ에서 `GachaApplication` 실행
