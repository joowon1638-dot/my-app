import { getSessionId } from "./session-id";

// 학습 통계 로그(익명 이벤트) 4종. (DESIGN.md 2절 로그 이벤트 스키마)
export type LearningEvent =
  | "category_enter"
  | "step_understood"
  | "step_retry"
  | "category_complete";

interface LogEventParams {
  event: LearningEvent;
  categoryId: string;
  /** 카테고리 진입/완료 이벤트에는 해당 없음 */
  stepIndex?: number;
  /** step_retry 이벤트에서 같은 스텝을 몇 번째 반복하는지 */
  repeatCount?: number;
}

/**
 * 학습 통계 로그를 서버(/api/log)로 보낸다. 화면 흐름을 막지 않도록 결과를
 * 기다리지 않고, 실패해도 조용히 무시한다(사용자에게 오류를 보여주지 않음).
 */
export function logEvent(params: LogEventParams): void {
  try {
    fetch("/api/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...params, sessionId: getSessionId() }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // 로그 전송 실패는 학습 흐름에 영향을 주지 않는다
  }
}
