"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { hasEnteredFromHome } from "@/lib/app-entry";

// 카테고리 화면(안내/실습/확인/실수 되돌리기/완료) 공통 가드.
// 홈 화면을 거치지 않고 여기로 들어왔다면 — 새로고침, 딥링크로 바로 진입 등 —
// 학습 진행 상황을 저장하지 않는다는 규칙대로 홈 화면부터 다시 시작하게 한다.
// (PLAN.md 16번 QA에서 "새로고침하면 홈으로 돌아간다"가 안 지켜지는 것을 발견해 추가)
export default function CategoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    if (!hasEnteredFromHome()) {
      router.replace("/");
    }
  }, [router]);

  return <>{children}</>;
}
