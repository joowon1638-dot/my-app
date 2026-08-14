import { notFound } from "next/navigation";
import Link from "next/link";
import { categories, getCategoryById } from "@/content/categories";

// 카테고리 완료 화면: 실수 되돌리기 스텝까지 마치면 보여줍니다. (DESIGN.md 1절)
// 다음 카테고리가 있으면 [다음 카테고리]와 [홈으로]를, 마지막 카테고리면
// [홈으로]만 보여줍니다.
interface CompletePageProps {
  params: Promise<{ categoryId: string }>;
}

export default async function CompletePage({ params }: CompletePageProps) {
  const { categoryId } = await params;
  const category = getCategoryById(categoryId);

  if (!category) {
    notFound();
  }

  const currentIndex = categories.findIndex((c) => c.id === category.id);
  const nextCategory = categories[currentIndex + 1];

  return (
    <main className="step-screen">
      <span className="complete-icon" aria-hidden="true">
        🎉
      </span>
      <h1 className="step-title">{category.title} 카테고리를 다 배웠어요!</h1>
      <div className="confirm-actions">
        {nextCategory && (
          <Link
            href={`/category/${nextCategory.id}/step/0`}
            className="btn btn-primary"
          >
            다음 카테고리
          </Link>
        )}
        <Link href="/" className="btn btn-accent">
          홈으로
        </Link>
      </div>
    </main>
  );
}
