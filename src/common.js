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

  // 제타 편집 화면에서 쓰는 클래스 묶음. (2026-12 편집 페이지 HTML 기준)
  // 제타 스타일시트가 이미 불러와져 있으므로, 같은 클래스를 쓰면 색·글꼴·간격이 원래 화면과 똑같아진다.
  ZETA_CLASS: {
    section: "flex flex-col gap-2",
    heading: "heading3 text-gray-200",
    box: "flex flex-col rounded-xl bg-gray-sub1 p-4 gap-4",
    title: "body2 font-medium text-gray-200",
    caption: "caption1 text-white/50 whitespace-pre-line",
    primary: "group flex min-w-max flex-row items-center justify-center rounded-6 font-medium text-white transition-colors disabled:cursor-not-allowed disabled:bg-gray-900 disabled:text-white/20 bg-primary-400 hover:bg-primary-500 active:bg-primary-500 h-[32px] px-3 body14",
    secondary: "group flex min-w-max flex-row items-center justify-center rounded-6 font-medium text-white transition-colors disabled:cursor-not-allowed disabled:bg-gray-900 disabled:text-white/20 bg-gray-800 hover:bg-gray-900 active:bg-gray-900 h-[32px] px-3 body14",
  },

  // 편집 화면에 띄우는 창(모달)도 제타와 같은 색·글꼴을 쓰도록, 실제 화면 요소의 계산된 스타일을 읽어 CSS 변수로 넘긴다.
  // 제타 화면을 못 찾으면 제타 앱 화면에서 뽑은 기본값을 쓴다.
  applyZetaTheme(el) {
    const pick = (selector, prop, fallback) => {
      const node = document.querySelector(selector);
      const value = node && getComputedStyle(node)[prop];
      // 투명하거나 반투명한 값(스타일이 아직 안 불러와진 경우 등)은 믿지 않는다.
      return value && !/^rgba\(/.test(value) ? value : fallback;
    };
    // 발행 버튼이 비활성일 때는 회색이 되므로, 채도가 있는 색일 때만 주 색으로 쓴다.
    const primary = pick(".bg-primary-400:not(:disabled)", "backgroundColor", "");
    const rgb = (primary.match(/\d+/g) || []).slice(0, 3).map(Number);
    const vivid = rgb.length === 3 && Math.max(...rgb) - Math.min(...rgb) > 60 && !/rgba\([^)]*,\s*0?\.\d+\)/.test(primary);
    el.style.setProperty("--zsc-primary", vivid ? primary : "#6728ff");
    el.style.setProperty("--zsc-card", pick(".bg-gray-sub1", "backgroundColor", "#1e1e20"));
    el.style.setProperty("--zsc-btn", pick(".bg-gray-800", "backgroundColor", "#2c2c2e"));
    el.style.setProperty("--zsc-font", getComputedStyle(document.body).fontFamily || "sans-serif");
  },

  // HTML 문자열에서 위험한 글자를 바꿔, 사용자 입력을 화면에 안전하게 넣는다.
  escape(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  },
};
