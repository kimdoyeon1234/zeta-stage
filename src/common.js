// 여러 파일에서 같이 쓰는 도우미 함수 모음.
// content script 파일들은 같은 공간을 공유하므로 window.ZSC 하나에 모아 둔다.
window.ZSC = window.ZSC || {};

ZSC.util = {
  // 제타 URL은 /ko/plots/{플롯ID}/profile 형태. 플롯 ID를 저장 키로 쓴다.
  getPlotId() {
    const match = location.pathname.match(
      /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i
    );
    return match ? match[0] : null;
  },

  isProfilePage() {
    return /\/plots\/[^/]+\/profile/.test(location.pathname);
  },

  // 제목 태그 "영령 아카데미 - 제타" 에서 플롯 이름만 꺼낸다.
  getPlotTitle() {
    return document.title.replace(/\s*-\s*제타\s*$/, "").trim();
  },

  // 화면에서 글자가 정확히 일치하는 제목(h1~h3)을 찾는다.
  findHeading(text) {
    return [...document.querySelectorAll("h1, h2, h3")].find(
      (el) => el.textContent.trim() === text
    );
  },

  async get(key, fallback) {
    const result = await chrome.storage.local.get(key);
    return result[key] === undefined ? fallback : result[key];
  },

  async set(key, value) {
    await chrome.storage.local.set({ [key]: value });
  },

  // HTML 문자열에서 위험한 글자를 바꿔, 사용자 입력을 화면에 안전하게 넣는다.
  escape(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  },
};
