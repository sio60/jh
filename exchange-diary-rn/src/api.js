// src/api.js

// 👉 너 워커 주소로 바꿔
const API_BASE = "https://exchange-diary-api.yuna5470.workers.dev";

async function handleJson(res, defaultMsg) {
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.ok === false) {
    const msg = json.message || defaultMsg;
    const err = new Error(msg);
    err.raw = json;
    throw err;
  }
  return json;
}

export async function apiSignup({ nickname, loginId, password }) {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nickname, loginId, password }),
  });
  const json = await handleJson(res, "회원가입 실패");
  return json.user;
}

export async function apiLogin({ loginId, password }) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ loginId, password }),
  });
  const json = await handleJson(res, "로그인 실패");
  return json.user;
}

// --- 커플 ---

export async function apiPairStatus(userId) {
  const res = await fetch(`${API_BASE}/pair/status?userId=${userId}`);
  const json = await handleJson(res, "커플 상태 조회 실패");
  return json.couple; // null 또는 {id, partner:{...}}
}

export async function apiPairConnect({ myUserId, partnerNickname }) {
  const res = await fetch(`${API_BASE}/pair/connect`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ myUserId, partnerNickname }),
  });
  const json = await handleJson(res, "상대 연결 실패");
  return json.couple; // {id, partner}
}

// --- 일기 ---

export async function apiDiaryToday(userId) {
  const res = await fetch(`${API_BASE}/diary/today?userId=${userId}`);
  const json = await handleJson(res, "일기 조회 실패");
  return json; // {couple, today, yesterday}
}

export async function apiDiaryCreate({ userId, content, imageUrl = null }) {
  const res = await fetch(`${API_BASE}/diary`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, content, imageUrl }),
  });
  const json = await handleJson(res, "일기 저장 실패");
  return json.diary;
}
