// 단계별 화면(안내/실습/확인) 사이를 이동할 때 URL에 함께 실어 보내는 값들.
// - type: 자판 카테고리처럼 사용자가 고른 선택(천지인/쿼티 등)을 다음 스텝까지 계속 전달
// - boosted: "다시 해볼래요"로 만든 더 쉬운 설명. 같은 스텝 안에서만 유지되고
//   (안내→실습→확인 반복), 다음 스텝으로 넘어가면 원래 설명으로 되돌아간다.
// - retry: 같은 스텝을 몇 번째 반복하는지(학습 통계 로그의 repeatCount로 씀).
//   boosted와 마찬가지로 같은 스텝 안에서만 유지된다.
export interface StepQueryParams {
  type?: string;
  boosted?: string;
  retry?: string;
}

/** 비어있지 않은 값만 담아 "?a=1&b=2" 형태의 쿼리 문자열을 만든다. 값이 없으면 빈 문자열. */
export function buildStepQuery(params: StepQueryParams): string {
  const search = new URLSearchParams();
  if (params.type) search.set("type", params.type);
  if (params.boosted) search.set("boosted", params.boosted);
  if (params.retry) search.set("retry", params.retry);
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}
