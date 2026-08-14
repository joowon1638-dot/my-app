"use client";

import Link from "next/link";
import { categories } from "@/content/categories";
import { logEvent } from "@/lib/log-event";
import { markEnteredFromHome } from "@/lib/app-entry";

// 홈 화면: 배우고 싶은 카테고리를 아이콘 버튼으로 골라 들어가는 시작 화면입니다.
// 카테고리를 고르면 "카테고리 진입" 로그를 보내고, 그 카테고리의 첫 번째
// 스텝(단계별 안내 화면)으로 이동합니다. (PLAN.md 14번 작업)
// markEnteredFromHome()은 "홈을 거쳐서 들어왔다"는 표시를 남겨, 카테고리
// 화면에서 새로고침하면 홈으로 돌아가게 하는 가드(app/category/[categoryId]/layout.tsx)를
// 통과시켜준다. (PLAN.md 16번 QA에서 발견해 추가)
export default function Home() {
  // CLAUDE.md 규칙: 카테고리 버튼은 최대 6개까지만 보여준다
  const homeCategories = categories.slice(0, 6);

  return (
    <main className="home">
      <h1 className="home-title">스마트폰 사용법 안내</h1>
      <p className="home-subtitle">배우고 싶은 것을 골라주세요</p>
      <div className="category-grid">
        {homeCategories.map((category) => (
          <Link
            key={category.id}
            href={`/category/${category.id}/step/0`}
            className="category-button"
            onClick={() => {
              markEnteredFromHome();
              logEvent({ event: "category_enter", categoryId: category.id });
            }}
          >
            <span className="category-icon" aria-hidden="true">
              {category.icon}
            </span>
            <span className="category-label">{category.title}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
