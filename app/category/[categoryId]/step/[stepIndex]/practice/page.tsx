import { notFound } from "next/navigation";
import Link from "next/link";
import { getStep } from "@/content/categories";
import { buildStepQuery } from "@/lib/step-query";

// 실습 화면: 실제 조작을 흉내 낸 간단한 모형 화면을 보여주고
// 사용자가 따라해 본 뒤 [실습 완료]를 누르면 이해 확인 화면으로 이동합니다. (DESIGN.md 1절)
//
// 스텝에 choice가 있으면(예: "자판 종류 고르기") 안내 문구 대신 실제로 고를 수 있는
// 선택지 버튼을 보여줍니다. 고른 값은 URL 쿼리로 이후 화면까지 계속 전달됩니다.
//
// boosted(더 쉬운 설명)는 이 화면에서 직접 쓰이진 않지만, 확인 화면에서 다시
// "다시 해볼래요"를 눌렀을 때 원래 설명이 아닌 지금 보고 있는 보강된 설명을
// 기준으로 더 쉽게 만들 수 있도록 URL에 그대로 실어 옮깁니다.
interface PracticePageProps {
  params: Promise<{ categoryId: string; stepIndex: string }>;
  searchParams: Promise<{ type?: string; boosted?: string; retry?: string }>;
}

export default async function PracticePage({
  params,
  searchParams,
}: PracticePageProps) {
  const { categoryId, stepIndex } = await params;
  const { type, boosted, retry } = await searchParams;
  const resolved = getStep(categoryId, stepIndex, type);

  if (!resolved) {
    notFound();
  }

  const { step, index, category } = resolved;
  const choice = step.choice;

  if (choice) {
    return (
      <main className="step-screen">
        <h1 className="step-title">원하는 것을 눌러 골라보세요</h1>
        <div className="confirm-actions">
          {choice.options.map((option) => (
            <Link
              key={option.value}
              href={`/category/${category.id}/step/${index}/confirm?${choice.paramName}=${encodeURIComponent(option.value)}`}
              className="btn btn-primary"
            >
              {option.label}
            </Link>
          ))}
        </div>
      </main>
    );
  }

  const confirmQuery = buildStepQuery({ type, boosted, retry });

  return (
    <main className="step-screen">
      <h1 className="step-title">화면에서 그대로 따라해보세요</h1>
      <div className="practice-mock" role="img" aria-label={step.practiceInstruction}>
        <p className="practice-mock-text">{step.practiceInstruction}</p>
      </div>
      <Link
        href={`/category/${category.id}/step/${index}/confirm${confirmQuery}`}
        className="btn btn-primary"
      >
        실습 완료
      </Link>
    </main>
  );
}
