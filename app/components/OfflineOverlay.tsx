"use client";

import { useState, useSyncExternalStore } from "react";

// 인터넷 연결이 끊기면 어느 화면에서든 이 화면으로 덮어씌웁니다. (DESIGN.md 1·2·4절)
// - 브라우저의 online/offline 이벤트로 자동으로 뜨고 사라집니다.
//   (navigator.onLine 값을 useSyncExternalStore로 구독 — 외부 브라우저 상태를
//   구독하는 정석적인 방법이라, effect 안에서 직접 setState하지 않아도 된다)
// - [다시 시도]는 실제로 서버에 닿는지 가벼운 요청(/api/ping)으로 한 번 더 확인합니다.
// - 학습 콘텐츠를 오프라인에 저장해두는 기능은 아닙니다(범위 밖) — 연결이 끊겼다는
//   사실을 큰 글씨로 알려주기만 합니다.
function subscribeToConnectivity(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getIsOnline() {
  return navigator.onLine;
}

// 서버에는 네트워크 상태가 없으니, 서버 렌더링 시점에는 항상 "연결됨"으로 본다
function getIsOnlineOnServer() {
  return true;
}

export default function OfflineOverlay() {
  const isOnline = useSyncExternalStore(
    subscribeToConnectivity,
    getIsOnline,
    getIsOnlineOnServer,
  );
  const [checking, setChecking] = useState(false);

  // 성공하면 브라우저가 곧 online 이벤트를 스스로 올려줘서(navigator.onLine이
  // true로 바뀌어서) 화면이 사라진다. 실패하면 여전히 이 화면에 머무른다.
  async function handleRetry() {
    setChecking(true);
    try {
      await fetch("/api/ping", { cache: "no-store" });
    } catch {
      // 조용히 무시 — 화면은 그대로 안내 상태를 유지한다
    } finally {
      setChecking(false);
    }
  }

  if (isOnline) {
    return null;
  }

  return (
    <div className="offline-overlay" role="alert">
      <h1 className="step-title">인터넷 연결이 끊겼어요</h1>
      <p className="offline-message">
        연결을 확인한 뒤
        <br />
        다시 시도해 주세요
      </p>
      <button
        type="button"
        className="btn btn-primary"
        onClick={handleRetry}
        disabled={checking}
      >
        {checking ? "확인하고 있어요" : "다시 시도"}
      </button>
    </div>
  );
}
