# Budget — 가계부 SaaS

개인용으로 시작해 추후 SaaS로 확장할 수 있도록 설계된 가계부 애플리케이션입니다.

## 기술 스택

| 영역 | 기술 |
|------|------|
| Backend | Spring Boot 3.3 (Java 21), Gradle (Kotlin DSL), Spring Web / Data JPA / Validation / Security, JWT(jjwt), Flyway |
| Database | H2 (로컬) / PostgreSQL (운영) |
| Frontend | React 18, Vite, TypeScript, React Router v6, TanStack Query, Axios, Zustand, React Hook Form, TailwindCSS |

## 디렉터리

```
budget/
├── backend/    # Spring Boot
└── frontend/   # React + Vite
```

## 도메인 구조

- **User**: 사용자 (이메일/비밀번호/닉네임)
- **Account**: 자산(현금, 은행, 카드)
- **Category**: 카테고리(수입/지출 분류, 색상)
- **Transaction**: 거래 내역(수입/지출/이체/상환/예적금)
- **Budget**: 월별·카테고리별 예산
- **Liability** + **LiabilityRepayment**: 부채(주담대·신용대출·카드 할부·마이너스통장 등) + 상환 내역. 상환 시 출금 계좌의 자동 거래(REPAYMENT)가 함께 생성됩니다.
- **SavingsPlan** + **SavingsContribution**: 예적금(정기예금/정기적금/자유적금) + 납입 내역. 납입 시 출금 계좌의 자동 거래(SAVINGS)가 함께 생성됩니다.

모든 도메인은 `userId`를 보유하여 처음부터 멀티테넌시 친화 구조이며, SaaS 전환 시 `tenantId` 추가만으로 확장 가능합니다.

### 부채 (Liability)
- 유형: 주택담보대출 / 신용대출 / 카드 할부 / 마이너스 통장 / 개인 차용 / 기타
- 상환 방식: **원리금 균등** / **원금 균등** / **만기 일시(이자 분납)** / **일시 상환**
- 등록 시 `RepaymentScheduleCalculator`가 회차별 원금·이자·잔액을 자동으로 시뮬레이션
- 상환 기록 누적 → 잔액·진행률·다음 상환 D-day 자동 계산, 100% 상환 시 자동 종료

### 예적금 (SavingsPlan)
- 유형: 정기예금 / 정기적금 / 자유적금
- 이자 방식: **단리 / 월복리**, 세제: **일반과세(15.4%) / 세금우대(9.5%) / 비과세**
- `MaturityCalculator`가 만기 예상 원리금·세후 수령액 자동 계산
- 누적 납입·진행률·만기 D-day가 카드/대시보드에 그대로 노출

## 빠른 시작 (Quick Start)

### 1) 사전 준비

- JDK 21 (Temurin 권장)
- Node.js 20+
- (운영용) PostgreSQL 15+

### 2) Backend 실행 (H2 in-memory, 즉시 기동)

> 최초 1회: Gradle Wrapper를 생성해야 합니다. 시스템에 Gradle이 설치되어 있다면:
> ```bash
> cd backend
> gradle wrapper --gradle-version 8.10
> ```
> 이후부터는 아래 명령으로 실행할 수 있습니다.

Windows PowerShell:
```powershell
cd backend
.\gradlew.bat bootRun
```
macOS/Linux:
```bash
cd backend
./gradlew bootRun
```

- 기본 포트: <http://localhost:8080>
- H2 콘솔: <http://localhost:8080/h2-console> (JDBC URL `jdbc:h2:mem:budget`)

### 3) Frontend 실행

```bash
cd frontend
npm install
npm run dev
```

- <http://localhost:5173> 접속 → `/api` 요청은 `http://localhost:8080`으로 프록시됩니다.

### 4) 첫 사용

1. <http://localhost:5173/signup> 에서 회원가입
2. 자산(예: "주거래 통장") 등록
3. 카테고리(예: "식비", "급여") 등록
4. 거래 내역 입력 → 대시보드에서 월별 요약 확인

