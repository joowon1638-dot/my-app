import { notFound } from "next/navigation";
import { getStep } from "@/content/categories";
import { buildStepQuery } from "@/lib/step-query";
import ConfirmActions from "./ConfirmActions";

// 이해 확인 화면: 실습을 마친 뒤 이해했는지 확인합니다. (DESIGN.md 1절)
// [이해했어요] → "이해했어요" 로그 전송 후, 다음 스텝이 있으면 그 스텝으로 이동합니다.
//   (boosted·retry는 다음 스텝으로 넘기지 않습니다 — 보강된 설명은 지금 스텝에만 해당하기 때문입니다)
//   다음 스텝이 없으면(카테고리의 마지막 스텝) 실수 되돌리기 스텝으로 이동합니다. (PLAN.md 13번 작업)
// [다시 해볼래요] → "다시 해볼래요" 로그 전송 + OpenAI API로 더 쉬운 설명을 만들고,
//   성공하면 안내 화면부터 다시(안내→실습→확인) 보여줍니다. 반복 횟수 제한은 없습니다.
//   (PLAN.md 11·14번 작업)
interface ConfirmPageProps {
  params: Promise<{ categoryId: string; stepIndex: string }>;
  searchParams: Promise<{ type?: string; boosted?: string; retry?: string }>;
}

export default async function ConfirmPage({
  params,
  searchParams,
}: ConfirmPageProps) {
  const { categoryId, stepIndex } = await params;
  const { type, boosted, retry } = await searchParams;
  const resolved = getStep(categoryId, stepIndex, type);

  if (!resolved) {
    notFound();
  }

  const { category, step, index, visibleSteps } = resolved;
  const nextIndex = index + 1;
  const hasNextStep = nextIndex < visibleSteps.length;
  const nextQuery = buildStepQuery({ type });
  // 지금 화면에 보여줄 설명: 보강된 설명이 있으면 그것을, 없으면 원래 설명을 기준으로
  // "다시 해볼래요"를 누르면 이 설명을 더 쉽게 만든다(반복할수록 계속 쉬워짐).
  const description = boosted ?? step.description;
  const retryCount = retry ? Number(retry) : 0;

  return (
    <main className="step-screen">
      <h1 className="step-title">이 동작이 이해되셨나요?</h1>
      {/* 그림을 계속 보여줘서, 설명을 읽거나 "다시 해볼래요" 결과를 볼 때
          안내 화면으로 돌아가지 않아도 되게 함 */}
      {/* eslint-disable-next-line @next/next/no-img-element -- 안내 그림은 SVG 플레이스홀더라 next/image 최적화가 필요 없음 */}
      <img src={step.image.src} alt={step.image.alt} className="step-image" />
      <ConfirmActions
        title={step.title}
        description={description}
        categoryId={category.id}
        stepIndex={index}
        retryCount={retryCount}
        stepGuideHref={`/category/${category.id}/step/${index}`}
        query={{ type }}
        nextStepHref={
          hasNextStep
            ? `/category/${category.id}/step/${nextIndex}${nextQuery}`
            : `/category/${category.id}/mistake`
        }
      />
    </main>
  );
}
