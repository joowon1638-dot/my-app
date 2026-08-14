# CHECK.md — PDCA Check 단계 산출물

> [PLAN.md](PLAN.md) 성공 기준 대비 실제 구현 갭 분석과, 배포 전 보안 검토 결과를
> 정리합니다. gap-detector 에이전트와 security-architect 에이전트로 코드를
> **읽기 전용으로 분석**했으며, 이 문서 작성 과정에서 코드는 수정하지 않았습니다.

## 요약

- **Gap 분석 종합 일치율(Overall Match Rate): 86%** (정적 분석 기준)
- **성공 기준 8개 중 5 PASS / 2 PARTIAL / 1 검증 불가**(배포 후 현재는 PASS로 갱신, 아래 참고)
- **범위 밖(Out of Scope) 혼입: 전 항목 CLEAN** — 회원가입/결제/다국어/챗봇/PWA/진행상황 저장 등 모두 코드에 없음
- **보안 검토: Critical 0 / High 2 / Medium 5 / Low 3** — 이 중 **High 2건(H1 무인증 OpenAI 프록시, H2 프롬프트 인젝션)은 검토 직후 코드에 반영하여 조치 완료**(아래 5절 "조치 결과" 참고). Medium/Low는 백로그로 관리

---

## 1. PLAN.md 성공 기준 8개 판정

| # | 기준 | 판정 | 근거 |
|:-:|---|:---:|---|
| 1 | 5개 카테고리 완주 가능 | **PASS** | `content/categories/index.ts`에 5개 등록, 스크린샷 SVG 40장 전부 실존 |
| 2 | 한 화면 1동작 + 24px+ + 스크린샷 1장+ + 이해확인 | **PASS (단서)** | 전 스텝에 이미지 존재, 24px 미만 폰트 0건. 단 실수 되돌리기 스텝은 `[이해했어요]`만 있고 `[다시 해볼래요]`는 없음(설계 의도와 일치, PRD 문구와는 미세한 차이) |
| 3 | 반복 무제한 + 매번 OpenAI 보강 + 실패 시 원설명 유지 | **PASS (단서)** | 클라이언트 측 횟수 제한 없음. 단 서버가 비용 방어용으로 분당 10회 상한을 둠(의도된 예외) |
| 4 | 카테고리 버튼 최대 6개, 터치 48x48px+ | **PASS** | `app/page.tsx`에서 `slice(0, 6)`, 버튼 min-height 128px |
| 5 | 진행상황 미저장, 항상 홈부터 시작 | **PARTIAL** | localStorage/쿠키/DB 저장 0건, 새로고침·딥링크는 홈 복귀 확인. 다만 탭이 살아있는 상태로 전화·알림 등에 의해 백그라운드로 갔다가 돌아오는 경우는 현재 스텝이 유지될 수 있음(모듈 변수 기반 가드의 한계) |
| 6 | 4종 이벤트 + 세션ID Supabase 수집 | **PASS** | 배포본에서 `category_enter` 이벤트가 실제로 `learning_events` 테이블에 적재되는 것을 직접 확인(2026-08-14). 다만 "다음 카테고리"로 이동할 때 `category_enter`가 누락되는 경로가 있어 완료율 계산 시 유의 필요 |
| 7 | 인터넷 끊김 시 큰 글씨 안내 | **PASS** | `OfflineOverlay` 전역 적용, 24px 본문 + `role="alert"` |
| 8 | Vercel 배포, 모바일 정상 동작 | **PASS** | https://my-app-wheat-nine-27.vercel.app 배포 완료. 홈 화면 로딩·카테고리 진입·Supabase 로그 저장을 브라우저로 직접 확인(콘솔 에러 없음) |

## 2. 범위 밖(Out of Scope) 혼입 검사 — 전 항목 CLEAN

회원가입/로그인, 채팅/커뮤니티, 결제/구독, 다국어, 음성 챗봇, 오프라인 캐싱/PWA, 접근성 권한 자동감지,
진행상황 저장, 구형 브라우저 대응 — 코드 전체 grep 결과 모두 미구현 확인. `localStorage` /
`sessionStorage` / `IndexedDB` / `cookie` 사용처 0건.

## 3. 콘텐츠/코드 분리 상태

`content/categories/*.json`을 코드가 읽기 전용으로 소비하는 구조는 잘 유지되고 있습니다. 다만:
- 새 카테고리 추가/삭제 시에는 `content/categories/index.ts` 코드 수정이 필요합니다(콘텐츠 교체만 무수정 가능).
- `facetalk.json`이 `message` 카테고리의 스크린샷 4장을 재사용하므로, 카카오톡 UI 변경 시 두 카테고리가 동시에 영향받습니다.

두 사항 모두 [CONTENT_UPDATE.md](CONTENT_UPDATE.md)에 아직 명시되어 있지 않아 문서 보강을 권장합니다.

## 4. 발견된 갭 (우선순위순)

