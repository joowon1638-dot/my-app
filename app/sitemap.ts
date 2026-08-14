import type { MetadataRoute } from "next";

// 학습 진행 상황을 저장하지 않고 항상 홈 화면부터 시작하는 앱 구조상(CLAUDE.md 규칙),
// 카테고리·스텝 URL을 직접 열어도 홈으로 돌아간다. 그래서 검색엔진에는 홈 화면 하나만
// 알려준다 — 다른 URL을 등록하면 검색 결과가 실제 동작과 달라 사용자가 혼란스러울 수 있다.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://my-app-wheat-nine-27.vercel.app",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
