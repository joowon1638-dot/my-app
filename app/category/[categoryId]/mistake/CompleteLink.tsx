"use client";

import Link from "next/link";
import { logEvent } from "@/lib/log-event";

// 실수 되돌리기 스텝의 [이해했어요] 버튼. 누르면 "카테고리 완료" 로그를 보낸다. (PLAN.md 14번 작업)
interface CompleteLinkProps {
  categoryId: string;
  href: string;
}

export default function CompleteLink({ categoryId, href }: CompleteLinkProps) {
  return (
    <Link
      href={href}
      className="btn btn-primary"
      onClick={() => logEvent({ event: "category_complete", categoryId })}
    >
      이해했어요
    </Link>
  );
}