## 운영(PostgreSQL) 실행

```bash
# 1) Postgres 준비 (예시)
createdb budget

# 2) 환경 변수 설정 (backend/.env.example 참고)
export SPRING_PROFILES_ACTIVE=prod
export DATASOURCE_URL=jdbc:postgresql://localhost:5432/budget
export DATASOURCE_USERNAME=budget
export DATASOURCE_PASSWORD=budget
export JWT_SECRET=$(openssl rand -hex 32)

# 3) 실행
cd backend && ./gradlew bootRun
```

## REST API 요약

| Method | Path | 설명 |
|--------|------|------|
| POST | `/api/auth/signup` | 회원가입 (email, password, nickname) |
| POST | `/api/auth/login` | 로그인 → `accessToken` 발급 |
| GET | `/api/auth/me` | 내 정보 |
| GET/POST | `/api/accounts` | 자산 목록/생성 |
| PUT/DELETE | `/api/accounts/{id}` | 자산 수정/삭제 |
| GET/POST | `/api/categories` | 카테고리 목록/생성 |
| PUT/DELETE | `/api/categories/{id}` | 카테고리 수정/삭제 |
| GET/POST | `/api/transactions` | 거래 검색(`from`,`to`,`type`,`categoryId`)/생성 |
| PUT/DELETE | `/api/transactions/{id}` | 거래 수정/삭제 |
| GET/POST | `/api/budgets?year=&month=` | 예산 목록/upsert |
| DELETE | `/api/budgets/{id}` | 예산 삭제 |
| GET | `/api/liabilities` | 부채 목록 (잔액·진행률·다음 상환 D-day 포함) |
| POST | `/api/liabilities` | 부채 등록 |
| GET | `/api/liabilities/{id}` | 부채 상세 + 상환 스케줄 + 상환 내역 |
| PUT/DELETE | `/api/liabilities/{id}` | 부채 수정/삭제 |
| POST | `/api/liabilities/{id}/close` | 상환 완료 처리 |
| POST | `/api/liabilities/{id}/repayments` | 상환 기록 (자동 거래 동반 생성) |
| DELETE | `/api/liabilities/{id}/repayments/{repaymentId}` | 상환 기록 삭제 |
| GET | `/api/savings` | 예적금 목록 (누적·만기 예상·진행률) |
| POST | `/api/savings` | 예적금 등록 |
| GET | `/api/savings/{id}` | 예적금 상세 + 납입 내역 |
| PUT/DELETE | `/api/savings/{id}` | 예적금 수정/삭제 |
| POST | `/api/savings/{id}/close` | 종료 처리 |
| POST | `/api/savings/{id}/contributions` | 납입 기록 (자동 거래 동반 생성) |
| DELETE | `/api/savings/{id}/contributions/{contributionId}` | 납입 기록 삭제 |
| GET | `/api/dashboard/summary?year=&month=` | 월별 요약 |
| GET | `/api/dashboard/overview?year=&month=` | 월별 요약 + 순자산 + 30일 내 만기/상환 일정 |

응답은 다음 형태로 래핑됩니다:
```json
{ "success": true, "data": ... }
{ "success": false, "error": { "code": "...", "message": "..." } }
```

## 다음 단계 (로드맵 아이디어)

- 차트 라이브러리(예: Recharts) 연동 — 카테고리별 도넛/시계열·순자산 추이 그래프
- 거래 검색 필터 UI 강화 (기간 슬라이더, 카테고리 멀티셀렉트, 상환·예적금 필터)
- 자산별 잔액 자동 계산(초기 잔액 + 거래 누적 → 자산 카드에 실시간 잔액 노출)
- 예산 대비 사용률 진행 바 (대시보드/예산 화면)
- 반복 거래(정기 수입/지출) 자동화 + 부채/예적금 납입일 알림(이메일·푸시)
- 부채 상환 시뮬레이터 (추가 상환 시 만기 단축·이자 절감 계산)
- SaaS 전환: 테넌트 분리, OAuth2(구글/카카오), 결제 모듈
- 모바일 PWA 대응
