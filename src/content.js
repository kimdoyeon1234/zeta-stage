// 시작점. 제타는 페이지를 새로 불러오지 않고 화면만 바꾸는 SPA라서,
// 주소나 화면이 바뀔 때마다 각 기능을 다시 붙여 준다.

(function main() {
  const run = () => {
    ZSC.stage.mount();   // 소개 페이지: 연출 보기·만들기, 프로필 정리
    ZSC.reader.mount();  // 소개 페이지: 소개글 디자인 표시가 있으면 디자인으로 보기
    ZSC.editor.mount();  // 편집 페이지: 작가용 연출 편집기
    ZSC.studio.cacheZetaCharacters(); // 편집 페이지: 프롬프트 탭 캐릭터 설명을 적어 둠 (소개 탭에서 불러오기용)
  };

  let lastUrl = location.href;
  let timer = null;
  new MutationObserver(() => {
    // 화면이 바뀔 때마다 바로 실행하면 너무 자주 돌기 때문에 0.3초 모아서 한 번 실행한다.
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (location.href !== lastUrl) lastUrl = location.href;
      run();
    }, 300);
  }).observe(document.body, { childList: true, subtree: true });

  run();
})();
