// [대화 장면] 대화창 쪽: 캐릭터 대사 옆 프로필 사진을 "배경 + 표정" 두 레이어로 바꾼다.
// - 작가가 장면 팩을 등록한 캐릭터만 바꾼다. 없으면 제타 원래 사진 그대로.
// - 새 대사가 나오면 대사 속 낱말로 등록된 표정·장소 중에서 고르고, 레이어를 각각 부드럽게 바꾼다.
//   (장소가 그대로면 배경은 가만히 있고 표정만 바뀐다)
// - 메시지마다 고른 결과(표정 key, 장소 key)만 기억해 두어, 스크롤해서 지난 대사를 봐도 그때 장면이 남는다.
window.ZSC = window.ZSC || {};

ZSC.scene = {
  adapter: null,
  packs: {},            // 캐릭터 id → 장면 팩
  memory: new Map(),    // 메시지 key → { emotion, place }

  async mount(adapter) {
    if (this.mounted) return;
    this.mounted = true;
    this.adapter = adapter;
    this.lastKey = "";
    this.lastText = "";
    this.queue = Promise.resolve();
    await this.loadPacks();
    // 작가가 설정 화면에서 팩을 고치면 바로 반영한다.
    chrome.storage.onChanged.addListener((changes) => {
      if (Object.keys(changes).some((k) => k.startsWith("scenepack:"))) this.loadPacks().then(() => this.refresh());
    });
    this.injectStyle();
    this.observe();
  },

  async loadPacks() {
    const all = await chrome.storage.local.get(null);
    this.packs = {};
    for (const [key, value] of Object.entries(all)) if (key.startsWith("scenepack:")) this.packs[key.slice(10)] = value;
  },

  packOf(name) {
    const pack = this.packs[sceneCharId(name)];
    return pack && pack.emotions && Object.keys(pack.emotions).length ? pack : null;
  },

  injectStyle() {
    const style = document.createElement("style");
    style.textContent = `
      .zsc-face { position: relative; display: block; width: 84px; height: 112px; flex-shrink: 0; border-radius: 14px; overflow: hidden;
        background: #1e1e20; box-shadow: 0 2px 10px rgba(0,0,0,.35); }
      .zsc-face i { position: absolute; inset: 0; background: center / cover no-repeat; transition: opacity .6s ease; }
      .zsc-face b { position: absolute; inset: 0; background: center bottom / contain no-repeat; transition: opacity .45s ease, transform .45s ease; }
      .zsc-face .off { opacity: 0; }
      .zsc-face b.off { transform: translateY(4px); }
      .zsc-face-badge { position: absolute; left: 4px; bottom: 4px; max-width: calc(100% - 8px); padding: 1px 6px; border-radius: 999px; z-index: 2;
        font-size: 10px; line-height: 16px; color: #fff; background: rgba(0,0,0,.6); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .zsc-face-badge.err { background: rgba(200,40,60,.8); }
      .zsc-face-hidden { display: none !important; }`;
    document.head.appendChild(style);
  },

  // 동그란 사진 자리에 배경 레이어 2장, 표정 레이어 2장을 겹친 상자를 넣는다. (두 장씩 두고 번갈아 쓰며 부드럽게 바꾼다)
  faceFor(avatar) {
    const { img } = avatar;
    let face = img.nextElementSibling;
    if (!face || !face.classList.contains("zsc-face")) {
      face = document.createElement("span");
      face.className = "zsc-face";
      face.innerHTML = `<i></i><i class="off"></i><b></b><b class="off"></b><span class="zsc-face-badge" hidden></span>`;
      img.classList.add("zsc-face-hidden");
      img.after(face);
    }
    return face;
  },

  // 한 레이어 종류(배경 i 또는 표정 b)를 새 그림으로 바꾼다. 같은 그림이면 그대로 둔다.
  swap(face, tag, url) {
    const [a, b] = face.querySelectorAll(tag);
    const shown = a.classList.contains("off") ? b : a;
    const hidden = shown === a ? b : a;
    const css = url ? `url("${url}")` : "none";
    if (shown.style.backgroundImage === css) return;
    hidden.style.backgroundImage = css;
    hidden.classList.remove("off");
    shown.classList.add("off");
  },

  paint(avatar, pack, scene) {
    const face = this.faceFor(avatar);
    const emotion = pack.emotions[scene.emotion] || pack.emotions.neutral || Object.values(pack.emotions)[0];
    const place = scene.place && pack.places && pack.places[scene.place];
    // 장소를 아직 모르면 제타 원래 프로필 사진을 흐리게 깔아 배경으로 쓴다.
    this.swap(face, "i", place ? place.image : avatar.baseImage);
    face.querySelector("i:not(.off)").style.filter = place ? "none" : "blur(10px) brightness(.6)";
    this.swap(face, "b", emotion.image);
    return face;
  },

  badge(face, text, isError) {
    const badge = face.querySelector(".zsc-face-badge");
    badge.hidden = !text;
    badge.textContent = text || "";
    badge.classList.toggle("err", !!isError);
  },

  // 화면에 있는 캐릭터 사진을 모두 장면으로 맞춘다. 아직 고른 적 없는 메시지는 바로 앞 장면을 이어서 쓴다.
  async refresh() {
    const previous = {};
    for (const avatar of this.adapter.avatars()) {
      const pack = this.packOf(avatar.name);
      if (!pack) continue;
      const before = previous[avatar.name] || { emotion: "neutral", place: "" };
      const saved = await this.recall(avatar.key);
      // 표시에서 표정을 못 알아봤거나 장소가 "그대로"면 그 캐릭터의 바로 앞 장면을 잇는다.
      const scene = saved ? { emotion: saved.emotion || before.emotion, place: saved.keep ? before.place : saved.place } : before;
      previous[avatar.name] = scene;
      this.paint(avatar, pack, scene);
    }
  },

  async recall(key) {
    if (this.memory.has(key)) return this.memory.get(key);
    const saved = await ZSC.util.get("scenemsg:" + key, null);
    if (saved) this.memory.set(key, saved);
    return saved;
  },

  // 제타 AI가 답변 끝에 적은 ⟦장면: 이름 / 표정 / 장소⟧ 표시를 읽고 화면에서 지운다.
  // (Story Manager가 보낼 때 붙이는 메모로 요청한다. 앞뒤 상황은 대화를 쓰는 제타 AI가 가장 잘 안다)
  MARKER: /⟦\s*장면\s*[:：]\s*([^/⟧]+?)\s*\/\s*([^/⟧]+?)\s*\/\s*([^⟧]+?)\s*⟧/g,
  takeMarkers() {
    const avatars = this.adapter.avatars();
    document.querySelectorAll('[role="log"] .chat').forEach((chat) => {
      if (chat.closest(".ml-auto") || !chat.textContent.includes("⟦")) return;
      const walker = document.createTreeWalker(chat, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (!node.data.includes("⟦")) continue;
        node.data = node.data.replace(this.MARKER, (m, name, emotionLabel, placeLabel) => {
          const pack = this.packOf(name.trim());
          const row = chat.closest("[data-index]");
          const avatar = pack && avatars.filter((a) => a.name === name.trim() && row && row.contains(a.img)).pop();
          if (avatar) {
            const emotion = Object.keys(pack.emotions).find((k) => SCENE_EMOTIONS[k] === emotionLabel.trim());
            const place = Object.keys(pack.places || {}).find((k) => pack.places[k].label === placeLabel.trim());
            const scene = { emotion: emotion || "", place: place || "", keep: !place, marked: true };
            this.memory.set(avatar.key, scene);
            ZSC.util.set("scenemsg:" + avatar.key, scene);
          }
          return "";
        })
          // 답변이 아직 써지는 중이라 닫는 괄호가 안 온 표시도 미리 가린다. (다 써지면 위에서 읽는다)
          .replace(/⟦[^⟧]*$/, "")
          .replace(/\s+$/, "");
      }
    });
  },

  observe() {
    let timer;
    const check = () => {
      this.takeMarkers();
      this.refresh();
      clearTimeout(timer);
      // 글자가 다 써질 때까지(스트리밍) 1.5초 기다린다.
      timer = setTimeout(() => {
        const target = this.adapter.latestTarget();
        if (!target || !target.text || !this.packOf(target.name)) return;
        if (target.key === this.lastKey && target.text === this.lastText) return;
        this.lastKey = target.key;
        this.lastText = target.text;
        this.queue = this.queue.then(() => this.onMessage(target)).catch((error) => console.warn("[제타 스테이지]", error));
      }, 1500);
    };
    new MutationObserver(check).observe(document.body, { childList: true, subtree: true, characterData: true });
    check();
  },

  async onMessage(target) {
    if (await this.recall(target.key)) return; // 이미 고른 메시지
    const pack = this.packOf(target.name);
    const face = this.faceFor(target);

    const result = await chrome.runtime.sendMessage({ type: "scene-classify", payload: { name: target.name, message: target.text } });
    if (!result || !result.ok) return this.badge(face, (result && result.error) || "상황을 읽지 못했어요", true);
    if (result.skipped) return this.badge(face, "");
    const scene = { emotion: result.emotion, place: result.place };
    this.memory.set(target.key, scene);
    await ZSC.util.set("scenemsg:" + target.key, scene);
    this.paint(target, pack, scene);
    this.badge(face, result.label);
    setTimeout(() => this.badge(face, ""), 2500);
  },
};
