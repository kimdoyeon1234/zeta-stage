// [Creator Studio] 독자 쪽: 소개글에 디자인 표시가 있으면 디자인으로 보여 준다.
// 제타는 HTML을 그리지 않으니, 확장 프로그램이 제타가 그린 소개글 칸 자리에 같은 너비로 디자인을 겹쳐 그린다.
// 확장이 없는 독자는 원래 마크다운 소개글을 그대로 보고, 표시는 폭이 없는 문자라 보이지 않는다.

ZSC.reader = {
  async mount() {
    if (!ZSC.util.isProfilePage()) return;
    const heading = ZSC.util.findHeading("소개");
    if (!heading) return;
    const original = this.findOriginal(heading);
    if (!original || original.dataset.zsdChecked === original.textContent.length + "") return;
    original.dataset.zsdChecked = original.textContent.length + ""; // 글이 늦게 그려지면 다시 확인

    const designId = ZSC.studio.decodeMark(original.textContent);
    if (!designId) return;
    const design = await ZSC.studio.findDesign(designId);
    if (!design) return; // 내 보관함에 없는 디자인이면 원래 소개글을 그대로 둔다
    if (await ZSC.util.get(ZSC.stage.storageKey("intro"), null)) return; // AI 연출이 있으면 그쪽이 우선

    original.parentElement.querySelectorAll(":scope > .zsc-design").forEach((el) => el.remove());
    const wrap = document.createElement("div");
    wrap.className = "zsc-design";
    wrap.innerHTML = `
      <div class="zsc-design-box"></div>
      <div class="zsc-design-bar">
        <span class="zsc-design-name"></span>
        <button type="button" class="zsc-design-toggle">원문 보기</button>
      </div>`;
    wrap.querySelector(".zsc-design-name").textContent = `디자인 · ${design.name}`;
    // 숨기기 전에 읽는다. 숨긴 뒤에는 innerText가 줄바꿈(<br>)을 잃는다.
    const content = ZSC.studio.fromRendered(original);
    if (design.colors) content.theme = ZSC.studio.decodeTheme(original.textContent) || ZSC.studio.presetTheme(design.colors[0]);
    original.before(wrap);
    this.hide(original, true);

    const box = wrap.querySelector(".zsc-design-box");
    const toggle = wrap.querySelector(".zsc-design-toggle");
    toggle.addEventListener("click", () => {
      const toOriginal = original.hidden;
      this.hide(original, !toOriginal);
      box.hidden = toOriginal;
      toggle.textContent = toOriginal ? "디자인 보기" : "원문 보기";
    });
    await ZSC.stage.renderFrame(box, design.html, { content });
  },

  // 제타 칸은 display:flex 클래스가 붙어 있어서 hidden 속성만으로는 안 숨겨질 수 있다.
  hide(el, on) { el.hidden = on; el.style.display = on ? "none" : ""; },

  // 소개 제목 다음 칸 중 우리가 붙인 요소(zsc-*)를 건너뛴 첫 칸이 제타가 그린 소개글이다.
  findOriginal(heading) {
    let el = heading.nextElementSibling;
    while (el && [...el.classList].some((c) => c.startsWith("zsc-"))) el = el.nextElementSibling;
    return el;
  },
};
