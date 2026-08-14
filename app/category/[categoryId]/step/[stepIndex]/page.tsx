import { notFound } from "next/navigation";
import Link from "next/link";
import { getStep } from "@/content/categories";
import { buildStepQuery } from "@/lib/step-query";

// 단계별 안내 화면: 스텝 1개 = 화면 1개. 진행 표시 + 스크린샷 + 큰 글씨 설명 +
// [실습해보기] 버튼을 보여줍니다. (DESIGN.md 1절)
// [실습해보기]를 누르면 같은 스텝의 실습 화면으로 이동합니다.
//
// searchParams:
// - type: 자판 카테고리처럼 사용자가 고른 선택(천지인/쿼티 등)에 따라 보여줄 스텝이
//   달라지는 카테고리에서 씁니다. 값이 있으면 이후 링크에도 계속 붙여서 같은 선택이
//   끝까지 이어지게 합니다.
// - boosted: "다시 해볼래요"로 OpenAI가 만든 더 쉬운 설명이 있으면, 원래 설명 대신
//   이 값을 보여줍니다. (PLAN.md 11번 작업 — 반복 학습 루프)
interface StepPageProps {
  params: Promise<{ categoryId: string; stepIndex: string }>;
  searchParams: Promise<{ type?: string; boosted?: string; retry?: string }>;
}

export default async function StepPage({ params, searchParams }: StepPageProps) {
  const { categoryId, stepIndex } = await params;
  const { type, boosted, retry } = await searchParams;
  const resolved = getStep(categoryId, stepIndex, type);

  if (!resolved) {
    notFound();
  }

  const { step, index, category, visibleSteps } = resolved;
  const total = visibleSteps.length;
  const description = boosted ?? step.description;
  const practiceQuery = buildStepQuery({ type, boosted, retry });

  return (
    <main className="step-screen">
      <p className="step-progress">
        {index + 1}/{total} 단계
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- 안내 그림은 SVG 플레이스홀더라 next/image 최적화가 필요 없음 */}
      <img
        src={step.image.src}
        alt={step.image.alt}
        className="step-image"
      />
      <h1 className="step-title">{step.title}</h1>
      <p className="step-description">{description}</p>
      <Link
        href={`/category/${category.id}/step/${index}/practice${practiceQuery}`}
        className="btn btn-primary"
      >
        실습해보기
      </Link>
    </main>
  );
}
