import { notFound } from "next/navigation";
import { getCategoryById } from "@/content/categories";
import CompleteLink from "./CompleteLink";

// 실수 되돌리기 스텝: 카테고리의 마지막 스텝을 통과하면 보여줍니다. (DESIGN.md 1절)
// 일반 스텝과 같은 형식(스크린샷+24px 설명)이지만, 실습 화면과 "다시 해볼래요"
// 반복 학습 루프는 없고 [이해했어요] 버튼만 있습니다.
interface MistakePageProps {
  params: Promise<{ categoryId: string }>;
}

export default async function MistakePage({ params }: MistakePageProps) {
  const { categoryId } = await params;
  const category = getCategoryById(categoryId);

  if (!category) {
    notFound();
  }

  const { mistakeRecoveryStep } = category;

  return (
    <main className="step-screen">
      <p className="step-progress">자주 하는 실수</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- 안내 그림은 SVG 플레이스홀더라 next/image 최적화가 필요 없음 */}
      <img
        src={mistakeRecoveryStep.image.src}
        alt={mistakeRecoveryStep.image.alt}
        className="step-image"
      />
      <h1 className="step-title">{mistakeRecoveryStep.title}</h1>
      <p className="step-description">{mistakeRecoveryStep.description}</p>
      <CompleteLink
        categoryId={category.id}
        href={`/category/${category.id}/complete`}
      />
    </main>
  );
}
