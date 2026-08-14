# 스마트폰 사용법 안내 앱

스마트폰을 처음 쓰는 어르신을 위해, **자판 입력·전화 걸기·카카오톡 문자·사진 찍기·카카오톡 페이스톡** 같은
일상 기능을 큰 글씨와 스크린샷으로 한 화면에 한 동작씩 차근차근 알려주는 모바일 웹 사용법 안내 앱입니다.

실습 후 "이해했어요 / 다시 해볼래요"로 이해 여부를 확인하고, "다시 해볼래요"를 고르면 OpenAI API로
더 쉬운 설명을 만들어 반복 학습할 수 있습니다. 회원가입 없이 홈 화면에서 바로 시작할 수 있습니다.

## 기술 스택

- **Next.js** (App Router) — 화면과 서버 API를 한 프로젝트에서 처리
- **OpenAI API** — "다시 해볼래요" 선택 시 더 쉬운 설명 생성 (서버 전용)
- **Supabase** — 학습 통계 로그(익명 이벤트) 저장 (서버 전용)
- **Vercel** — 배포

## 프로젝트 문서

- [PRD.md](PRD.md) — 기획서
- [PLAN.md](PLAN.md) — 구현 계획과 성공 기준
- [DESIGN.md](DESIGN.md) — 화면 구성·데이터 흐름·기술 선택
- [CLAUDE.md](CLAUDE.md) — 이 프로젝트의 AI 작업 규칙
- [CONTENT_UPDATE.md](CONTENT_UPDATE.md) — 카카오톡 등 외부 앱 UI가 바뀌었을 때 콘텐츠 갱신 절차

## 로컬 실행

```bash
npm install
npm run dev
```

`.env`에 아래 값이 필요합니다 (모두 서버 전용, 커밋하지 않음):

```
OPENAI_API_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

## 범위 밖 (만들지 않는 것)

회원가입/로그인, 다른 사람과의 채팅, 결제, 다국어, 음성 챗봇, 학습 진행 상황 저장. 자세한 내용은
[CLAUDE.md](CLAUDE.md)를 참고하세요.
