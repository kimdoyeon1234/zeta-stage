// [P0] 제작자용 기본 편집기
// 플롯 편집 페이지(/plots/{id}/edit)의 "소개" 탭, "소개글" 구역 아래에 "제타 스테이지" 카드를 붙인다.
// 작가는 코딩 없이 캐릭터 정보·이미지·분위기·날씨·소리를 정하고, 오른쪽에서 바로 미리 본다.
// 저장한 결과는 같은 플롯의 소개 페이지(/profile)에서 원래 소개 대신 보인다.

ZSC.editor = {
  isEditPage() {
    return /\/plots\/[^/]+\/edit/.test(location.pathname);
  },

  mount() {
    if (!this.isEditPage()) return;
    const heading = ZSC.util.findHeading("소개글");
    if (!heading || heading.dataset.zscMounted) return;
    const section = heading.closest("section") || heading.parentElement;
    heading.dataset.zscMounted = "true";
    ZSC.util.applyZetaTheme(document.documentElement);

    // 제타 편집 화면이 실제로 쓰는 클래스(소개글 구역, 임시저장·발행 버튼)를 그대로 써서
    // 확장이 붙인 부분이 원래 화면과 구분되지 않게 한다.
    const z = ZSC.util.ZETA_CLASS;
    const card = document.createElement("section");
    card.className = "zsc-ed-entry " + z.section;
    card.innerHTML = `
      <h3 class="${z.heading}">Creator Studio</h3>
      <div class="${z.box}">
        <section class="zsc-ed-entry-row">
          <div class="flex shrink flex-col gap-1">
            <h4 class="${z.title}">템플릿으로 소개글 꾸미기</h4>
            <span class="${z.caption}">장르 템플릿과 블록으로 소개글을 만들고 마크다운으로 바로 넣어요.
확장이 없는 독자에게도 그대로 보여요.</span>
          </div>
          <button type="button" class="${z.primary}" data-action="studio">디자인 편집기</button>
        </section>
        <section class="zsc-ed-entry-row">
          <div class="flex shrink flex-col gap-1">
            <h4 class="${z.title}">AI로 꾸미기</h4>
            <span class="${z.caption}">원하는 느낌을 적으면 AI가 소개글과 캐릭터를 함께 읽고 게임 오프닝 같은 연출로 만들어요.</span>
            <span class="${z.caption} zsc-ed-entry-status"></span>
          </div>
          <button type="button" class="${z.primary}" data-action="ai">AI로 꾸미기</button>
        </section>
        <div class="zsc-ed-ai-preview" hidden></div>
        <section class="zsc-ed-entry-row">
          <div class="flex shrink flex-col gap-1">
            <h4 class="${z.title}">대화 장면</h4>
            <span class="${z.caption}">캐릭터 표정과 장소 배경을 등록하면 대화 중 상황에 맞춰 프로필 사진이 바뀌어요.</span>
          </div>
          <button type="button" class="${z.secondary}" data-action="scene">장면 설정</button>
        </section>
      </div>`;
    section.after(card);
    card.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.dataset.action === "studio") ZSC.studio.open();
      if (button.dataset.action === "scene") this.openScene();
      if (button.dataset.action === "ai") this.openAi(card);
    });
    this.updateEntryStatus(card);
  },

  // 장면 설정을 열 때 이 작품의 캐릭터 이름(과 사진)을 같이 넘겨서, 설정 화면이 바로 그 캐릭터로 시작하게 한다.
  async openScene() {
    const list = ZSC.studio.readZetaCharacters().map((ch) => ({ name: ch.name, image: ch.image || "" }));
    const cached = await ZSC.util.get(ZSC.studio.charCacheKey(), {});
    Object.keys(cached).forEach((name) => { if (!list.some((ch) => ch.name === name)) list.push({ name, image: "" }); });
    chrome.runtime.sendMessage({ type: "open-scene-setup", characters: list.slice(0, 12) });
  },

  // 처음 만든 "AI로 꾸미기"(원하는 느낌 → 연출)를 편집 화면에서 실행한다.
  // 원문은 독자용 소개 페이지 대신 편집 화면 오른쪽 미리보기에서 가져온다.
  // 소개글과 캐릭터를 따로 꾸미지 않고, 둘 다 읽어서 소개 자리에 연출 하나로 만든다. (작가가 두 번 하지 않게)
  openAi(card) {
    const sectionId = "intro";
    const preview = this.readPreviewText();
    const box = card.querySelector(".zsc-ed-ai-preview");
    ZSC.stage.openEditor({
      sectionId,
      section: ZSC.stage.SECTIONS[sectionId],
      collect: () => ({
        section: sectionId,
        title: preview.title || ZSC.util.getPlotTitle(),
        intro: preview.intro.slice(0, 6000),
        characters: preview.characters.slice(0, 6000),
        images: [...document.querySelectorAll("[data-preview-anchor] img, main img")]
          .map((img) => img.currentSrc || img.src)
          .filter((src, i, all) => src && src.startsWith("https://") && all.indexOf(src) === i)
          .slice(0, 6),
      }),
      onDone: async (html) => {
        box.hidden = false;
        await ZSC.stage.renderFrame(box, html);
        box.scrollIntoView({ behavior: "smooth", block: "start" });
        this.updateEntryStatus(card);
      },
    });
  },

  async updateEntryStatus(card) {
    const saved = await ZSC.util.get(ZSC.stage.storageKey("intro"), null);
    card.querySelector(".zsc-ed-entry-status").textContent = saved
      ? `저장된 연출이 있어요 (${new Date(saved.createdAt).toLocaleString("ko-KR")})`
      : "아직 만든 연출이 없어요.";
  },

  // 편집 화면의 오른쪽 미리보기 패널에 보이는 글을 모은다. (작가가 입력한 내용이 그대로 보이는 곳)
  readPreviewText() {
    const text = (anchor) => {
      const el = document.querySelector(`[data-preview-anchor="${anchor}"]`);
      return el ? el.innerText.trim() : "";
    };
    const characters = [...document.querySelectorAll('[data-preview-anchor^="character"]')]
      .map((el) => el.innerText.trim()).filter(Boolean).join("\n\n");
    return {
      title: text("title").split("\n")[0] || "",
      intro: text("long-description"),
      characters,
    };
  },

  async open() {
    const plotId = ZSC.util.getPlotId();
    const state = {
      profile: (await ZSC.profile.load()) || { world: { genre: "", mood: "", setting: "", summary: "", season: "" }, characters: [] },
      config: Object.assign({ characters: {}, weather: "", light: "", sky: "auto", ambient: "", bgm: "" },
        await ZSC.util.get(ZSC.stage.configKey(), {})),
      stage: await ZSC.util.get(ZSC.stage.storageKey("intro"), null),
      html: null,
    };
    state.html = state.stage ? state.stage.html : null;
    const preview = this.readPreviewText();
    if (!state.config.title) state.config.title = preview.title;

    const modal = document.createElement("div");
    modal.className = "zsc-ed";
    modal.innerHTML = `
      <div class="zsc-ed-panel">
        <header><b>제타 스테이지 연출 편집기</b><button class="zsc-btn" data-action="close">닫기 ✕</button></header>
        <div class="zsc-ed-scroll">
          <section>
            <h4>1. 작품 정보</h4>
            <label>작품 제목<input data-cfg="title"></label>
            <label>소개글·캐릭터 설명 <span class="zsc-hint">(편집 중인 내용을 자동으로 가져왔어요. 고쳐도 돼요)</span>
              <textarea class="zsc-ed-source" rows="6"></textarea></label>
            <button class="zsc-btn" data-action="extract">🤖 AI로 캐릭터 정보 정리</button>
            <p class="zsc-ed-msg" data-msg="extract"></p>
          </section>
          <section>
            <h4>2. 캐릭터</h4>
            <div class="zsc-ed-chars"></div>
            <button class="zsc-btn" data-action="add-char">+ 캐릭터 직접 추가</button>
          </section>
          <section>
            <h4>3. 분위기와 내용</h4>
            <label>원하는 느낌<textarea class="zsc-ed-vibe" rows="3" placeholder="예) 겨울밤 게임 오프닝처럼. 눈이 내리고, 제목이 천천히 떠오른 뒤 캐릭터가 한 명씩 나오게."></textarea></label>
            <label>꼭 들어갈 내용 <span class="zsc-hint">(글자 그대로 들어가요)</span><textarea class="zsc-ed-content" rows="3"></textarea></label>
          </section>
          <section>
            <h4>4. 배경·효과·소리</h4>
            <div class="zsc-ed-grid">
              <label>날씨<select data-cfg="weather">
                <option value="">없음</option><option value="snow">눈</option><option value="rain">비</option>
                <option value="sakura">벚꽃</option><option value="fireflies">반딧불</option><option value="sparkle">반짝임</option></select></label>
              <label>조명<select data-cfg="light">
                <option value="">없음</option><option value="spotlight">스포트라이트</option>
                <option value="warm">따뜻하게</option><option value="cold">차갑게</option></select></label>
              <label>하늘<select data-cfg="sky">
                <option value="auto">보는 사람 시간대에 맞춤</option><option value="dawn">새벽</option><option value="day">낮</option>
                <option value="evening">저녁</option><option value="night">밤</option></select></label>
              <label>환경음<select data-cfg="ambient">
                <option value="">없음</option><option value="rain">빗소리</option><option value="wind">바람</option>
                <option value="fire">모닥불</option><option value="waves">파도</option></select></label>
            </div>
            <label>BGM 음원 주소 <span class="zsc-hint">(mp3 등 직접 재생되는 링크, 저작권이 있는 곡은 피해 주세요)</span><input data-cfg="bgm" placeholder="https://..."></label>
          </section>
        </div>
        <footer>
          <p class="zsc-ed-msg" data-msg="main"></p>
          <button class="zsc-btn" data-action="basic">기본 연출로 미리보기</button>
          <button class="zsc-btn zsc-primary" data-action="generate">✨ AI로 연출 만들기</button>
          <button class="zsc-btn zsc-primary" data-action="save">저장</button>
        </footer>
      </div>
      <div class="zsc-ed-preview">
        <div class="zsc-ed-preview-bar">미리보기 <span class="zsc-hint">마우스를 움직여 보세요</span></div>
        <div class="zsc-ed-preview-frame"></div>
      </div>`;
    document.body.appendChild(modal);

    const $ = (sel) => modal.querySelector(sel);
    const msg = (name, text, error) => {
      const box = modal.querySelector(`[data-msg="${name}"]`);
      box.textContent = text || "";
      box.classList.toggle("zsc-error", !!error);
    };
    $(".zsc-ed-source").value = [preview.intro, preview.characters].filter(Boolean).join("\n\n");
    if (state.stage) {
      $(".zsc-ed-vibe").value = state.stage.vibe || "";
      $(".zsc-ed-content").value = state.stage.content || "";
    }
    modal.querySelectorAll("[data-cfg]").forEach((input) => {
      input.value = state.config[input.dataset.cfg] || input.value;
      input.addEventListener("input", () => {
        state.config[input.dataset.cfg] = input.value;
        this.refresh(state, $);
      });
    });

    this.renderChars(state, $);
    this.refresh(state, $);

    modal.addEventListener("click", async (event) => {
      const action = event.target.dataset.action;
      if (!action) return;
      if (action === "close") modal.remove();

      if (action === "extract") {
        event.target.disabled = true;
        msg("extract", "정리하는 중… (30초쯤)");
        const source = $(".zsc-ed-source").value;
        const result = await chrome.runtime.sendMessage({
          type: "extract-profile",
          payload: { title: state.config.title, intro: source, characters: source },
        });
        event.target.disabled = false;
        if (!result || !result.ok) return msg("extract", (result && result.error) || "정리에 실패했어요.", true);
        // 작가가 이미 넣어 둔 이미지는 이름으로 이어 붙인다.
        result.profile.characters.forEach((c) => {
          const old = state.profile.characters.find((o) => o.name === c.name);
          c.images = old ? old.images : [];
        });
        state.profile = result.profile;
        msg("extract", `캐릭터 ${state.profile.characters.length}명을 정리했어요. 아래에서 고칠 수 있어요.`);
        this.renderChars(state, $);
        this.refresh(state, $);
      }

      if (action === "add-char") {
        state.profile.characters.push({
          name: "새 캐릭터", age: "", gender: "", height_cm: 165, affiliation: "", appearance: "",
          personality: [], personality_detail: "", likes: [], dislikes: [], speech_style: "", sample_line: "", relations: [], images: [],
        });
        this.renderChars(state, $);
        this.refresh(state, $);
      }

      if (action === "basic") {
        state.html = this.basicStageHtml();
        this.refresh(state, $, true);
        msg("main", "AI 없이 키트로 만든 기본 연출이에요. 마음에 들면 저장하세요.");
      }

      if (action === "generate") {
        const vibe = $(".zsc-ed-vibe").value.trim();
        if (!vibe) return msg("main", "원하는 느낌을 한 줄이라도 적어 주세요.", true);
        event.target.disabled = true;
        msg("main", "AI가 연출을 만드는 중… (1~2분)");
        const source = $(".zsc-ed-source").value;
        const result = await chrome.runtime.sendMessage({
          type: "generate-stage",
          payload: {
            section: "intro", title: state.config.title, intro: source, characters: "",
            vibe, content: $(".zsc-ed-content").value.trim(), options: [],
            images: state.profile.characters.flatMap((c) => this.imageOf(state, c) ? [this.imageOf(state, c)] : [])
              .filter((src) => src.startsWith("https://")),
            profile: state.profile, config: this.configForAI(state),
          },
        });
        event.target.disabled = false;
        if (!result || !result.ok) return msg("main", (result && result.error) || "만들기에 실패했어요.", true);
        state.html = result.html;
        this.refresh(state, $, true);
        msg("main", "다 만들었어요. 마음에 들면 저장하세요.");
      }

      if (action === "save") {
        await ZSC.util.set(ZSC.profile.storageKey(), { ...state.profile, updatedAt: Date.now() });
        await ZSC.util.set(ZSC.stage.configKey(), state.config);
        if (state.html) {
          await ZSC.util.set(ZSC.stage.storageKey("intro"), {
            html: state.html, vibe: $(".zsc-ed-vibe").value.trim(),
            content: $(".zsc-ed-content").value.trim(), createdAt: Date.now(),
          });
        }
        msg("main", state.html
          ? `저장했어요. 소개 페이지(${location.origin}/ko/plots/${plotId}/profile)에서 보여요.`
          : "설정을 저장했어요. 연출을 만들거나 기본 연출을 고른 뒤 다시 저장해 주세요.");
        const entry = document.querySelector(".zsc-ed-entry");
        if (entry) this.updateEntryStatus(entry);
      }
    });
  },

  imageOf(state, c) {
    const cfg = state.config.characters[c.name] || {};
    return cfg.image || (c.images && c.images[0]) || "";
  },

  // AI 프롬프트에는 이미지 원본(data URL)을 넣지 않는다. 너무 길고, 키트가 화면에서 직접 쓰면 된다.
  configForAI(state) {
    const copy = JSON.parse(JSON.stringify(state.config));
    Object.values(copy.characters || {}).forEach((c) => {
      if (c.image && c.image.startsWith("data:")) c.image = "(작가가 올린 이미지, ZS.data.config에 있음)";
    });
    return copy;
  },

  // 캐릭터별 편집 칸: 이름, 키, 나이, 성격, 대표 대사, 이미지
  renderChars(state, $) {
    const box = $(".zsc-ed-chars");
    const e = ZSC.util.escape;
    const attr = (t) => e(t).replace(/"/g, "&quot;");
    if (!state.profile.characters.length) {
      box.innerHTML = `<p class="zsc-hint">"AI로 캐릭터 정보 정리"를 누르거나 직접 추가해 주세요.</p>`;
      return;
    }
    box.innerHTML = state.profile.characters.map((c, i) => {
      const img = this.imageOf(state, c);
      return `
        <div class="zsc-ed-char" data-i="${i}">
          <div class="zsc-ed-char-row">
            <label>이름<input data-f="name" value="${attr(c.name)}"></label>
            <label>키(cm)<input data-f="height_cm" type="number" value="${c.height_cm || ""}"></label>
            <label>나이<input data-f="age" value="${attr(c.age)}"></label>
          </div>
          <label>성격 <span class="zsc-hint">(쉼표로 구분)</span><input data-f="personality" value="${attr(c.personality.join(", "))}"></label>
          <label>대표 대사<input data-f="sample_line" value="${attr(c.sample_line)}"></label>
          <label>이미지 주소 또는 파일
            <div class="zsc-ed-char-row"><input data-f="image" value="${img.startsWith("data:") ? "(올린 파일)" : attr(img)}" placeholder="https://...">
            <input data-f="file" type="file" accept="image/*"></div></label>
        </div>`;
    }).join("");

    const charCfg = (c) => (state.config.characters[c.name] = state.config.characters[c.name] || {});
    box.querySelectorAll(".zsc-ed-char").forEach((row) => {
      const c = state.profile.characters[Number(row.dataset.i)];
      row.addEventListener("change", async (event) => {
        const f = event.target.dataset.f;
        const v = event.target.value;
        if (f === "name") {
          // 이름이 바뀌면 작가 설정도 새 이름으로 옮긴다.
          if (state.config.characters[c.name]) {
            state.config.characters[v] = state.config.characters[c.name];
            delete state.config.characters[c.name];
          }
          c.name = v;
        }
        if (f === "height_cm") c.height_cm = Number(v) || 0;
        if (f === "age" || f === "sample_line") c[f] = v;
        if (f === "personality") c.personality = v.split(",").map((t) => t.trim()).filter(Boolean);
        if (f === "image" && !v.startsWith("(")) charCfg(c).image = v.trim();
        if (f === "file" && event.target.files[0]) charCfg(c).image = await this.readFile(event.target.files[0]);
        if (f === "image" || f === "file" || f === "name") this.renderChars(state, $);
        this.refresh(state, $);
      });
    });
  },

  readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  // 설정이 바뀔 때마다 미리보기를 다시 그린다. 너무 자주 그리지 않게 0.4초 모은다.
  refresh(state, $, now) {
    clearTimeout(this.timer);
    const draw = () => {
      const html = state.html || this.basicStageHtml();
      const data = {
        profile: state.profile,
        config: state.config,
      };
      this.renderPreview($(".zsc-ed-preview-frame"), html, data);
    };
    if (now) draw();
    else this.timer = setTimeout(draw, 400);
  },

  renderPreview(box, html, data) {
    box.innerHTML = "";
    const frame = document.createElement("iframe");
    frame.src = chrome.runtime.getURL("sandbox.html");
    box.appendChild(frame);
    const onMessage = (event) => {
      if (event.source !== frame.contentWindow) return;
      if (event.data.type === "zsc-ready") frame.contentWindow.postMessage({ type: "zsc-render", html, data }, "*");
      if (event.data.type === "zsc-height") frame.style.height = Math.min(Math.max(event.data.height, 300), 4000) + "px";
    };
    window.addEventListener("message", onMessage);
    // 미리보기를 다시 그리면 이전 iframe의 리스너는 필요 없다.
    if (this.lastListener) window.removeEventListener("message", this.lastListener);
    this.lastListener = onMessage;
  },

  // AI 없이 키트만으로 만드는 기본 연출. 작가 설정(ZS.data)을 화면에서 읽어 그린다.
  // AI가 실패하거나 키가 없을 때도 작가가 바로 쓸 수 있는 결과를 주기 위한 것.
  basicStageHtml() {
    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>
  body{margin:0;background:#111;color:#eee;font-family:"Pretendard",system-ui,sans-serif}
  .wrap{max-width:640px;margin:0 auto}
  #cards{display:grid;gap:10px;margin-top:12px}
</style></head><body><div class="wrap"><div id="op"></div><div id="cards"></div></div>
<script>
  const d = ZS.data, p = d.profile || { world: {}, characters: [] }, cfg = d.config || {};
  const chars = p.characters || [];
  const img = (c) => ((cfg.characters || {})[c.name] || {}).image || (c.images || [])[0] || "";
  const time = cfg.sky && cfg.sky !== "auto" ? cfg.sky : ZS.timeOfDay();
  const scenes = [{ title: cfg.title || "", text: [p.world.setting, p.world.mood].filter(Boolean).join(" · "), time, weather: cfg.weather }];
  if (p.world.summary) scenes.push({ title: "", text: p.world.summary, time, weather: cfg.weather });
  chars.forEach((c) => scenes.push({ title: c.name, text: c.sample_line ? "“" + c.sample_line + "”" : (c.personality || []).join(" · "), image: img(c), time, weather: cfg.weather }));
  ZS.opening("#op", { scenes });
  if (cfg.light) ZS.light("#op", cfg.light);
  if (cfg.bgm || cfg.ambient) ZS.soundButton("#op", { bgm: cfg.bgm, ambient: cfg.ambient });
  chars.forEach((c) => ZS.profileCard("#cards", c));
<\/script></body></html>`;
  },
};
