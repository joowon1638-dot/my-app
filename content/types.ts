// 카테고리·스텝 콘텐츠 데이터 구조 정의 (PLAN.md 4번 작업)
//
// 실제 콘텐츠(설명 문구, 스크린샷 경로, 대체 텍스트 등)는 이 타입을 따르는
// JSON 파일(content/categories/*.json)로 관리합니다. 카카오톡 등 외부 앱 UI가
// 바뀌면 코드를 고치지 않고 이 데이터 파일과 public/ 아래 스크린샷 이미지만
// 교체하면 됩니다. (CLAUDE.md "콘텐츠와 코드를 분리해서 관리" 규칙)

/** 스텝에 들어가는 스크린샷/그림 1장 */
export interface StepImage {
  /** public/ 폴더 기준 이미지 경로 (예: "/screenshots/keyboard/step-1.png") */
  src: string;
  /** 이미지가 늦게 뜨거나 깨졌을 때도 어떤 화면인지 알 수 있는 대체 텍스트 */
  alt: string;
}

/**
 * 스텝 하나를 실제로 보여줄지 결정하는 조건.
 * 값이 없으면 모든 사용자에게 공통으로 보여준다.
 * 값이 있으면, 사용자가 그 값을 고른 경우에만 보여준다.
 * (자판 카테고리처럼 "천지인을 골랐는지 쿼티를 골랐는지"에 따라
 * 배워야 하는 내용이 달라지는 경우에 쓴다)
 */
export type StepBranch = string;

/** 실습 화면에서 안내문구 대신 실제 선택지를 보여주는 스텝(예: 자판 종류 고르기) */
export interface StepChoice {
  /** 고른 값을 담아 다음 화면들로 전달할 때 쓰는 URL 쿼리 파라미터 이름 */
  paramName: string;
  /** 실습 화면에 나란히 보여줄 선택지 버튼들 */
  options: { value: StepBranch; label: string }[];
}

/** 일반 스텝: [안내] → [실습] → [이해 확인] 순서를 따르는 한 화면 = 한 동작 */
export interface CategoryStep {
  /** 카테고리 안에서 고유한 스텝 식별자 (예: "type-letter") */
  id: string;
  /** 스텝 제목 (진행 표시 "2/5 단계" 등에 사용) */
  title: string;
  /** 큰 글씨로 보여줄 설명 (화면에서 24px 이상으로 렌더링) */
  description: string;
  /** 안내 화면에 보여줄 스크린샷 1장 이상 (지금은 카테고리당 1장 구조) */
  image: StepImage;
  /** 실습 화면에서 "화면에서 그대로 따라해보세요" 아래에 보여줄 안내 문구 */
  practiceInstruction: string;
  /** 이 값이 있으면, 사용자가 이전에 고른 값이 이것과 같을 때만 이 스텝을 보여준다 */
  requiresBranch?: StepBranch;
  /** 이 스텝이 실습 화면에서 실제 선택을 받는 경우에만 설정 */
  choice?: StepChoice;
}

/**
 * 카테고리 마지막에 오는 실수 되돌리기 스텝.
 * 일반 스텝과 같은 형식(스크린샷+24px+이해 확인)이지만 실습 화면과
 * "다시 해볼래요" 반복 학습 루프는 없고 [이해했어요] 버튼만 있다.
 */
export interface MistakeRecoveryStep {
  title: string;
  description: string;
  image: StepImage;
}

/** 홈 화면 카테고리 버튼 1개 + 그 안의 스텝 목록 */
export interface Category {
  /** 카테고리 식별자 (라우팅 등에 사용, 예: "keyboard") */
  id: string;
  /** 홈 화면 버튼에 보여줄 이름 */
  title: string;
  /** 홈 화면 버튼 아이콘 (이모지 또는 아이콘 이미지 경로) */
  icon: string;
  /** 순서대로 진행하는 일반 스텝 목록 */
  steps: CategoryStep[];
  /** 카테고리 마지막 실수 되돌리기 스텝 */
  mistakeRecoveryStep: MistakeRecoveryStep;
}
