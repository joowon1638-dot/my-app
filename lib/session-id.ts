// 1회성 세션ID. 로그 상관관계(같은 사람의 진입~완료를 하나로 묶어 완료율을 계산)
// 용도로만 쓰고, 개인을 다시 식별하는 데 쓰지 않는다. 어디에도 저장하지 않으며
// 브라우저 메모리(모듈 변수)에만 있어 새로고침하면 사라지고 새로 만들어진다.
// (CLAUDE.md "학습 진행 상황은 저장하지 않는다" 규칙 — 이 값 자체는 진행 상황이 아니라
// 익명 로그를 묶는 상관관계 키일 뿐이다)
let sessionId: string | null = null;

export function getSessionId(): string {
  if (!sessionId) {
    sessionId = crypto.randomUUID();
  }
  return sessionId;
}
