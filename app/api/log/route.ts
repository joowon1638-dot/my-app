import { NextRequest, NextResponse } from "next/server";

// 학습 통계 로그(익명 이벤트)를 Supabase에 저장하는 서버 전용 API입니다.
// (DESIGN.md 2절 로그 이벤트 스키마, CLAUDE.md 보안/개인정보 규칙)
// 이름, 전화번호, IP, User-Agent, 쿠키, 영구 기기 식별자는 어떤 필드에도 담지 않습니다.
// 로그인이 없는 공개 엔드포인트라서 /api/simplify와 같은 방식으로 짧은 시간 동안의
// 요청 수를 서버 메모리에서만 세는 간단한 상한을 둡니다. (DESIGN.md 4절)
const VALID_EVENTS = [
  "category_enter",
  "step_understood",
  "step_retry",
  "category_complete",
] as const;
type ValidEvent = (typeof VALID_EVENTS)[number];

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 60;
const requestTimestampsByClient = new Map<string, number[]>();

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const recent = (requestTimestampsByClient.get(clientKey) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS,
  );
  recent.push(now);
  requestTimestampsByClient.set(clientKey, recent);
  return recent.length > RATE_LIMIT_MAX_REQUESTS;
}

function isValidEvent(value: unknown): value is ValidEvent {
  return typeof value === "string" && (VALID_EVENTS as readonly string[]).includes(value);
}

export async function POST(request: NextRequest) {
  const clientKey =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (isRateLimited(clientKey)) {
    return NextResponse.json({ error: "너무 많은 요청이에요." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const event = body?.event;
  const sessionId = typeof body?.sessionId === "string" ? body.sessionId : "";
  const categoryId = typeof body?.categoryId === "string" ? body.categoryId : "";
  const stepIndex = typeof body?.stepIndex === "number" ? body.stepIndex : null;
  const repeatCount = typeof body?.repeatCount === "number" ? body.repeatCount : null;

  if (!isValidEvent(event) || !sessionId || !categoryId) {
    return NextResponse.json({ error: "잘못된 요청이에요." }, { status: 400 });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: "서버에 Supabase 설정이 없어요." },
      { status: 500 },
    );
  }

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/learning_events`, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        event,
        session_id: sessionId,
        category_id: categoryId,
        step_index: stepIndex,
        repeat_count: repeatCount,
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ error: "로그 저장에 실패했어요." }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "로그 저장에 실패했어요." }, { status: 504 });
  }
}
