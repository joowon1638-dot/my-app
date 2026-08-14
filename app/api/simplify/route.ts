import { NextRequest, NextResponse } from "next/server";
import { getStep } from "@/content/categories";

// "다시 해볼래요" 선택 시 OpenAI API로 더 쉬운 설명을 만들어주는 서버 전용 API입니다.
// 브라우저에 OPENAI_API_KEY를 노출하지 않기 위해 반드시 여기(서버)에서만 호출합니다.
// 클라이언트는 어떤 스텝인지(categoryId/stepIndex/branch)만 알려주고, 원래 설명은
// 서버가 content/categories에서 직접 조회합니다. 클라이언트가 임의 텍스트를 보낼 수
// 있는 통로를 없애서, 이 앱을 무료 OpenAI 프록시로 악용하거나 프롬프트 인젝션으로
// 조작된 문구를 공식 안내문처럼 보여주는 것을 막습니다. (보안 검토 H1/H2 조치)
// 로그인이 없는 공개 엔드포인트라서 비용 폭탄을 막기 위해, 짧은 시간 동안의 요청 수를
// 서버 메모리에서만 세는 간단한 상한을 둡니다. (DESIGN.md 4절)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;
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

const OPENAI_TIMEOUT_MS = 10_000;
// 매 반복마다 설명을 점점 더 쉽게 만들라고 프롬프트에 알려주기 위한 값이라
// 상한이 없으면 의미가 없어져서, 안전하게 잘라낼 상한만 둔다.
const MAX_RETRY_COUNT = 50;

export async function POST(request: NextRequest) {
  const clientKey =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (isRateLimited(clientKey)) {
    return NextResponse.json(
      { error: "요청이 너무 많아요. 잠시 후 다시 시도해 주세요." },
      { status: 429 },
    );
  }

  const body = await request.json().catch(() => null);
  const categoryId = typeof body?.categoryId === "string" ? body.categoryId : "";
  const stepIndex =
    typeof body?.stepIndex === "number" || typeof body?.stepIndex === "string"
      ? String(body.stepIndex)
      : "";
  const branch = typeof body?.branch === "string" ? body.branch : undefined;
  const retryCount =
    Number.isInteger(body?.retryCount) && body.retryCount >= 0
      ? Math.min(body.retryCount, MAX_RETRY_COUNT)
      : 0;

  const resolved = getStep(categoryId, stepIndex, branch);
  if (!resolved) {
    return NextResponse.json(
      { error: "스텝 정보를 찾을 수 없어요." },
      { status: 400 },
    );
  }

  const { step } = resolved;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "서버에 OpenAI 설정이 없어요." },
      { status: 500 },
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), OPENAI_TIMEOUT_MS);

  try {
    const openaiResponse = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.5,
          max_tokens: 500,
          messages: [
            {
              role: "system",
              content:
                "너는 스마트폰을 처음 쓰는 어르신에게 사용법을 알려주는 친절한 선생님이야. " +
                `지금은 이 스텝을 ${retryCount + 1}번째로 다시 설명하는 거야. ` +
                "반복할수록 이전 설명보다 훨씬 더 쉽고 자세하게, 일상생활 비유를 들어가며 " +
                "짧은 문장으로 나눠서, 한국어 존댓말로 다시 써줘. " +
                "전문 용어나 영어 표현은 쓰지 말고, 손가락으로 실제로 어디를 어떻게 누르는지 " +
                "구체적으로 알려줘. 결과는 설명 문장만 출력해.",
            },
            {
              role: "user",
              content: `스텝 제목: ${step.title}\n원래 설명: ${step.description}`,
            },
          ],
        }),
        signal: controller.signal,
      },
    );

    if (!openaiResponse.ok) {
      return NextResponse.json(
        { error: "쉬운 설명을 만들지 못했어요." },
        { status: 502 },
      );
    }

    const data = await openaiResponse.json();
    const simplifiedDescription: string | undefined =
      data?.choices?.[0]?.message?.content?.trim();

    if (!simplifiedDescription) {
      return NextResponse.json(
        { error: "쉬운 설명을 만들지 못했어요." },
        { status: 502 },
      );
    }

    return NextResponse.json({ description: simplifiedDescription });
  } catch {
    return NextResponse.json(
      { error: "쉬운 설명을 만드는 데 시간이 너무 오래 걸렸어요." },
      { status: 504 },
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
