// 홈 화면을 거쳐서 들어왔는지 표시하는 브라우저 메모리 전용 플래그.
// 어디에도 저장하지 않으므로 새로고침하거나 딥링크로 바로 들어오면 항상 false로
// 시작한다 — 이걸로 "새로고침하면 홈 화면부터 다시 시작"(CLAUDE.md/DESIGN.md 규칙)을
// URL 기반 라우팅에서도 지킨다.
let enteredFromHome = false;

export function markEnteredFromHome() {
  enteredFromHome = true;
}

export function hasEnteredFromHome(): boolean {
  return enteredFromHome;
}
