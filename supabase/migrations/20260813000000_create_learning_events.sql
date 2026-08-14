-- 학습 통계 로그 테이블 (PLAN.md 14번 작업)
-- 익명 이벤트만 저장한다. 이름, 전화번호, IP, User-Agent, 쿠키, 영구 기기 식별자는
-- 어떤 컬럼에도 저장하지 않는다. (CLAUDE.md 보안/개인정보 규칙, DESIGN.md 2절)
create table if not exists public.learning_events (
  id bigint generated always as identity primary key,
  -- category_enter / step_understood / step_retry / category_complete 중 하나
  event text not null check (
    event in ('category_enter', 'step_understood', 'step_retry', 'category_complete')
  ),
  -- 1회성 세션ID. 새로고침 시 사라지는 값으로, 로그 상관관계용으로만 쓴다(재식별 불가)
  session_id text not null,
  category_id text not null,
  -- 카테고리 진입/완료 이벤트에는 해당 없음
  step_index integer,
  -- step_retry 이벤트에서 같은 스텝을 몇 번째 반복하는지
  repeat_count integer,
  ts timestamptz not null default now()
);

create index if not exists learning_events_category_id_idx
  on public.learning_events (category_id);
create index if not exists learning_events_session_id_idx
  on public.learning_events (session_id);

-- 이 앱은 로그인이 없으므로, 쓰기는 반드시 서버(API Route)가
-- SUPABASE_SERVICE_ROLE_KEY로만 수행한다. RLS를 켜고 별도 정책을 추가하지
-- 않으면 anon/authenticated 역할의 클라이언트 직접 접근은 모두 막힌다.
alter table public.learning_events enable row level security;
