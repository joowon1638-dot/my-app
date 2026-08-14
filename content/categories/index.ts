// 카테고리 콘텐츠 JSON 파일을 모아 앱 전체에서 쓸 수 있는 배열로 만듭니다.
// 홈 화면 버튼에 보여줄 순서 그대로 나열합니다. (최대 6개 규칙, 지금은 5개)
import type { Category, CategoryStep, StepBranch } from "../types";
import keyboard from "./keyboard.json";
import phone from "./phone.json";
import message from "./message.json";
import camera from "./camera.json";
import facetalk from "./facetalk.json";

export const categories: Category[] = [
  keyboard satisfies Category,
  phone satisfies Category,
  message satisfies Category,
  camera satisfies Category,
  facetalk satisfies Category,
];

export function getCategoryById(id: string): Category | undefined {
  return categories.find((category) => category.id === id);
}

/**
 * 이 카테고리에서 실제로 보여줄 스텝 목록을 계산한다.
 * requiresBranch가 없는 스텝(공통)은 항상 포함하고,
 * requiresBranch가 branch 값과 같은 스텝만 포함한다.
 * (예: 자판 카테고리에서 branch="cheonjiin"이면 쿼티 전용 스텝은 빠진다)
 */
export function getVisibleSteps(
  category: Category,
  branch: StepBranch | undefined,
): CategoryStep[] {
  return category.steps.filter(
    (step) => !step.requiresBranch || step.requiresBranch === branch,
  );
}

export interface ResolvedStep {
  category: Category;
  step: CategoryStep;
  /** getVisibleSteps(category, branch) 결과 안에서의 위치 */
  index: number;
  /** 이 스텝 목록을 계산할 때 쓴 branch 값 */
  branch: StepBranch | undefined;
  visibleSteps: CategoryStep[];
}

/** URL의 categoryId/stepIndex 문자열로 스텝을 찾는다. 존재하지 않으면 null. */
export function getStep(
  categoryId: string,
  stepIndex: string,
  branch?: StepBranch,
): ResolvedStep | null {
  const category = getCategoryById(categoryId);
  const index = Number(stepIndex);

  if (!category || !Number.isInteger(index) || index < 0) {
    return null;
  }

  const visibleSteps = getVisibleSteps(category, branch);
  if (index >= visibleSteps.length) {
    return null;
  }

  return { category, step: visibleSteps[index], index, branch, visibleSteps };
}
