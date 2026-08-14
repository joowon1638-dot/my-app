"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { buildStepQuery, type StepQueryParams } from "@/lib/step-query";
import { logEvent } from "@/lib/log-event";

// 이해 확인 화면의 버튼 영역. [다시 해볼래요]는 OpenAI API(/api/simplify)를 호출해
// 더 쉬운 설명을 만들고, 로딩/실패 상태를 보여줍니다. (DESIGN.md 2·4절)
// 성공하면 안내 화면(단계별 안내)으로 돌아가 보강된 설명을 보여주고, 사용자는
// 다시 실습→확인 순서를 거칩니다. 반복 횟수 제한은 없습니다. (PLAN.md 11번 작업)
// 두 버튼 모두 학습 통계 로그(step_understood / step_retry)를 함께 보냅니다. (PLAN.md 14번 작업)
// /api/simplify에는 원래 설명 텍스트를 직접 보내지 않고 categoryId/stepIndex/branch만
// 보낸다. 원문은 서버가 content/categories에서 직접 조회한다(보안 검토 H1/H2 조치).
interface ConfirmActionsProps {
  categoryId: string;
  stepIndex: number;
  /** 자판 카테고리처럼 선택에 따라 스텝이 갈리는 경우의 선택 값(예: "cheonjiin") */
  branch: string | undefined;
  /** 지금까지 이 스텝에서 "다시 해볼래요"를 몇 번 눌렀는지 */
  retryCount: number;
  /** 보강된 설명과 함께 돌아갈 단계별 안내 화면 경로 (쿼리 문자열 제외) */
  stepGuideHref: string;
  /** stepGuideHref에 함께 실어 보낼 기존 쿼리 값(예: type) */
  query: StepQueryParams;
  /** 다음 스텝(또는 실수 되돌리기 스텝) 경로 */
  nextStepHref: string;
}

type RetryStatus = "idle" | "loading" | "error";

export default function ConfirmActions({
  categoryId,
  stepIndex,
  branch,
  retryCount,
  stepGuideHref,
  query,
  nextStepHref,
}: ConfirmActionsProps) {
  const router = useRouter();
  const [status, setStatus] = useState<RetryStatus>("idle");

  async function handleRetry() {
    setStatus("loading");
    const nextRetryCount = retryCount + 1;
    logEvent({
      event: "step_retry",
      categoryId,
      stepIndex,
      repeatCount: nextRetryCount,
    });
    try {
      const response = await fetch("/api/simplify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryId,
          stepIndex,
          branch,
          retryCount: nextRetryCount,
        }),
      });

      if (!response.ok) {
        throw new Error("요청 실패");
      }

      const data = await response.json();
      const boostedQuery = buildStepQuery({
        ...query,
        boosted: data.description,
        retry: String(nextRetryCount),
      });
      router.push(`${stepGuideHref}${boostedQuery}`);
      // 화면 전환이 끝날 때까지는 로딩 상태를 유지해 버튼이 다시 눌리지 않게 함
    } catch {
      setStatus("error");
    }
  }

  function handleUnderstood() {
    logEvent({ event: "step_understood", categoryId, stepIndex });
  }

  return (
    <>
      <div className="confirm-actions">
        <Link href={nextStepHref} className="btn btn-primary" onClick={handleUnderstood}>
          이해했어요
        </Link>
        <button
          type="button"
          className="btn btn-accent"
          onClick={handleRetry}
          disabled={status === "loading"}
        >
          다시 해볼래요
        </button>
      </div>

      {status === "loading" && (
        <p className="retry-status">
          쉬운 설명을 만들고 있어요, 잠시만 기다려 주세요
        </p>
      )}

      {status === "error" && (
        <div className="retry-status">
          <p>쉬운 설명을 만들지 못했어요.</p>
          <button type="button" className="btn btn-primary" onClick={handleRetry}>
            다시 시도
          </button>
        </div>
      )}
    </>
  );
}
