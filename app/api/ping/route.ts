import { NextResponse } from "next/server";

// 연결 끊김 안내 화면의 [다시 시도] 버튼이 실제로 인터넷(과 이 서버)에 다시
// 닿는지 확인할 때 부르는 아주 가벼운 확인용 엔드포인트입니다. (PLAN.md 15번 작업)
export async function GET() {
  return NextResponse.json({ ok: true });
}