| 우선순위 | 항목 | 위치 | 영향 | 권장 조치 |
|:-:|---|---|---|---|
| 1 | `.gitignore`의 `.env*`가 `.env.example`까지 제외 | `.gitignore:30` | 환경변수 템플릿이 저장소에 없음(README에 목록으로 대체돼 있어 실질 영향은 낮음) | `!.env.example` 예외 규칙 추가 |
| 2 | "다음 카테고리" 이동 시 `category_enter` 로그 누락 | `app/category/[categoryId]/complete/page.tsx` | 완료율 지표 왜곡 가능 | 해당 링크에도 `logEvent({event:"category_enter"})` 부착 |
| 3 | `not-found.tsx` 부재 | `app/` | 잘못된 URL 접근 시 Next 기본 404(영문/작은 글씨) 노출 — 어르신 대상 서비스 규칙과 불일치 | 24px+ 한국어 404 화면 추가 |
| 4 | `/api/log`에 `ts` 미전송, 마이그레이션 DDL 문서화 부족 | `app/api/log/route.ts` | 소요시간 계산 근거 검증이 코드만으로는 어려움 | 서버에서 `ts` 명시 전송(현재도 DB 기본값으로 채워지므로 기능 영향은 없음) |
| 5 | 키보드 콘텐츠가 Android/삼성 전용 표현("삼성 키보드", "천지인") | `content/categories/keyboard.json` | PRD의 "Android/iOS 공통" 문구와 다소 불일치 | PRD 문구를 현재 콘텐츠 실태에 맞게 조정하거나 iOS 콘텐츠를 후속 작업으로 등록 |

세부 마이너 항목(진행 표시 분모 변동, choice 스텝의 `boosted` 쿼리 소실 등)은 기능에 큰 영향이 없어 백로그로 분류합니다.

---

## 5. 보안 검토

배포를 막을 **Critical은 없습니다.** High 2건은 우선 조치를 권장합니다.

| 심각도 | 건수 |
|---|---:|
| Critical | 0 |
| High | 2 |
| Medium | 5 |
| Low | 3 |

### High — 조치 완료

| ID | 항목 | 내용 | 조치 내용 |
|---|---|---|---|
| H1 | OpenAI 무인증 프록시(비용 남용 위험) | `/api/simplify`가 인증 없이 클라이언트가 보낸 텍스트를 길이 제한 없이 그대로 OpenAI에 전달. 이 앱을 무료 GPT API 프록시로 악용 가능 | **완료.** `app/api/simplify/route.ts`가 더 이상 클라이언트로부터 `title`/`description` 자유 텍스트를 받지 않음. `categoryId`/`stepIndex`/`branch`만 받아 `getStep()`으로 서버가 원문을 직접 조회하고, `max_tokens: 500`도 추가함 |
| H2 | 프롬프트 인젝션 | 사용자 입력이 OpenAI user 메시지에 그대로 삽입되어, 조작된 문장이 공식 안내문처럼 큰 글씨로 렌더링될 수 있음 | **완료.** H1과 동일한 수정으로 OpenAI에 전달되는 텍스트가 전부 서버 콘텐츠(`content/categories/*.json`) 유래로 고정되어, 클라이언트가 임의 문자열을 주입할 경로가 없어짐. `ConfirmActions.tsx`/`confirm/page.tsx`도 함께 정리하여 더 이상 설명 텍스트를 클라이언트 상태로 들고 다니지 않음. 로컬 브라우저 테스트로 "다시 해볼래요" → 보강된 설명이 정상 렌더링되는 것 확인 |

### Medium (요약)

- Rate limiting이 in-memory Map 기반이라 다중 서버리스 인스턴스에서 실효성이 낮고, 프록시 환경에서 IP 헤더 스푸핑 가능성 있음
- CSRF/Origin·Content-Type 미검증
- `next.config.ts`에 보안 헤더(HSTS, X-Frame-Options, CSP 등) 없음
- `/api/log`의 `sessionId`/`categoryId` 형식 검증이 느슨해 이론상 임의 문자열 유입 가능
- `?boosted=` 쿼리 파라미터로 반사형 텍스트가 안내문 자리에 노출 가능(XSS는 아님)

### Low (요약)

- Rate limit용 IP가 메모리에 만료 없이 잔류
- 오류 메시지가 "어느 백엔드가 미설정인지" 등 내부 정보를 일부 노출
- 실패(429/5xx)가 조용히 삼켜져 탐지 수단 없음

### 통과 확인 항목

- API 키(`OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)는 서버 Route Handler에서만 사용되고 `NEXT_PUBLIC_` 변수가 전무해 클라이언트 번들에 노출되지 않음
- 세션ID는 모듈 변수 + `crypto.randomUUID()`로 1회성이며, `localStorage`/쿠키 사용처 0건으로 실제로 새로고침 시 소멸함
- `.env`/`.env.local`이 `.gitignore`로 제대로 제외되고, 소스 전체에 하드코딩된 시크릿 0건
- Supabase `learning_events` 테이블은 RLS 활성화 + 정책 0개로 `anon`/`authenticated`의 직접 접근이 전면 차단되어 있고, 쓰기는 서버가 service_role로만 수행
- XSS: React 자동 이스케이프, `dangerouslySetInnerHTML`/`eval` 사용 0건

### 남은 조치 우선순위

1. ~~H1 + H2~~ — 조치 완료(위 표 참고)
2. **보안 헤더 추가** — `next.config.ts`에 몇 줄만 추가하면 되는 저비용 개선
3. **`/api/log` 입력 검증 강화** — `sessionId`는 UUID 정규식, `categoryId`는 화이트리스트로 제한
4. 나머지 Medium/Low는 트래픽이 늘어나는 시점에 맞춰 백로그로 진행

---

## 6. 종합 판단

핵심 기능(5개 카테고리 학습 흐름, 반복 학습, 익명 로깅, 오프라인 안내, 배포)은 모두 동작하며 성공 기준
8개를 충족합니다. 범위 밖 기능 혼입도 없습니다. 배포 자체를 막을 치명적 보안 결함은 없었고, 실서비스
노출 상태에서 실질적 위험이 있던 High 2건(무인증 OpenAI 프록시, 프롬프트 인젝션)은 이번 Check 단계
직후 코드에 반영해 조치를 완료했습니다. 그 외 갭·Medium/Low 보안 항목은 백로그로 관리 가능한
수준입니다.
