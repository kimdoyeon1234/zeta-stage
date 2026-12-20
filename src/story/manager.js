// [Story Manager] 제타 대화창(frame.pingpong.ai) 안에서 쓰는 사용자 도구.
// - 프롬프트 패치: 켜 둔 지시문을 메시지를 보낼 때 뒤에 붙인다. 내 말풍선에서는 접어서 작은 표시만 남긴다.
// - 내 인물 카드: 내가 이야기에 넣은 인물. 대화에 이름이나 별명이 나오면 설명을 붙여 AI가 잊지 않게 한다.
// - 사건 카드: 지난 사건과 앞으로 가고 싶은 방향. 해결된 사건은 기억으로, 미해결 사건은 이어 갈 방향으로 붙인다.
// - 대화 프로필: 캐릭터 프로필 사진의 크기와 모양(동그라미, 둥근 네모)을 바꾼다.
// 제타 대화창은 React라서, 입력창 값은 네이티브 setter로 바꾸고 input 이벤트를 보내야 상태에 반영된다.
window.ZSC = window.ZSC || {};

ZSC.story = {
  MARK: "\u2063[OOC",
  HEAD: "\u2063[OOC · 아래는 이야기 참고 메모예요. 답변에 그대로 드러내지 마세요]",
  data: { custom: [], on: {}, stats: {}, people: [], events: [], view: { size: 32, shape: "circle" } },
  ui: { open: false, tab: "patch", tag: "", query: "", form: null, preview: false },

  // ---------- 저장 ----------
  // 대화창 주소의 run= 값은 들어올 때마다 바뀐다. 그래서 바깥 제타 탭 주소(대화방 ID)로 방을 구분한다.
  roomId: null,
  room() {
    return this.roomId || "default";
  },
  async resolveRoom() {
    const uuid = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
    let url = "";
    try {
      const res = await chrome.runtime.sendMessage({ type: "tab-url" });
      url = (res && res.url) || "";
    } catch (e) { /* 백그라운드가 잠깐 깨어나지 않았을 때 */ }
    const pick = (u) => { try { const m = new URL(u).pathname.match(uuid); return m && m[0]; } catch (e) { return null; } };
    const m = (location.hash + "&" + location.search).match(/[#&?]run=([^&]+)/);
    return pick(url) || pick(location.href) || (m ? decodeURIComponent(m[1]) : "default");
  },
  key(name, perRoom) {
    return "sm:" + name + (perRoom ? ":" + this.room() : "");
  },
  async load() {
    const g = (k, f) => ZSC.util.get(k, f);
    this.data.custom = await g(this.key("custom"), []);
    this.data.on = await g(this.key("on"), {});
    this.data.stats = await g(this.key("stats"), {});
    this.data.people = await g(this.key("people", true), []);
    this.data.events = await g(this.key("events", true), []);
    this.data.view = await g(this.key("view", true), { size: 32, shape: "circle" });
  },
  save(name) {
    const perRoom = ["people", "events", "view"].includes(name);
    return ZSC.util.set(this.key(name, perRoom), this.data[name]);
  },

  // ---------- 화면 읽기 ----------
  composer() { return document.querySelector('textarea[name="message"]'); },
  sendButton() { return document.querySelector('[data-testid="chat-send-button"]'); },
  rows() {
    return [...document.querySelectorAll('[role="log"] [data-index]')]
      .sort((a, b) => Number(a.dataset.index) - Number(b.dataset.index));
  },
  isMine(row) { return !!row.querySelector(".ml-auto .chat"); },
  visible(row) { return row.querySelector(".swiper-slide-active") || row; },
  // 최근 캐릭터 쪽 줄 n개의 글
  recentText(n) {
    return this.rows().filter((r) => !this.isMine(r)).slice(-n)
      .map((r) => [...this.visible(r).querySelectorAll(".chat")].map((c) => c.innerText).join("\n")).join("\n");
  },
  lastLine() {
    const text = this.recentText(1).trim();
    return text.split(/\n+/).filter(Boolean).slice(0, 4).join(" ").slice(0, 300);
  },
  // 최근 대사에 나온 캐릭터 이름
  speakers(n = 6) {
    const names = new Set();
    this.rows().slice(-n).forEach((r) => {
      this.visible(r).querySelectorAll("img[alt].size-8").forEach((img) => {
        if (!img.closest(".ml-auto") && img.alt.trim()) names.add(img.alt.trim());
      });
    });
    return [...names];
  },
  knownNames() {
    const set = new Set(this.speakers(60));
    Object.values(this.data.on).forEach((o) => o.char && set.add(o.char));
    return [...set];
  },

  // ---------- 패치 ----------
  patches() { return ZSC.storyRules.DEFAULTS.concat(this.data.custom); },
  // 기본 태그 + 사용자가 만든 태그
  allTags() {
    const tags = [...ZSC.storyRules.TAGS];
    this.data.custom.forEach((p) => p.tags.forEach((t) => { if (!tags.includes(t)) tags.push(t); }));
    return tags;
  },
  patch(id) { return this.patches().find((p) => p.id === id); },
  // 지금 이 대화방에서 적용되는 패치
  activePatches(speakers) {
    return Object.entries(this.data.on).map(([id, o]) => ({ p: this.patch(id), o })).filter(({ p, o }) => {
      if (!p) return false;
      if (o.scope === "room") return o.room === this.room();
      if (o.scope === "char") return speakers.includes(o.char);
      return true;
    });
  },
  conflicts() {
    const on = Object.keys(this.data.on);
    const out = [];
    on.forEach((id) => (this.patch(id)?.conflicts || []).forEach((other) => {
      if (on.includes(other) && id < other) out.push([this.patch(id).title, this.patch(other).title]);
    }));
    return out;
  },

  // ---------- 붙일 글 만들기 ----------
  // 받침에 맞는 조사 (한결는 → 한결은)
  josa(word, pair) {
    const code = String(word).charCodeAt(String(word).length - 1) - 0xac00;
    const batchim = code >= 0 && code <= 11171 && code % 28 !== 0;
    const [a, b] = pair.split("/");
    return word + (batchim ? a : b);
  },
  fillChar(text, name) {
    const pairs = { "는": "은/는", "은": "은/는", "가": "이/가", "이": "이/가", "를": "을/를", "을": "을/를", "와": "과/와", "과": "과/와", "의": "의/의" };
    return text.replace(/\{char\}(는|은|가|이|를|을|와|과)?/g, (m, j) => (j ? this.josa(name, pairs[j]) : name));
  },
  mentioned(words, text) {
    return words.map((w) => String(w).trim()).filter((w) => w.length >= 1).some((w) => text.includes(w));
  },
  build(userText) {
    const speakers = this.speakers();
    const context = userText + "\n" + this.recentText(3);
    const lines = { patch: [], person: [], event: [], scene: [] };
    this.activePatches(speakers).forEach(({ p, o }) => {
      lines.patch.push("· 지시: " + this.fillChar(p.text, o.scope === "char" ? o.char : "캐릭터"));
    });
    this.data.people.forEach((c) => {
      const words = [c.name, ...String(c.nick || "").split(",")];
      if (!this.mentioned(words, context)) return;
      const nick = String(c.nick || "").trim();
      lines.person.push(`· 인물 ${c.name}${nick ? ` (부르는 말: ${nick})` : ""}: ${c.desc}`);
    });
    this.data.events.forEach((e) => {
      if (e.status === "open") {
        // 미해결 사건은 이야기가 이어 갈 방향이라 단어가 안 나와도 매번 붙인다.
        lines.event.push(`· 아직 풀리지 않은 일 "${e.title}": ${e.text} (서두르지 말고 자연스럽게 이 방향으로 이어 가. 이 일이 이야기 안에서 완전히 풀린 답변에만 맨 끝 줄에 ⟦해결: ${e.title}⟧ 이라고 적어)`);
      } else if (this.mentioned(String(e.keys || "").split(","), context)) {
        lines.event.push(`· 지난 사건 "${e.title}": ${e.text} (이미 해결된 일이야)`);
      }
    });
    // 대화 장면: 표정·배경을 등록한 캐릭터가 나오면, 앞뒤 상황을 아는 제타 AI가 답변 끝에 표정과 장소를 숨은 표시로 적게 한다.
    const packs = (ZSC.scene && ZSC.scene.packs) || {};
    Object.values(packs).forEach((pack) => {
      const emotions = Object.keys(pack.emotions || {}).map((k) => SCENE_EMOTIONS[k]).filter(Boolean);
      if (!pack.name || !emotions.length) return;
      if (!speakers.includes(pack.name) && !this.mentioned([pack.name], context)) return;
      const places = Object.values(pack.places || {}).map((p) => p.label).filter(Boolean);
      lines.scene.push(`· 장면 표시: ${this.josa(pack.name, "이/가")} 답변에 나오면 맨 끝 줄에 ⟦장면: ${pack.name} / 표정 / 장소⟧ 라고 적어. 앞뒤 상황을 보고 표정은 ${emotions.join(", ")} 중 하나, 장소는 ${places.length ? places.join(", ") + " 중 하나, 그대로면 " : ""}"그대로"라고 적어. 대사에서 말로만 꺼낸 장소는 지금 있는 곳이 아니야`);
    });
    // 길이가 넘치면 장면, 사건, 인물, 패치 순으로 뒤에서부터 덜어 낸다.
    const max = ZSC.storyRules.MAX_LENGTH - userText.length - this.HEAD.length - 4;
    const order = ["scene", "event", "person", "patch"];
    const size = () => order.reduce((n, k) => n + lines[k].join("\n").length + 1, 0);
    let cut = 0;
    for (const k of order) while (lines[k].length && size() > max) { lines[k].pop(); cut++; }
    const all = [...lines.patch, ...lines.person, ...lines.event, ...lines.scene];
    if (!all.length) return null;
    return {
      block: "\n\n" + this.HEAD + "\n" + all.join("\n"),
      counts: { patch: lines.patch.length, person: lines.person.length, event: lines.event.length },
      cut,
      ids: this.activePatches(speakers).map(({ p }) => p.id),
    };
  },

  // ---------- 보낼 때 붙이기 ----------
  setValue(el, value) {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  },
  // true면 원래 전송을 막고 붙인 뒤 다시 보낸다.
  intercept() {
    if (this.passing) return false;
    const box = this.composer();
    const button = this.sendButton();
    if (!box || !button || button.disabled) return false;
    const text = box.value;
    if (!text.trim() || text.includes(this.MARK)) return false;
    const built = this.build(text);
    if (!built) return false;
    this.setValue(box, text + built.block);
    // React가 바뀐 값을 상태에 넣은 다음에 다시 누른다.
    setTimeout(() => {
      this.passing = true;
      this.sendButton()?.click();
      this.passing = false;
    }, 60);
    return true;
  },
  listenSend() {
    window.addEventListener("click", (event) => {
      if (!event.target.closest || !event.target.closest('[data-testid="chat-send-button"]')) return;
      if (this.intercept()) { event.preventDefault(); event.stopImmediatePropagation(); }
    }, true);
    window.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || event.shiftKey || event.isComposing || event.keyCode === 229) return;
      if (event.target !== this.composer()) return;
      if (this.intercept()) { event.preventDefault(); event.stopImmediatePropagation(); }
    }, true);
  },

  // ---------- 내 말풍선 접기 ----------
  foldBubbles() {
    document.querySelectorAll('[role="log"] .ml-auto .chat').forEach((chat) => {
      if (chat.dataset.zsmFolded) return;
      const full = chat.textContent;
      const at = full.indexOf(this.MARK);
      if (at < 0) return;
      const walker = document.createTreeWalker(chat, NodeFilter.SHOW_TEXT);
      let seen = 0;
      let node;
      while ((node = walker.nextNode())) {
        if (seen + node.data.length > at) {
          node.data = node.data.slice(0, at - seen).replace(/\s+$/, "");
          let next = node.nextSibling;
          while (next) { const n = next.nextSibling; next.remove(); next = n; }
          break;
        }
        seen += node.data.length;
      }
      chat.dataset.zsmFolded = "1";
    });
  },

  // ---------- 미해결 사건 자동 해결 ----------
  // 미해결 사건을 보낼 때 "풀리면 ⟦해결: 제목⟧을 적어"라고 같이 보낸다. 캐릭터 답변에 그 표시가 나오면 해결로 바꾸고 표시는 지운다.
  RESOLVED: /⟦\s*해결\s*[:：]\s*([^⟧]+?)\s*⟧/g,
  watchResolved() {
    document.querySelectorAll('[role="log"] .chat').forEach((chat) => {
      if (chat.closest(".ml-auto") || !chat.textContent.includes("⟦")) return;
      const walker = document.createTreeWalker(chat, NodeFilter.SHOW_TEXT);
      let node;
      let changed = false;
      while ((node = walker.nextNode())) {
        if (!node.data.includes("⟦")) continue;
        node.data = node.data.replace(this.RESOLVED, (m, title) => {
          const ev = this.data.events.find((x) => x.status === "open" && x.title.trim() === title.trim());
          if (ev) {
            ev.status = "done";
            ev.auto = true;
            if (!ev.keys) ev.keys = ev.title.split(/\s+/).filter((w) => w.length >= 2).join(", ");
            changed = true;
          }
          return "";
        }).replace(/\s+$/, "");
      }
      if (changed) { this.save("events"); this.render(); }
    });
  },

  // ---------- 대화 프로필 크기·모양, 내 인물 사진 ----------
  // 모양과 크기는 CSS 한 장으로 건다. 새 대사가 흘러나오는 중에도 그려지는 순간부터 같은 모양이 된다.
  viewCss() {
    const { size, shape } = this.data.view;
    if (size === 32 && shape === "circle") return "";
    const h = shape === "tall" ? Math.round(size * 4 / 3) : size;
    const r = shape === "circle" ? "999px" : Math.max(6, Math.round(size * 0.18)) + "px";
    return `[role="log"] img.size-8[alt] { width: ${size}px !important; height: ${h}px !important; border-radius: ${r} !important; aspect-ratio: auto !important; object-fit: cover !important; }
      [role="log"] button:has(> img.size-8[alt]) { width: auto !important; height: auto !important; border-radius: ${r} !important; }`;
  },
  applyView() {
    if (!this.viewStyle) {
      this.viewStyle = document.createElement("style");
      document.head.appendChild(this.viewStyle);
    }
    const css = this.viewCss();
    if (this.viewStyle.textContent !== css) this.viewStyle.textContent = css;
    const want = Math.min(1024, Math.max(64, Math.ceil(this.data.view.size * 3 / 64) * 64));
    const people = this.data.people.filter((c) => c.photo);
    document.querySelectorAll('[role="log"] img.size-8[alt]').forEach((img) => {
      // 내가 만든 인물이 대화에 나오면 그 인물 사진을 쓴다. (제타에서는 기본 사진으로 나오는 엑스트라)
      const name = img.alt.trim();
      const person = !img.closest(".ml-auto") && people.find((c) => c.name === name || String(c.nick || "").split(",").map((x) => x.trim()).includes(name));
      if (person) {
        if (img.dataset.zsmPhoto !== person.name) {
          img.dataset.zsmPhoto = person.name;
          img.removeAttribute("srcset");
          img.src = person.photo;
        }
        return;
      }
      // 크게 볼 때는 화면에 맞는 선명한 사진을 불러온다. (제타 사진 주소는 w=32처럼 크기를 받는다)
      const m = img.src.match(/([?&])w=(\d+)/);
      if (m && Number(m[2]) < want) {
        img.removeAttribute("srcset");
        img.src = img.src.replace(/([?&])w=\d+/, "$1w=" + want).replace(/([?&])q=\d+/, "$1q=90");
      }
    });
  },

  // ---------- 화면 ----------
  injectStyle() {
    const style = document.createElement("style");
    style.textContent = `
      .zsm-fab { position: fixed; z-index: 2147483000; height: 32px; padding: 0 12px; border-radius: 999px; border: 0; cursor: pointer;
        background: rgba(255,255,255,.08); color: #e8e8ea; font: 600 12px/32px inherit; backdrop-filter: blur(6px); }
      .zsm-fab:hover { background: rgba(255,255,255,.14); }
      .zsm-fab b { display: inline-block; min-width: 18px; margin-left: 6px; padding: 0 5px; border-radius: 999px; background: var(--zsm-primary); color: #fff; font-size: 11px; line-height: 18px; }
      .zsm-panel { position: fixed; z-index: 2147483001; left: 50%; transform: translateX(-50%); width: min(560px, calc(100vw - 16px)); max-height: min(72vh, 640px);
        display: flex; flex-direction: column; border-radius: 16px; background: var(--zsm-bg); color: #e8e8ea; box-shadow: 0 10px 40px rgba(0,0,0,.55); font-size: 13px; }
      .zsm-head { display: flex; align-items: center; gap: 4px; padding: 10px 10px 0 14px; }
      .zsm-head strong { font-size: 14px; margin-right: auto; }
      .zsm-tabs { display: flex; gap: 4px; padding: 10px 12px 0; border-bottom: 1px solid rgba(255,255,255,.08); }
      .zsm-tab { border: 0; background: none; color: #9a9aa2; padding: 8px 10px; cursor: pointer; font: inherit; border-bottom: 2px solid transparent; }
      .zsm-tab.on { color: #fff; border-color: var(--zsm-primary); }
      .zsm-body { overflow: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
      .zsm-foot { padding: 10px 14px; border-top: 1px solid rgba(255,255,255,.08); display: flex; align-items: center; gap: 8px; color: #9a9aa2; font-size: 12px; }
      .zsm-foot .warn { color: #ffb4a8; }
      .zsm-x { border: 0; background: none; color: #9a9aa2; font-size: 18px; cursor: pointer; width: 32px; height: 32px; border-radius: 999px; }
      .zsm-x:hover { background: rgba(255,255,255,.08); color: #fff; }
      .zsm-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
      .zsm-chip { border: 0; border-radius: 999px; padding: 5px 10px; background: rgba(255,255,255,.06); color: #c8c8ce; cursor: pointer; font: inherit; font-size: 12px; }
      .zsm-chip.on { background: var(--zsm-primary); color: #fff; }
      .zsm-input, .zsm-area, .zsm-select { width: 100%; box-sizing: border-box; border: 1px solid rgba(255,255,255,.08); border-radius: 10px; background: rgba(255,255,255,.04);
        color: #eee; padding: 8px 10px; font: inherit; outline: none; }
      .zsm-input:focus, .zsm-area:focus { border-color: var(--zsm-primary); }
      .zsm-area { min-height: 64px; resize: vertical; }
      .zsm-dd { position: relative; min-width: 200px; }
      .zsm-dd-btn { width: 100%; height: 40px; display: flex; align-items: center; padding: 0 36px 0 12px; border-radius: 8px; border: 1px solid #2c2c2e; background: #151516; color: #fff; font: inherit; font-size: 14px; cursor: pointer; text-align: left; position: relative; }
      .zsm-dd-btn::after { content: ""; position: absolute; right: 14px; top: 50%; width: 7px; height: 7px; border-right: 1.6px solid #aaa; border-bottom: 1.6px solid #aaa; transform: translateY(-70%) rotate(45deg); transition: transform .15s; }
      .zsm-dd-btn:hover { border-color: #3a3a3c; }
      .zsm-dd.open .zsm-dd-btn { border-color: var(--zsm-primary); border-bottom-color: #2c2c2e; border-radius: 8px 8px 0 0; }
      .zsm-dd.open .zsm-dd-btn::after { transform: translateY(-30%) rotate(-135deg); }
      .zsm-dd-list { position: absolute; left: 0; right: 0; top: 100%; z-index: 5; padding: 4px 0; max-height: 240px; overflow: auto; display: flex; flex-direction: column;
        background: #151516; border: 1px solid var(--zsm-primary); border-top: 0; border-radius: 0 0 8px 8px; box-shadow: 0 10px 24px rgba(0,0,0,.45); }
      .zsm-dd-list button { border: 0; background: none; text-align: left; padding: 9px 12px; font: inherit; font-size: 14px; color: #e5e5e5; cursor: pointer; }
      .zsm-dd-list button:hover { background: #222224; }
      .zsm-dd-list button.on { color: color-mix(in srgb, var(--zsm-primary) 45%, #fff); font-weight: 600; }
      .zsm-card { border-radius: 12px; background: rgba(255,255,255,.04); padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; }
      .zsm-card.on { background: rgba(255,255,255,.07); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--zsm-primary) 45%, transparent); }
      .zsm-card-top { display: flex; align-items: center; gap: 8px; }
      .zsm-card-top strong { font-size: 13px; }
      .zsm-card p { margin: 0; color: #a8a8b0; font-size: 12px; line-height: 1.5; }
      .zsm-tag { font-size: 11px; color: #a8a8b0; }
      .zsm-switch { margin-left: auto; position: relative; width: 36px; height: 20px; border-radius: 999px; border: 0; background: #4a4a50; cursor: pointer; flex: none; }
      .zsm-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 999px; background: #fff; transition: left .15s; }
      .zsm-switch.on { background: var(--zsm-primary); }
      .zsm-switch.on::after { left: 18px; }
      .zsm-mini { white-space: nowrap; flex: none; border: 0; background: none; color: #9a9aa2; font: inherit; font-size: 12px; cursor: pointer; padding: 2px 4px; border-radius: 6px; }
      .zsm-mini:hover { color: #fff; background: rgba(255,255,255,.06); }
      .zsm-mini.liked { color: #ff8fb0; }
      .zsm-btn { border: 0; border-radius: 8px; padding: 0 12px; height: 32px; background: rgba(255,255,255,.08); color: #fff; font: inherit; font-size: 13px; cursor: pointer; }
      .zsm-btn.primary { background: var(--zsm-primary); }
      .zsm-btn:disabled { opacity: .4; cursor: default; }
      .zsm-alert { border-radius: 10px; padding: 8px 10px; background: rgba(255,120,100,.12); color: #ffb4a8; font-size: 12px; }
      .zsm-error { color: #ff9a8a; font-size: 12px; }
      .zsm-label { color: #9a9aa2; font-size: 12px; }
      .zsm-photo { width: 44px; height: 44px; border-radius: 10px; object-fit: cover; flex: none; background: #333; }
      .zsm-status { border-radius: 999px; padding: 2px 8px; font-size: 11px; background: rgba(255,255,255,.08); color: #c8c8ce; border: 0; cursor: pointer; }
      .zsm-status.open { background: rgba(255,196,90,.16); color: #ffd48a; }
      .zsm-preview { white-space: pre-wrap; font-size: 12px; color: #b8b8c0; background: rgba(0,0,0,.25); border-radius: 10px; padding: 8px 10px; }
      .zsm-empty { color: #8a8a92; text-align: center; padding: 18px 0; font-size: 12px; }
      .zsm-panel input[type=range] { accent-color: var(--zsm-primary); }
      .zsm-view-demo { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 12px; background: rgba(0,0,0,.25); }
      .zsm-view-demo i { background: #555 center / cover; flex: none; }
`;
    document.head.appendChild(style);
    const box = document.querySelector('[data-testid="composer-input-box"]');
    const pick = (el, fallback) => { const c = el && getComputedStyle(el).backgroundColor; return c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c) ? c : fallback; };
    // 제타 주 색은 bg-primary-400 클래스에 있다. 전송 버튼은 비어 있을 때 회색이라 쓰지 않는다.
    const probe = document.createElement("span");
    probe.className = "bg-primary-400";
    probe.style.cssText = "position:absolute;width:1px;height:1px;opacity:0;pointer-events:none";
    document.body.appendChild(probe);
    const primary = pick(probe, "#6728ff");
    probe.remove();
    document.documentElement.style.setProperty("--zsm-primary", primary);
    document.documentElement.style.setProperty("--zsm-bg", pick(box, "#232326").replace(/^rgba\((\d+), (\d+), (\d+), [\d.]+\)$/, "rgb($1, $2, $3)"));
  },

  // 입력창 오른쪽 위에 붙는 버튼
  placeFab() {
    const box = document.querySelector('[data-testid="composer-input-box"]');
    if (!box) { if (this.fab) this.fab.hidden = true; return; }
    if (!this.fab) {
      this.fab = document.createElement("button");
      this.fab.type = "button";
      this.fab.className = "zsm-fab";
      this.fab.addEventListener("click", () => this.toggle());
      document.body.appendChild(this.fab);
    }
    const r = box.getBoundingClientRect();
    this.fab.hidden = false;
    this.fab.style.right = Math.max(8, innerWidth - r.right) + "px";
    this.fab.style.bottom = innerHeight - r.top + 8 + "px";
    const n = this.activePatches(this.speakers()).length;
    const html = `Story Manager${n ? `<b>${n}</b>` : ""}`;
    if (this.fab.innerHTML !== html) this.fab.innerHTML = html;
    if (this.panel) {
      // 창이 낮으면 패널 윗부분이 대화방 머리글 밑으로 들어가므로, 대화 목록 윗선까지만 키운다.
      const bottom = innerHeight - r.top + 48;
      // 제타는 머리글을 대화창(iframe) 바깥에서 위에 덮어 그리고, 그 높이를 CSS 변수로 넘겨준다.
      const css = getComputedStyle(document.documentElement);
      const px = (name) => parseFloat(css.getPropertyValue(name)) || 0;
      const top = px("--safe-area-inset-top") + px("--header-below-safe-area") + 8;
      this.panel.style.bottom = bottom + "px";
      this.panel.style.maxHeight = Math.max(240, Math.min(640, innerHeight - bottom - top)) + "px";
    }
  },

  toggle(force) {
    this.ui.open = force === undefined ? !this.ui.open : force;
    if (!this.ui.open) { this.panel?.remove(); this.panel = null; return; }
    this.panel = document.createElement("div");
    this.panel.className = "zsm-panel";
    document.body.appendChild(this.panel);
    this.panel.addEventListener("click", (e) => this.onClick(e));
    this.panel.addEventListener("input", (e) => this.onInput(e));
    this.panel.addEventListener("change", (e) => this.onChange(e));
    this.render();
    this.placeFab();
  },

  render() {
    if (!this.panel) return;
    const e = ZSC.util.escape;
    const tabs = [["patch", "패치 마켓"], ["people", "내 인물"], ["events", "사건"], ["view", "대화 프로필"]];
    const draft = this.composer() ? this.composer().value : "";
    const built = this.build(draft || " ");
    const length = built ? built.block.length : 0;
    const warn = length > ZSC.storyRules.WARN_LENGTH;
    this.panel.innerHTML = `
      <div class="zsm-head"><strong>Story Manager</strong><button class="zsm-x" data-act="close" aria-label="닫기">×</button></div>
      <div class="zsm-tabs">${tabs.map(([id, label]) => `<button class="zsm-tab ${this.ui.tab === id ? "on" : ""}" data-tab="${id}">${label}</button>`).join("")}</div>
      <div class="zsm-body">${this["render_" + this.ui.tab]()}</div>
      <div class="zsm-foot">
        <span class="${warn ? "warn" : ""}">보낼 때 붙는 글 ${length.toLocaleString()}자${warn ? " · 길어서 답변이 짧아질 수 있어요" : ""}${built && built.cut ? ` · ${built.cut}개는 길이 때문에 빠져요` : ""}</span>
        <button class="zsm-mini" data-act="preview" style="margin-left:auto">${this.ui.preview ? "미리 보기 닫기" : "미리 보기"}</button>
      </div>
      ${this.ui.preview ? `<div class="zsm-body" style="padding-top:0"><div class="zsm-preview">${built ? e(built.block.replace(this.HEAD, "").trim()) : "지금은 붙는 글이 없어요."}</div></div>` : ""}`;
  },

  render_patch() {
    const e = ZSC.util.escape;
    const { tag, query, form } = this.ui;
    if (form && form.type === "patch") return this.renderPatchForm();
    if (form && form.type === "import") {
      return `<label class="zsm-label">공유 코드</label>
        <textarea class="zsm-area" data-field="code" placeholder="ZSP1:로 시작하는 코드를 붙여 넣어 주세요.">${e(form.code || "")}</textarea>
        ${form.error ? `<div class="zsm-error">${e(form.error)}</div>` : ""}
        <div class="zsm-row"><button class="zsm-btn primary" data-act="import-save">가져오기</button><button class="zsm-btn" data-act="cancel">취소</button></div>`;
    }
    const conflicts = this.conflicts();
    const names = this.knownNames();
    const list = this.patches()
      .filter((p) => !tag || (tag === "mine" ? p.custom : tag === "none" ? !p.tags.length : p.tags.includes(tag)))
      .filter((p) => !query || (p.title + p.desc + p.tags.join(" ")).includes(query))
      .sort((a, b) => {
        const s = (p) => (this.data.on[p.id] ? 1e6 : 0) + ((this.data.stats[p.id] || {}).liked ? 1e4 : 0);
        return s(b) - s(a);
      });
    return `
      <input class="zsm-input" data-field="query" placeholder="패치 찾기" value="${e(query)}">
      <div class="zsm-row">
        <button class="zsm-chip ${tag ? "" : "on"}" data-tag="">전체</button>
        ${this.allTags().map((t) => `<button class="zsm-chip ${tag === t ? "on" : ""}" data-tag="${e(t)}">${e(t)}</button>`).join("")}
        ${this.patches().some((p) => !p.tags.length) ? `<button class="zsm-chip ${tag === "none" ? "on" : ""}" data-tag="none">기타</button>` : ""}
        <button class="zsm-chip ${tag === "mine" ? "on" : ""}" data-tag="mine">내 패치</button>
      </div>
      ${conflicts.map(([a, b]) => `<div class="zsm-alert">${e(this.josa(a, "과/와"))} ${e(b)}는 서로 반대예요. 하나만 켜 주세요.</div>`).join("")}
      ${list.map((p) => {
        const on = this.data.on[p.id];
        const st = this.data.stats[p.id] || {};
        return `<div class="zsm-card ${on ? "on" : ""}">
          <div class="zsm-card-top"><strong>${e(p.title)}</strong><span class="zsm-tag">${p.tags.map((t) => "#" + e(t)).join(" ")}</span>
            <button class="zsm-switch ${on ? "on" : ""}" data-act="toggle" data-id="${e(p.id)}" aria-label="켜기"></button></div>
          <p>${e(p.desc || "")}</p>
          <div class="zsm-row">
            ${on ? this.scopeDropdown(p.id, on, names) : ""}
            <button class="zsm-mini ${st.liked ? "liked" : ""}" data-act="like" data-id="${e(p.id)}">${st.liked ? "♥" : "♡"} 효과 있었어요</button>
            ${p.custom ? `<button class="zsm-mini" data-act="share" data-id="${e(p.id)}">공유 코드 복사</button>
              <button class="zsm-mini" data-act="edit-patch" data-id="${e(p.id)}">고치기</button>
              <button class="zsm-mini" data-act="del-patch" data-id="${e(p.id)}">삭제</button>` : ""}
          </div>
          ${this.ui.copied === p.id ? `<div class="zsm-tag">복사했어요. 다른 사람이 "공유 코드로 가져오기"에 붙여 넣으면 돼요.</div>` : ""}
        </div>`;
      }).join("") || `<div class="zsm-empty">맞는 패치가 없어요.</div>`}
      <div class="zsm-row"><button class="zsm-btn" data-act="new-patch">내 패치 만들기</button><button class="zsm-btn" data-act="import">공유 코드로 가져오기</button></div>`;
  },

  // 적용 범위 드롭다운. 대화 장면 설정 화면의 드롭다운과 같은 모양 (버튼과 목록이 이어지고 끝이 둥글다)
  scopeDropdown(id, on, names) {
    const e = ZSC.util.escape;
    const options = [["all", "모든 대화방"], ["room", "이 대화방만"], ...names.map((n) => ["char:" + n, this.josa(n, "이/가") + " 나올 때만"])];
    const value = on.scope === "char" ? "char:" + on.char : on.scope;
    const current = options.find(([v]) => v === value) || options[0];
    const open = this.ui.dd === id;
    return `<div class="zsm-dd ${open ? "open" : ""}">
      <button class="zsm-dd-btn" data-act="dd" data-id="${e(id)}"><span>${e(current[1])}</span></button>
      ${open ? `<div class="zsm-dd-list" role="listbox">${options.map(([v, label]) =>
        `<button role="option" class="${v === value ? "on" : ""}" data-act="scope" data-id="${e(id)}" data-v="${e(v)}">${e(label)}</button>`).join("")}</div>` : ""}
    </div>`;
  },

  renderPatchForm() {
    const e = ZSC.util.escape;
    const f = this.ui.form;
    return `
      <label class="zsm-label">제목</label><input class="zsm-input" data-field="title" value="${e(f.title || "")}" placeholder="예: 존댓말 유지">
      <label class="zsm-label">효과 태그</label>
      <div class="zsm-row">${[...new Set([...this.allTags(), ...(f.tags || [])])].map((t) => `<button class="zsm-chip ${(f.tags || []).includes(t) ? "on" : ""}" data-form-tag="${e(t)}">${e(t)}</button>`).join("")}</div>
      <div class="zsm-row"><input class="zsm-input" data-field="newTag" value="${e(f.newTag || "")}" placeholder="새 태그 (예: 존댓말, 추리)" style="flex:1;width:auto"><button class="zsm-btn" data-act="add-tag">태그 추가</button></div>
      <label class="zsm-label">한 줄 설명</label><input class="zsm-input" data-field="desc" value="${e(f.desc || "")}" placeholder="어떤 효과가 있는지 적어 주세요">
      <label class="zsm-label">지시문 ({char}라고 쓰면 캐릭터 이름으로 바뀌어요)</label>
      <textarea class="zsm-area" data-field="text" placeholder="AI에게 붙일 문장">${e(f.text || "")}</textarea>
      ${f.error ? `<div class="zsm-error">${e(f.error)}</div>` : ""}
      <div class="zsm-row"><button class="zsm-btn primary" data-act="save-patch">저장</button><button class="zsm-btn" data-act="cancel">취소</button></div>`;
  },

  render_people() {
    const e = ZSC.util.escape;
    const f = this.ui.form;
    if (f && f.type === "person") {
      return `
        <label class="zsm-label">사진 (선택, 대화에 이 인물이 나오면 프로필 사진으로 써요)</label>
        <div class="zsm-row">${f.photo ? `<img class="zsm-photo" src="${e(f.photo)}" alt="">` : ""}<label class="zsm-btn" style="line-height:32px">내 기기에서 올리기<input type="file" accept="image/*" data-field="photo" hidden></label></div>
        <label class="zsm-label">이름</label><input class="zsm-input" data-field="name" value="${e(f.name || "")}">
        <label class="zsm-label">부르는 말 (쉼표로 여러 개)</label><input class="zsm-input" data-field="nick" value="${e(f.nick || "")}" placeholder="예: 서연이, 선배">
        <label class="zsm-label">설명</label><textarea class="zsm-area" data-field="desc" placeholder="외모, 성격, 나와의 관계">${e(f.desc || "")}</textarea>
        ${f.error ? `<div class="zsm-error">${e(f.error)}</div>` : ""}
        <div class="zsm-row"><button class="zsm-btn primary" data-act="save-person">저장</button><button class="zsm-btn" data-act="cancel">취소</button></div>`;
    }
    return `${this.data.people.map((c, i) => `
      <div class="zsm-card"><div class="zsm-card-top">
        ${c.photo ? `<img class="zsm-photo" src="${e(c.photo)}" alt="">` : ""}
        <div style="min-width:0;flex:1"><strong>${e(c.name)}</strong>${c.nick ? ` <span class="zsm-tag">${e(c.nick)}</span>` : ""}<p>${e(c.desc)}</p></div>
        <div style="margin-left:auto;display:flex;flex:none;align-self:flex-start"><button class="zsm-mini" data-act="edit-person" data-i="${i}">고치기</button><button class="zsm-mini" data-act="del-person" data-i="${i}">삭제</button></div>
      </div></div>`).join("") || `<div class="zsm-empty">이야기에 내가 넣은 인물을 저장해 두면, 대화에 이름이 나올 때 설명을 같이 보내요.</div>`}
      <div class="zsm-row"><button class="zsm-btn" data-act="new-person">인물 추가</button></div>`;
  },

  render_events() {
    const e = ZSC.util.escape;
    const f = this.ui.form;
    if (f && f.type === "event") {
      return `
        <label class="zsm-label">사건 이름</label><input class="zsm-input" data-field="title" value="${e(f.title || "")}" placeholder="예: 옥상에서 들킨 비밀">
        <label class="zsm-label">내용</label><textarea class="zsm-area" data-field="text" placeholder="무슨 일이 있었는지, 또는 이야기가 흘러갔으면 하는 방향">${e(f.text || "")}</textarea>
        <button class="zsm-mini" data-act="from-last" style="align-self:flex-start">최근 대사로 채우기</button>
        <label class="zsm-label">상태</label>
        <div class="zsm-row">
          <button class="zsm-chip ${f.status === "open" ? "on" : ""}" data-status="open">미해결 · 이 방향으로 이어 가기</button>
          <button class="zsm-chip ${f.status !== "open" ? "on" : ""}" data-status="done">해결 · 지난 일로 기억하기</button>
        </div>
        ${f.status === "open" ? "" : `<label class="zsm-label">핵심 단어 (쉼표로 여러 개, 이 단어가 나오면 붙여요)</label>
          <input class="zsm-input" data-field="keys" value="${e(f.keys || "")}" placeholder="예: 옥상, 비밀, 편지">`}
        ${f.error ? `<div class="zsm-error">${e(f.error)}</div>` : ""}
        <div class="zsm-row"><button class="zsm-btn primary" data-act="save-event">저장</button><button class="zsm-btn" data-act="cancel">취소</button></div>`;
    }
    const sorted = this.data.events.map((ev, i) => ({ ev, i })).sort((a, b) => (a.ev.status === "open" ? 0 : 1) - (b.ev.status === "open" ? 0 : 1));
    return `${sorted.map(({ ev, i }) => `
      <div class="zsm-card ${ev.status === "open" ? "on" : ""}">
        <div class="zsm-card-top"><strong>${e(ev.title)}</strong>
          <button class="zsm-status ${ev.status === "open" ? "open" : ""}" data-act="flip" data-i="${i}" title="눌러서 바꾸기">${ev.status === "open" ? "미해결" : ev.auto ? "해결 · 대화에서 풀림" : "해결"}</button>
          <span style="margin-left:auto"><button class="zsm-mini" data-act="edit-event" data-i="${i}">고치기</button><button class="zsm-mini" data-act="del-event" data-i="${i}">삭제</button></span></div>
        <p>${e(ev.text)}</p>
        ${ev.status === "open" ? "" : ev.keys ? `<span class="zsm-tag">${String(ev.keys).split(",").map((k) => "#" + e(k.trim())).join(" ")}</span>` : ""}
      </div>`).join("") || `<div class="zsm-empty">미해결 사건은 이야기가 그쪽으로 흘러가게 매번 같이 보내고,<br>해결된 사건은 핵심 단어가 나올 때 기억으로 보내요.</div>`}
      <div class="zsm-row"><button class="zsm-btn" data-act="new-event">사건 추가</button></div>`;
  },

  demoStyle() {
    const { size, shape } = this.data.view;
    const h = shape === "tall" ? Math.round(size * 4 / 3) : size;
    const r = shape === "circle" ? "999px" : Math.max(6, Math.round(size * 0.18)) + "px";
    return `width:${size}px;height:${h}px;border-radius:${r};`;
  },

  render_view() {
    const { size, shape } = this.data.view;
    const shapes = [["circle", "동그라미"], ["rounded", "둥근 네모"], ["tall", "세로 네모"]];
    const sample = (document.querySelector('[role="log"] img[alt].size-8:not(.ml-auto img)') || {}).src || "";
    return `
      <div class="zsm-view-demo"><i style="${this.demoStyle()}background-image:url('${ZSC.util.escape(sample)}')"></i><span class="zsm-label">캐릭터 대사 옆 프로필 사진이 이렇게 보여요.</span></div>
      <label class="zsm-label">모양</label>
      <div class="zsm-row">${shapes.map(([id, label]) => `<button class="zsm-chip ${shape === id ? "on" : ""}" data-shape="${id}">${label}</button>`).join("")}</div>
      <label class="zsm-label">크기 ${size}px</label>
      <input type="range" min="32" max="120" step="4" value="${size}" data-field="size" style="width:100%">
      <div class="zsm-row"><button class="zsm-mini" data-act="view-reset">원래대로</button></div>`;
  },

  // ---------- 입력 처리 ----------
  onInput(event) {
    const field = event.target.dataset.field;
    if (!field) return;
    if (field === "query") { this.ui.query = event.target.value; this.renderKeepFocus(event.target); return; }
    if (field === "size") {
      this.data.view.size = Number(event.target.value);
      this.applyView();
      this.save("view");
      const label = event.target.previousElementSibling;
      if (label) label.textContent = `크기 ${this.data.view.size}px`;
      const demo = this.panel.querySelector(".zsm-view-demo i");
      if (demo) demo.style.cssText = this.demoStyle() + `background-image:${demo.style.backgroundImage}`;
      return;
    }
    if (this.ui.form && field !== "photo") this.ui.form[field] = event.target.value;
  },
  renderKeepFocus(el) {
    const pos = el.selectionStart;
    this.render();
    const again = this.panel.querySelector(`[data-field="${el.dataset.field}"]`);
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  },
  async onChange(event) {
    const t = event.target;
    if (t.dataset.field === "photo" && t.files[0]) {
      this.ui.form.photo = await this.shrink(t.files[0]);
      this.render();
    }
  },
  // 사진은 작게 줄여 저장한다.
  shrink(file) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const s = 256 / Math.max(img.width, img.height);
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * Math.min(1, s));
        c.height = Math.round(img.height * Math.min(1, s));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        resolve(c.toDataURL("image/jpeg", 0.85));
      };
      img.src = URL.createObjectURL(file);
    });
  },

  encode(p) {
    const json = JSON.stringify({ title: p.title, tags: p.tags, desc: p.desc, text: p.text });
    return "ZSP1:" + btoa(String.fromCharCode(...new TextEncoder().encode(json)));
  },
  decode(code) {
    const body = String(code).trim().replace(/^ZSP1:/, "");
    const bytes = Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
    const p = JSON.parse(new TextDecoder().decode(bytes));
    if (!p || !p.title || !p.text) throw new Error("bad");
    return { title: String(p.title), tags: Array.isArray(p.tags) ? p.tags.map((t) => String(t).trim().slice(0, 12)).filter(Boolean) : [], desc: String(p.desc || ""), text: String(p.text) };
  },
  addCustom(p, id) {
    const patch = { ...p, id: id || "my-" + Date.now().toString(36), custom: true };
    const i = this.data.custom.findIndex((x) => x.id === patch.id);
    if (i >= 0) this.data.custom[i] = patch; else this.data.custom.push(patch);
    return this.save("custom");
  },

  async onClick(event) {
    const t = event.target.closest("button");
    if (!t) { if (this.ui.dd) { this.ui.dd = null; this.render(); } return; }
    const d = t.dataset;
    const f = this.ui.form;
    if (d.tab) { this.ui.tab = d.tab; this.ui.form = null; }
    if (d.tag !== undefined && !d.formTag) this.ui.tag = d.tag;
    if (d.formTag) f.tags = f.tags.includes(d.formTag) ? f.tags.filter((x) => x !== d.formTag) : [...f.tags, d.formTag];
    if (d.status) f.status = d.status;
    if (d.shape) { this.data.view.shape = d.shape; this.applyView(); await this.save("view"); }
    if (d.act !== "dd") this.ui.dd = null;
    switch (d.act) {
      case "dd": this.ui.dd = this.ui.dd === d.id ? null : d.id; break;
      case "scope": {
        const v = d.v;
        this.data.on[d.id] = v.startsWith("char:") ? { scope: "char", char: v.slice(5) } : { scope: v, room: this.room() };
        await this.save("on"); this.placeFab(); break;
      }
      case "close": return this.toggle(false);
      case "preview": this.ui.preview = !this.ui.preview; break;
      case "cancel": this.ui.form = null; break;
      case "toggle":
        if (this.data.on[d.id]) delete this.data.on[d.id];
        else this.data.on[d.id] = { scope: "all" };
        await this.save("on"); this.placeFab(); break;
      case "like": {
        const st = this.data.stats[d.id] || {};
        this.data.stats[d.id] = { ...st, liked: !st.liked };
        await this.save("stats"); break;
      }
      case "share":
        await navigator.clipboard.writeText(this.encode(this.patch(d.id))).catch(() => {});
        this.ui.copied = d.id; break;
      case "del-patch":
        this.data.custom = this.data.custom.filter((p) => p.id !== d.id);
        delete this.data.on[d.id];
        await this.save("custom"); await this.save("on"); break;
      case "add-tag": {
        const t = String(f.newTag || "").trim().replace(/^#/, "").slice(0, 12);
        if (t && !f.tags.includes(t)) f.tags.push(t);
        f.newTag = "";
        break;
      }
      case "new-patch": this.ui.form = { type: "patch", tags: [] }; break;
      case "edit-patch": { const p = this.patch(d.id); this.ui.form = { type: "patch", ...p, tags: [...p.tags], editId: p.id }; break; }
      case "save-patch": {
        if (!f.title || !String(f.title).trim() || !f.text || !String(f.text).trim()) { f.error = "제목과 지시문을 적어 주세요."; break; }
        if (ZSC.storyRules.forbidden(f.title + f.desc + f.text)) { f.error = "안전 정책을 피하려는 문장이 있어서 저장할 수 없어요."; break; }
        await this.addCustom({ title: f.title.trim(), tags: f.tags, desc: (f.desc || "").trim(), text: f.text.trim() }, f.editId);
        this.ui.form = null; this.ui.tag = "mine"; break;
      }
      case "import": this.ui.form = { type: "import" }; break;
      case "import-save": {
        try {
          const p = this.decode(f.code || "");
          if (ZSC.storyRules.forbidden(p.title + p.desc + p.text)) { f.error = "안전 정책을 피하려는 문장이 있어서 가져올 수 없어요."; break; }
          await this.addCustom(p);
          this.ui.form = null; this.ui.tag = "mine";
        } catch { f.error = "코드를 읽지 못했어요. 처음부터 끝까지 그대로 붙여 넣었는지 확인해 주세요."; }
        break;
      }
      case "new-person": this.ui.form = { type: "person" }; break;
      case "edit-person": this.ui.form = { type: "person", ...this.data.people[d.i], editIndex: Number(d.i) }; break;
      case "del-person": this.data.people.splice(Number(d.i), 1); await this.save("people"); break;
      case "save-person": {
        if (!f.name || !f.name.trim() || !f.desc || !f.desc.trim()) { f.error = "이름과 설명을 적어 주세요."; break; }
        const person = { name: f.name.trim(), nick: (f.nick || "").trim(), desc: f.desc.trim(), photo: f.photo || "" };
        if (f.editIndex >= 0) this.data.people[f.editIndex] = person; else this.data.people.push(person);
        await this.save("people"); this.ui.form = null; break;
      }
      case "new-event": this.ui.form = { type: "event", status: "open" }; break;
      case "edit-event": this.ui.form = { type: "event", ...this.data.events[d.i], editIndex: Number(d.i) }; break;
      case "del-event": this.data.events.splice(Number(d.i), 1); await this.save("events"); break;
      case "flip": {
        const ev = this.data.events[d.i];
        ev.status = ev.status === "open" ? "done" : "open";
        ev.auto = false;
        if (ev.status === "done" && !ev.keys) ev.keys = ev.title.split(/\s+/).filter((w) => w.length >= 2).join(", ");
        await this.save("events"); break;
      }
      case "from-last": f.text = this.lastLine(); break;
      case "save-event": {
        if (!f.title || !f.title.trim() || !f.text || !f.text.trim()) { f.error = "사건 이름과 내용을 적어 주세요."; break; }
        if (f.status !== "open" && !(f.keys || "").trim()) { f.error = "해결된 사건은 언제 떠올릴지 핵심 단어를 적어 주세요."; break; }
        const ev = { title: f.title.trim(), text: f.text.trim(), status: f.status === "open" ? "open" : "done", keys: (f.keys || "").trim() };
        if (f.editIndex >= 0) this.data.events[f.editIndex] = ev; else this.data.events.push(ev);
        await this.save("events"); this.ui.form = null; break;
      }
      case "view-reset": this.data.view = { size: 32, shape: "circle" }; this.applyView(); await this.save("view"); break;
      default: break;
    }
    if (d.act !== "share") this.ui.copied = null;
    this.render();
  },

  // ---------- 시작 ----------
  async mount() {
    if (this.mounted || !document.querySelector('textarea[name="message"]')) return;
    this.mounted = true;
    this.roomId = await this.resolveRoom();
    await this.load();
    // 제타 안에서 다른 대화방으로 옮겨 가도 대화창이 새로 열리지 않을 수 있어서 가끔 다시 확인한다.
    setInterval(async () => {
      const id = await this.resolveRoom();
      if (id === this.roomId) return;
      this.roomId = id;
      await this.load();
      this.applyView(); this.placeFab();
      if (this.ui.open) this.render();
    }, 2000);
    this.injectStyle();
    this.listenSend();
    chrome.storage.onChanged.addListener(() => this.load().then(() => { this.applyView(); this.placeFab(); }));
    const tick = () => { this.foldBubbles(); this.watchResolved(); this.applyView(); this.placeFab(); };
    // 답변이 흘러나오는 동안에도 멈추지 않게, 미루기 대신 최대 0.1초에 한 번씩 돌린다.
    let timer = null;
    let last = 0;
    const schedule = () => {
      if (timer) return;
      const wait = Math.max(0, 100 - (Date.now() - last));
      timer = setTimeout(() => { timer = null; last = Date.now(); tick(); }, wait);
    };
    new MutationObserver(schedule)
      .observe(document.body, { childList: true, subtree: true, characterData: true });
    addEventListener("resize", () => this.placeFab());
    // 입력창 높이가 바뀌면 버튼도 따라 올라간다.
    document.addEventListener("input", () => this.placeFab(), true);
    tick();
  },
};

// 대화창은 늦게 그려지므로 입력창이 생길 때까지 기다린다.
(function start() {
  if (document.querySelector('textarea[name="message"]')) { ZSC.story.mount(); return; }
  const wait = new MutationObserver(() => {
    if (document.querySelector('textarea[name="message"]')) { wait.disconnect(); ZSC.story.mount(); }
  });
  wait.observe(document.documentElement, { childList: true, subtree: true });
})();
