// [Creator Studio] 독자 쪽: 소개글에 디자인 표시가 있으면 디자인으로 보여 준다.
// 제타는 HTML을 그리지 않으니(HTML을 넣으면 글자 그대로 찍힌다), 확장 프로그램이 제타가 그린 소개글 칸 자리에 같은 너비로 디자인을 겹쳐 그린다.
// 확장이 없는 독자는 원래 마크다운 소개글을 그대로 보고, 표시는 폭이 없는 문자라 보이지 않는다.
// 소개 페이지와 편집 화면 오른쪽 미리보기 두 곳에서 같은 방식으로 그린다.

ZSC.reader = {
  async mount() {
    if (ZSC.util.isProfilePage()) {
      const heading = ZSC.util.findHeading("소개");
      if (!heading) return;
      const box = this.findOriginal(heading);
      const first = box && box.querySelector(".body1");
      const original = first && this.introBox(first, box.parentElement);
      if (original) await this.overlay(original, { checkStorage: true });
      return;
    }
    // 편집 화면: 오른쪽 "플롯 프로필" 미리보기의 소개글 칸
    if (/\/plots\/[^/]+\/edit/.test(location.pathname)) {
      const anchor = document.querySelector('[data-preview-anchor="long-description"]');
      const first = anchor && anchor.querySelector(".body1");
      const original = first && this.introBox(first, anchor);
      if (original) await this.overlay(original, { checkStorage: false });
    }
  },

  // 소개글에 넣은 직후: 제타 미리보기가 새 글과 사진으로 바뀌는 동안 몇 번 다시 그린다.
  refresh() {
    [300, 1500, 3500, 7000].forEach((ms) => setTimeout(() => {
      document.querySelectorAll("[data-zsd-sig]").forEach((el) => { delete el.dataset.zsdSig; });
      this.mount();
    }, ms));
  },

  // 글이 바뀌었을 때만 다시 그린다. 글 끝의 표시까지 비교해야 색·순서만 바뀐 것도 알아챈다.
  async overlay(original, { checkStorage }) {
    const text = original.textContent;
    // 사진 칸은 글보다 늦게 생기기도 해서, 사진 주소까지 같이 비교해야 사진이 들어온 뒤 다시 그린다.
    const srcs = [...original.querySelectorAll("img")].map((img) => img.getAttribute("src") || "").join("|");
    const sig = text.length + ":" + text.slice(-600) + ":" + srcs;
    if (original.dataset.zsdSig === sig) return;
    original.dataset.zsdSig = sig;
    const parent = original.parentElement;
    const clear = () => { parent.querySelectorAll(":scope > .zsc-design").forEach((el) => el.remove()); this.hide(original, false); };

    const designId = ZSC.studio.decodeMark(text);
    if (!designId) { clear(); return; }
    const design = await ZSC.studio.findDesign(designId);
    if (!design) { clear(); return; } // 내 보관함에 없는 디자인이면 원래 소개글을 그대로 둔다
    if (checkStorage && await ZSC.util.get(ZSC.stage.storageKey("intro"), null)) return; // AI 연출이 있으면 그쪽이 우선
    if (original.dataset.zsdSig !== sig) return; // 기다리는 사이에 글이 또 바뀌었다

    // 숨긴 상태에서는 innerText가 줄바꿈(<br>)을 잃으니, 잠깐 보이게 한 뒤 읽는다.
    this.hide(original, false);
    const content = ZSC.studio.fromRendered(original);
    content.order = ZSC.studio.decodeOrder(text) || [];
    if (design.colors) content.theme = ZSC.studio.decodeTheme(text) || ZSC.studio.presetTheme(design.colors[0]);
    // 제타 이미지 칸으로 올린 사진을 표시대로 인물·사진 블록에 돌려준다.
    const pics = ZSC.studio.decodePics(text);
    const photoBoxes = pics.length ? this.photoItems(original).slice(-pics.length) : []; // 우리가 올린 사진은 맨 뒤에 붙는다
    pics.forEach((code, i) => {
      const box = photoBoxes[i];
      const img = box && box.querySelector("img");
      if (!img) return;
      const url = ZSC.studio.fullImage(img.currentSrc || img.src);
      const n = Number(code.slice(1));
      if (code[0] === "c" && content.characters[n]) content.characters[n].image = url;
      if (code[0] === "i") content.images[n] = { url, caption: (content.images[n] && content.images[n].caption) || "" };
    });
    content.images = content.images.filter(Boolean);
    await this.fillLocalImages(content);

    let wrap = parent.querySelector(":scope > .zsc-design");
    const keepOriginal = wrap && wrap.dataset.view === "original";
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "zsc-design";
      wrap.innerHTML = `
        <div class="zsc-design-box"></div>
        <div class="zsc-design-bar">
          <span class="zsc-design-name"></span>
          <button type="button" class="zsc-design-toggle">원문 보기</button>
        </div>`;
      original.before(wrap);
      const box = wrap.querySelector(".zsc-design-box");
      wrap.querySelector(".zsc-design-toggle").addEventListener("click", (event) => {
        const toOriginal = wrap.dataset.view !== "original";
        wrap.dataset.view = toOriginal ? "original" : "design";
        this.hide(original, !toOriginal);
        box.hidden = toOriginal;
        event.currentTarget.textContent = toOriginal ? "디자인 보기" : "원문 보기";
      });
    }
    wrap.querySelector(".zsc-design-name").textContent = `디자인 · ${design.name}`;
    this.photos = photoBoxes.slice(0, pics.length);
    this.hide(original, !keepOriginal);
    await ZSC.stage.renderFrame(wrap.querySelector(".zsc-design-box"), design.html, { content });
  },

  // 스튜디오에서 내 컴퓨터 사진을 올린 경우, 그 사진은 소개글 글자에 들어가지 않는다.
  // 같은 작품의 스튜디오 임시 저장본에서 이름이 같은 인물 사진과 사진 블록을 가져와 채운다.
  async fillLocalImages(content) {
    const draft = await ZSC.util.get(ZSC.studio.draftKey(), null);
    if (!draft || !Array.isArray(draft.blocks)) return;
    const local = (u) => ZSC.studio.isLocalImage(u);
    content.characters.forEach((ch) => {
      if (ch.image) return;
      const b = draft.blocks.find((x) => x.type === "character" && x.name === ch.name && local(x.image));
      if (b) ch.image = b.image;
    });
    const pics = draft.blocks.filter((x) => x.type === "image" && local(x.url));
    pics.forEach((b) => { if (!content.images.some((im) => im.url === b.url)) content.images.push({ url: b.url, caption: b.caption || "" }); });
  },

  // 제타 칸은 display:flex 클래스가 붙어 있어서 hidden 속성만으로는 안 숨겨질 수 있다.
  // 디자인을 보일 때는 디자인에 들어간 사진 칸도 같이 숨긴다.
  hide(el, on) {
    [el, ...(this.photos || [])].forEach((x) => { x.hidden = on; x.style.display = on ? "none" : ""; });
  },

  // 소개글은 글 칸(.body1)과 이미지 칸이 번갈아 나온다. 그 칸들을 모두 감싸는 가장 안쪽 상자를 원문으로 잡는다.
  // (글 칸 하나뿐이면 그 글 칸 자체)
  introBox(first, limit) {
    // 위로 올라가다가 소개글 밖 제목("소개", "캐릭터" 등)이 있는 상자를 만나면 멈춘다.
    // 편집 미리보기에는 소개글 아래 캐릭터 카드(.body1)도 같이 있어서, 글 칸 수로 세면 너무 멀리 올라간다.
    const pageHeading = (el) => [...el.children].some((c) => /^H[1-4]$/.test(c.tagName) || (c.querySelector("h1, h2, h3, h4") && ![...c.querySelectorAll("h1, h2, h3, h4")].every((h) => h.closest(".body1"))));
    let el = first;
    while (el.parentElement && el.parentElement !== limit && !pageHeading(el.parentElement)) el = el.parentElement;
    return el;
  },

  // 원문 안의 제타 이미지 칸들 (순서대로). 예전처럼 글 칸 뒤에 따로 붙은 경우도 찾는다.
  photoItems(original) {
    const inside = [...original.children].filter((el) => el.querySelector("img") && !el.querySelector(".body1, h1, h2, h3, h4"));
    if (inside.length) return inside;
    let node = original;
    for (let level = 0; level < 3 && node && node.parentElement; level++) {
      const items = [];
      for (let el = node.nextElementSibling; el; el = el.nextElementSibling) {
        if (el.classList.contains("zsc-design")) continue;
        if (el.querySelector(".body1, h1, h2, h3, h4")) continue;
        if (el.querySelector("img")) items.push(el);
      }
      if (items.length) return items;
      node = node.parentElement;
    }
    return [];
  },

  // 소개 제목 다음 칸 중 우리가 붙인 요소(zsc-*)를 건너뛴 첫 칸이 제타가 그린 소개글이다.
  findOriginal(heading) {
    let el = heading.nextElementSibling;
    while (el && [...el.classList].some((c) => c.startsWith("zsc-"))) el = el.nextElementSibling;
    return el;
  },
};
