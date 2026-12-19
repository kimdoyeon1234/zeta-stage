// [Creator Studio] 소개글 디자인 편집기 화면
// 왼쪽: 디자인(마켓·AI), 텍스트 꾸밈, 블록 구성(디자인마다 다름, 끌어서 순서 변경, 사진 올리기)
// 오른쪽: "확장 사용자 화면"(디자인으로 그린 모습)과 "일반 독자 화면"(제타 마크다운 그대로)을 바꿔 보는 미리보기
// 결과는 제타 소개글 입력창에 넣기만 하고, 저장은 작가가 제타 화면에서 직접 누른다.

Object.assign(ZSC.studio, {
  draftKey() { return "studio:" + ZSC.util.getPlotId(); },

  // 제타 소개글 입력칸에 이미 쓴 글
  introField() { return document.querySelector('textarea[name="about.contents.0.content"]'); },
  // 소개글은 글 칸과 이미지 칸이 번갈아 들어 있다. 글 칸을 차례대로 이어 붙인 것이 지금 소개글이다.
  introFields() { return [...document.querySelectorAll('textarea[name^="about.contents."]')].filter((t) => /^about\.contents\.\d+\.content$/.test(t.name)); },
  introText() { return this.introFields().map((t) => t.value.trim()).filter(Boolean).join("\n\n"); },

  // 블록을 사진 자리에서 끊은 글 조각들. 조각 사이사이에 사진이 하나씩 들어간다. (조각 수 = 사진 수 + 1)
  introParts(blocks, tokens, mark) {
    ZSC.studio._photoSlots = true;
    let md;
    try { md = this.serialize(blocks, tokens); } finally { ZSC.studio._photoSlots = false; }
    const photos = this.photoList(blocks);
    const chunks = md.split(this.PHOTO_SLOT).map((x) => x.replace(/^\s+|\s+$/g, ""));
    const parts = [chunks[0]];
    chunks.slice(1).forEach((chunk, i) => {
      if (i < photos.length) parts.push(chunk);
      else parts[parts.length - 1] = [parts[parts.length - 1], chunk].filter(Boolean).join("\n\n");
    });
    parts[parts.length - 1] += mark || "";
    return { parts, photos: photos.slice(0, parts.length - 1) };
  },

  async open() {
    const saved = await ZSC.util.get(this.draftKey(), null);
    let state = saved;
    // 이미 쓴 소개글이 있으면 그 글로 시작한다. 임시 저장본이 지금 소개글과 같을 때만 임시 저장본을 쓴다. (올린 사진 등이 살아 있게)
    const written = this.introText();
    // 임시 저장본은 그때의 소개글(base)을 기억한다. 소개글이 그 뒤로 안 바뀌었으면 임시 저장본이 더 최신이다.
    const draftFits = saved && (this.sameIntro(this.serialize(saved.blocks, saved.tokens), written) || (saved.base !== undefined && this.sameIntro(saved.base, written)));
    if (written.trim() && !draftFits) state = this.stateFromIntro(written, saved);
    const loadedFromIntro = state && state !== saved;
    const first = this.DESIGNS.find((d) => d.kind === "basic") || this.DESIGNS[0];
    if (!state) state = { design: first.id, tokens: ZSC.studio.defaultTokens(), blocks: this.compositionBlocks(first) };
    state.base = written;
    state.blocks.forEach((b) => { if (b.image) b.image = this.fullImage(b.image); if (b.url) b.url = this.fullImage(b.url); });
    const view = { mode: state.design ? "design" : "plain", width: 640 };
    const esc = ZSC.util.escape;
    const modal = document.createElement("div");
    modal.className = "zsc-ed zsc-st";
    modal.innerHTML = `
      <div class="zsc-ed-panel">
        <header><b>Creator Studio · 소개글 꾸미기</b><button class="zsc-btn" data-action="close">닫기 ✕</button></header>
        <div class="zsc-ed-scroll">
          <section>
            <h4>1. 디자인 <span class="zsc-hint">고르면 그 디자인에 맞게 아래 블록 구성이 바뀌어요</span></h4>
            <div class="zsc-st-designs"></div>
            <details class="zsc-st-colors" hidden></details>
            <div class="zsc-st-row">
              <button class="zsc-btn" data-action="market">디자인 마켓</button>
              <button class="zsc-btn" data-action="ai-design"><svg class="zsc-ico" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9zM19 14l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/></svg>AI로 새 디자인</button>
            </div>
          </section>
          <section class="zsc-st-genre">
            <h4>장르별 구성 <span class="zsc-hint">디자인 없이 글로만 꾸밀 때 쓰는 기본 순서</span></h4>
            <div class="zsc-st-templates">${this.TEMPLATES.map((t) => `
              <button class="zsc-st-tpl" data-template="${t.id}"><b>${t.name}</b><span>${t.hint}</span></button>`).join("")}
            </div>
          </section>
          <section>
            <div class="zsc-st-blocks-head">
              <h4>2. 블록 구성</h4>
              <button class="zsc-btn" data-action="import-chars" title="편집 화면에 입력한 캐릭터 이름·설명·사진을 인물 카드로 가져와요">프롬프트 캐릭터 불러오기</button>
              <button class="zsc-btn zsc-primary" data-action="add-menu">+ 블록 추가</button>
            </div>
            <p class="zsc-hint zsc-st-draghint">⠿를 끌어서 순서를 바꿔요</p>
            <div class="zsc-st-addmenu" hidden></div>
            <div class="zsc-st-blocks"></div>
          </section>
        </div>
        <footer>
          <p class="zsc-ed-msg" data-msg="main"></p>
          <button class="zsc-btn" data-action="draft">임시 저장</button>
          <button class="zsc-btn" data-action="copy">복사</button>
          <button class="zsc-btn zsc-primary" data-action="insert">소개글에 넣기</button>
        </footer>
      </div>
      <div class="zsc-ed-preview">
        <div class="zsc-ed-preview-bar zsc-st-bar">
          <button class="zsc-btn" data-mode="design">확장 사용자 화면</button>
          <button class="zsc-btn" data-mode="plain">일반 독자 화면</button>
          <span class="zsc-st-sep"></span>
          <button class="zsc-btn" data-width="640">PC</button>
          <button class="zsc-btn" data-width="390">모바일</button>
          <span class="zsc-st-px"></span>
          <span class="zsc-st-count"></span>
        </div>
        <div class="zsc-ed-preview-frame">
          <ul class="zsc-st-warn"></ul>
          <div class="zsc-st-stage">
            <i class="zsc-st-resize" data-side="left" title="끌어서 너비 바꾸기"></i>
            <div class="zsc-st-design"></div>
            <article class="zsc-st-md"></article>
            <i class="zsc-st-resize" data-side="right" title="끌어서 너비 바꾸기"></i>
          </div>
        </div>
      </div>
      <div class="zsc-st-sheet" hidden></div>`;
    document.body.appendChild(modal);

    const $ = (sel) => modal.querySelector(sel);
    const msg = (text, error) => {
      $('[data-msg="main"]').textContent = text || "";
      $('[data-msg="main"]').classList.toggle("zsc-error", !!error);
    };
    let saveTimer = null;
    let designTimer = null;
    let lastDesignKey = "";
    let design = null; // 지금 고른 디자인 (블록 이름표에 씀)

    const outputParts = () => {
      const mark = state.design ? this.encodeMark(state.design, design && design.colors ? state.colors : null, this.toContent(state.blocks).order, this.photoList(state.blocks).map((p) => p.code)) : "";
      return this.introParts(state.blocks, state.tokens, mark);
    };
    const output = () => outputParts().parts.filter((x) => x.trim()).join("\n\n");
    const renderDesign = async () => {
      const box = $(".zsc-st-design");
      if (!design) { box.innerHTML = `<p class="zsc-st-empty">디자인을 고르지 않았어요. 확장 사용자도 일반 독자와 같은 글을 봐요.</p>`; lastDesignKey = ""; return; }
      const content = this.toContent(state.blocks);
      if (design.colors && state.colors) content.theme = state.colors;
      const key = design.id + JSON.stringify(content);
      if (key === lastDesignKey) return;
      lastDesignKey = key;
      await ZSC.stage.renderFrame(box, design.html, { content });
    };
    const syncView = () => {
      modal.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("zsc-st-on", b.dataset.mode === view.mode));
      modal.querySelectorAll("[data-width]").forEach((b) => b.classList.toggle("zsc-st-on", Number(b.dataset.width) === view.width));
      $(".zsc-st-design").hidden = view.mode !== "design";
      $(".zsc-st-md").hidden = view.mode !== "plain";
      $(".zsc-st-stage").style.width = view.width + "px";
      $(".zsc-st-md").classList.toggle("zsc-st-mobile", view.width < 500);
      $(".zsc-st-px").textContent = view.width + "px";
      $(".zsc-st-genre").hidden = !!state.design;
    };
    const update = () => {
      const md = output();
      const result = this.check(md, state.blocks);
      // 원문 보기는 제타가 실제로 보여 주는 모습대로: 글 칸과 이미지 칸이 번갈아 나온다. 인물 사진은 이름 바로 아래에 온다.
      const { parts, photos } = outputParts();
      $(".zsc-st-md").innerHTML = parts.map((part, i) => this.renderMarkdown(part)
        + (photos[i] ? `<div class="zsc-st-md-photo"><img src="${esc(photos[i].url)}" alt=""></div>` : "")).join("");
      $(".zsc-st-count").textContent = `${result.chars.toLocaleString()} / 10,000자`;
      $(".zsc-st-count").classList.toggle("zsc-error", result.chars > this.LIMITS.chars || result.images > this.LIMITS.images);
      $(".zsc-st-warn").innerHTML = result.warnings.map((w) => `<li>${esc(w)}</li>`).join("");
      clearTimeout(designTimer);
      designTimer = setTimeout(renderDesign, 400); // 입력할 때마다 다시 그리지 않고 잠깐 멈췄을 때 그린다.
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => ZSC.util.set(this.draftKey(), state), 500);
      return md;
    };
    // 디자인 카드에는 색 대신 그 디자인을 예시 내용으로 작게 그려 보여 준다.
    const renderDesigns = async () => {
      // 기본 템플릿만 늘 보이고, 연출 템플릿과 남이 만든 디자인은 마켓에서 저장하면 여기에 나온다.
      const all = await this.allDesigns();
      const saved = (await this.savedIds()).map((id) => all.find((d) => d.id === id)).filter(Boolean);
      const own = (await this.myDesigns()).filter((d) => !d.imported).slice(0, 6);
      const current = all.find((d) => d.id === state.design);
      const seen = new Set();
      const list = [{ id: "", name: "디자인 없이", genre: "글만" }, ...saved, ...this.DESIGNS.filter((d) => d.kind === "basic"), ...own, current]
        .filter((d) => d && !seen.has(d.id) && seen.add(d.id));
      $(".zsc-st-designs").innerHTML = list.map((d) => `
        <button class="zsc-st-dcard ${d.id === (state.design || "") ? "zsc-st-on" : ""}" data-design="${esc(d.id)}">
          <span class="zsc-st-thumb" data-thumb="${esc(d.id)}"></span>
          <b>${esc(d.name)}</b><span>${saved.includes(d) ? "★ " : ""}${esc(d.genre || (d.builtin ? "" : "내 디자인"))}</span>
        </button>`).join("");
      for (const d of list) await this.renderThumb(modal.querySelector(`[data-thumb="${CSS.escape(d.id)}"]`), d.id ? d : null);
    };
    const syncTokens = () => modal.querySelectorAll("[data-token]").forEach((sel) => { sel.value = state.tokens[sel.dataset.token]; });
    const renderAddMenu = () => {
      const spec = this.designSpec(design);
      const allowed = spec ? [...new Set(spec.map(([type]) => type))] : Object.keys(this.BLOCKS);
      $(".zsc-st-addmenu").innerHTML = allowed
        .map((type) => `<button class="zsc-btn" data-add="${type}">${esc(this.blockName(type, design))}</button>`).join("");
    };
    const renderBlocks = () => {
      $(".zsc-st-blocks").innerHTML = state.blocks.map((b) => this.blockEditor(b, design)).join("");
      renderAddMenu();
      update();
    };
    // 기본 템플릿은 색을 고를 수 있다: 프리셋 3개 + 배경·카드·글자·포인트·네온 색 + 네온 세기
    const COLOR_LABELS = { bg: "배경", card: "카드", text: "글자", point: "포인트", glow: "네온" };
    const sameTheme = (a, b) => a && b && this.THEME_KEYS.every((k) => a[k] === b[k]) && +a.g === +b.g;
    const renderColors = () => {
      const box = $(".zsc-st-colors");
      box.hidden = !(design && design.colors);
      if (box.hidden) { box.innerHTML = ""; return; }
      if (!state.colors) state.colors = this.presetTheme(design.colors[0]);
      const t = state.colors;
      const preset = design.colors.find((row) => sameTheme(t, this.presetTheme(row)));
      box.innerHTML = `
        <summary class="zsc-st-colors-head">
          <b>색 설정</b>
          <span class="zsc-st-sw">${this.THEME_KEYS.map((k) => `<i style="background:${esc(t[k])}"></i>`).join("")}</span>
          <span class="zsc-st-colors-name">${esc(preset ? preset[0] : "직접 고른 색")}</span>
          <span class="zsc-st-chev"></span>
        </summary>
        <div class="zsc-st-colors-body">
          <div class="zsc-st-presets">${design.colors.map((row, i) => `
            <button class="zsc-st-preset ${preset === row ? "zsc-st-on" : ""}" data-preset="${i}">
              <span class="zsc-st-pv" style="background:${esc(row[1])}"><i style="background:${esc(row[2])}"><b style="background:${esc(row[4])}"></b><u style="background:${esc(row[3])}"></u></i></span>
              <span>${esc(row[0])}</span>
            </button>`).join("")}
          </div>
          <div class="zsc-st-pickers">${this.THEME_KEYS.map((k) => `
            <label><span class="zsc-st-dot" style="background:${esc(t[k])}"><input type="color" data-color="${k}" value="${esc(t[k])}"></span>${COLOR_LABELS[k]}</label>`).join("")}
          </div>
          <label class="zsc-st-glow"><span>네온 세기</span><input type="range" min="0" max="1" step="0.05" data-color="g" value="${esc(String(t.g))}"><em>${Math.round(t.g * 100)}%</em></label>
        </div>`;
    };
    $(".zsc-st-colors").addEventListener("input", (event) => {
      const k = event.target.dataset.color;
      if (!k || !state.colors) return;
      state.colors = Object.assign({}, state.colors, { [k]: k === "g" ? Number(event.target.value) : event.target.value });
      const box = $(".zsc-st-colors");
      modal.querySelectorAll("[data-preset]").forEach((b) => b.classList.toggle("zsc-st-on", sameTheme(state.colors, this.presetTheme(design.colors[b.dataset.preset]))));
      if (k === "g") box.querySelector(".zsc-st-glow em").textContent = Math.round(state.colors.g * 100) + "%";
      else event.target.parentElement.style.background = event.target.value;
      const i = this.THEME_KEYS.indexOf(k);
      if (i >= 0) box.querySelectorAll(".zsc-st-sw i")[i].style.background = event.target.value;
      const on = box.querySelector(".zsc-st-preset.zsc-st-on span:last-child");
      box.querySelector(".zsc-st-colors-name").textContent = on ? on.textContent : "직접 고른 색";
      update();
    });

    const setDesign = async (id) => {
      const before = state.design;
      state.design = id || null;
      design = await this.findDesign(state.design);
      view.mode = state.design ? "design" : "plain";
      lastDesignKey = "";
      // 디자인마다 블록 구성이 달라서, 고른 디자인 순서로 블록을 다시 짠다. 이미 쓴 내용은 같은 종류 블록으로 옮긴다.
      if (before !== state.design) state.colors = design && design.colors ? this.presetTheme(design.colors[0]) : null;
      if (this.designSpec(design) && before !== state.design) {
        state.blocks = this.recompose(state.blocks, this.designSpec(design));
        msg(`"${design.name}" 구성으로 블록을 바꿨어요. 같은 종류 블록에 쓴 내용은 그대로 옮겼어요.`);
      }
      modal.querySelectorAll("[data-design]").forEach((b) => b.classList.toggle("zsc-st-on", b.dataset.design === (state.design || "")));
      renderColors(); syncView(); renderBlocks();
    };

    modal.querySelectorAll("[data-token]").forEach((sel) => sel.addEventListener("change", () => {
      state.tokens[sel.dataset.token] = sel.value;
      update();
    }));
    const blockOf = (el) => {
      const card = el.closest("[data-id]");
      return card ? state.blocks.find((b) => b.id === card.dataset.id) : null;
    };
    $(".zsc-st-blocks").addEventListener("input", (event) => {
      const field = event.target.dataset.field;
      const block = blockOf(event.target);
      if (!field || !block) return;
      block[field] = event.target.value;
      delete block.sample; // 작가가 고친 블록은 더 이상 예시가 아니다.
      if (event.target.dataset.kind === "image") this.refreshImageField(event.target.closest(".zsc-st-img"), block[field]);
      update();
    });
    // 사진 올리기: 너무 큰 사진은 줄여서 저장한다.
    $(".zsc-st-blocks").addEventListener("change", async (event) => {
      if (event.target.type !== "file") return;
      const block = blockOf(event.target);
      const file = event.target.files && event.target.files[0];
      if (!block || !file) return;
      try {
        block[event.target.dataset.field] = await this.readImage(file);
        delete block.sample;
        renderBlocks();
        msg("사진을 넣었어요.");
      } catch (error) { msg(error.message, true); }
    });
    this.enableDragSort($(".zsc-st-blocks"), (ids) => {
      state.blocks.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
      renderBlocks();
    });
    this.enableResize(modal, view, syncView);

    modal.addEventListener("click", async (event) => {
      const target = event.target.closest("button");
      if (!target || target.closest(".zsc-st-sheet")) return;
      const action = target.dataset.action;
      if (action === "close") { update(); modal.remove(); }
      if (target.dataset.design !== undefined) setDesign(target.dataset.design);
      if (target.dataset.preset !== undefined && design && design.colors) {
        state.colors = this.presetTheme(design.colors[Number(target.dataset.preset)]);
        renderColors(); update();
      }
      if (target.dataset.mode) { view.mode = target.dataset.mode; syncView(); }
      if (target.dataset.width) { view.width = Number(target.dataset.width); syncView(); }
      if (action === "add-menu") $(".zsc-st-addmenu").hidden = !$(".zsc-st-addmenu").hidden;
      if (target.dataset.add) {
        const block = this.newBlock(target.dataset.add);
        state.blocks.push(block);
        $(".zsc-st-addmenu").hidden = true;
        renderBlocks();
        const card = modal.querySelector(`[data-id="${block.id}"]`);
        card.scrollIntoView({ block: "center", behavior: "smooth" });
        card.classList.add("zsc-st-new");
      }
      if (action === "import-chars") {
        msg("캐릭터를 불러오는 중이에요.");
        const originals = await this.readOriginalImages();
        const found = this.readZetaCharacters();
        found.forEach((ch) => { if (originals[ch.index]) ch.image = originals[ch.index]; });
        // 소개 탭에서는 프롬프트 탭 입력칸이 화면에 없어서, 프롬프트 탭을 열었을 때 적어 둔 설명을 쓴다.
        const cached = await ZSC.util.get(this.charCacheKey(), {});
        found.forEach((ch) => { if (!ch.desc && cached[ch.name]) ch.desc = cached[ch.name]; });
        if (!found.length) { msg("편집 화면에서 캐릭터를 찾지 못했어요. 프롬프트 탭에서 캐릭터 이름을 먼저 입력해 주세요.", true); return; }
        msg("AI가 캐릭터 설정을 칸별로 정리하는 중이에요. (30초쯤)");
        const failed = await this.structureCharacters(found);
        state.blocks = this.mergeCharacters(state.blocks, found);
        if (!failed) state.blocks = this.mergeRelations(state.blocks, found);
        renderBlocks();
        if (failed) msg(`AI 정리를 못 해서 설명을 그대로 넣었어요. (${failed})`, true);
        else msg("");
      }
      if (action === "market") this.openMarket(modal, { onApply: (d) => { setDesign(d.id); renderDesigns(); msg(`"${d.name}" 디자인을 적용했어요.`); }, onSaved: renderDesigns });
      if (action === "ai-design") this.openAiDesign(modal, state, async (d, blocks) => {
        if (blocks) state.blocks = blocks;
        await setDesign(d.id);
        renderDesigns();
      });
      if (target.dataset.template) {
        const template = this.TEMPLATES.find((t) => t.id === target.dataset.template);
        if (target.dataset.confirm !== "yes") {
          target.dataset.confirm = "yes";
          msg(`지금 내용이 ${template.name} 기본 구성으로 바뀌어요. 한 번 더 누르면 바꿔요.`);
          return;
        }
        delete target.dataset.confirm;
        const next = this.fromTemplate(template);
        state.blocks = next.blocks;
        state.tokens = next.tokens;
        syncTokens(); renderBlocks();
        msg(`${template.name} 구성을 불러왔어요.`);
      }
      const card = target.closest("[data-id]");
      if (card && action === "remove") {
        state.blocks = state.blocks.filter((b) => b.id !== card.dataset.id);
        renderBlocks();
      }
      if (card && action === "clear-image") {
        const block = blockOf(target);
        block[target.dataset.field] = "";
        renderBlocks();
      }
      if (action === "draft") {
        clearTimeout(saveTimer);
        await ZSC.util.set(this.draftKey(), state);
        msg(`${new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })} 임시 저장했어요. 다음에 열면 이어서 고칠 수 있어요.`);
      }
      if (action === "copy") {
        await navigator.clipboard.writeText(update());
        msg("복사했어요. 제타 소개글 입력창에 붙여 넣어 주세요.");
      }
      if (action === "insert") {
        const md = update();
        const result = this.check(md, state.blocks);
        if (result.chars > this.LIMITS.chars || result.images > this.LIMITS.images) {
          msg("제타 소개글 제한을 넘었어요. 글자 수나 이미지를 줄여 주세요.", true);
          return;
        }
        // 한 번 누르면 넣고, 임시 저장하고, 사진을 올린 뒤 닫는다.
        target.disabled = true;
        const { parts, photos } = outputParts();
        if (photos.length) msg("소개글에 넣는 중이에요. 사진을 하나씩 올려요…");
        const done = await this.insertParts(parts, photos);
        if (done === "inserted") {
          state.base = this.introText() || md;
          clearTimeout(saveTimer);
          await ZSC.util.set(this.draftKey(), state);
          modal.remove();
          ZSC.reader.refresh();
          return;
        }
        target.disabled = false;
        await navigator.clipboard.writeText(md);
        msg("소개글 입력창을 못 찾아서 복사해 뒀어요. '나만의 소개글 꾸미기'를 켜고 붙여 넣어 주세요.");
      }
    });

    design = await this.findDesign(state.design);
    if (state.design && !design) state.design = null;
    renderColors();
    syncTokens();
    syncView();
    renderBlocks();
    renderDesigns();
    if (loadedFromIntro) msg("지금 소개글을 블록으로 불러왔어요. 고친 뒤 다시 넣으면 돼요.");
  },

  // 보이지 않는 표시와 줄 끝 공백을 빼고 같은 글인지 본다.
  sameIntro(a, b) {
    const norm = (t) => String(t || "").replace(/[\u200b\u200c\u2060\u2063]/g, "").replace(/[ \t]+$/gm, "").trim();
    return norm(a) === norm(b);
  },

  // 제타 소개글(마크다운) → 편집기 상태. 디자인 표시가 있으면 디자인·색·블록 순서도 되살린다.
  stateFromIntro(text, saved) {
    const box = document.createElement("div");
    box.style.cssText = "position:fixed;left:-10000px;top:0;width:640px;white-space:normal";
    box.innerHTML = this.renderMarkdown(String(text).replace(/[\u200b\u200c\u2060\u2063]/g, ""));
    document.body.appendChild(box);
    const c = this.fromRendered(box);
    box.remove();
    const tokens = (saved && saved.tokens) || ZSC.studio.defaultTokens();
    const structured = c.title || c.sections.length || c.characters.length || c.rules.length;
    let blocks = structured ? this.contentToBlocks(c, this.decodeOrder(text)) : [this.newBlock("text", { title: "", text: String(text).replace(/[\u200b\u200c\u2060\u2063]/g, "").trim() })];
    blocks.forEach((b) => { if (b.image) b.image = this.fullImage(b.image); if (b.url) b.url = this.fullImage(b.url); });
    // 내 컴퓨터에서 올린 인물 사진은 소개글 글자에 없으니, 임시 저장본에서 이름이 같은 인물의 사진을 가져온다.
    const oldChars = ((saved && saved.blocks) || []).filter((b) => b.type === "character" && b.image);
    blocks.forEach((b) => {
      if (b.type !== "character" || b.image) return;
      const old = oldChars.find((x) => x.name === b.name);
      if (old) b.image = old.image;
    });
    return { design: this.decodeMark(text) || null, colors: this.decodeTheme(text), tokens, blocks };
  },

  // 내용 객체 → 블록 목록 (순서 표시가 있으면 그 순서로)
  contentToBlocks(c, order) {
    const nb = (type, data) => this.newBlock(type, data);
    const by = {
      head: [[
        c.title || c.sub ? nb("title", { text: c.title, sub: c.sub }) : null,
        c.hook.lines.length || c.hook.quote ? nb("hook", { lines: c.hook.lines.join("\n"), quote: c.hook.quote }) : null,
        c.tagline ? nb("tagline", { text: c.tagline }) : null,
        c.tags.length ? nb("tags", { text: c.tags.map((t) => "#" + t).join(" ") }) : null,
      ].filter(Boolean)],
      sections: c.sections.map((x) => [nb("text", { title: x.title, text: x.text })]),
      rules: c.rules.map((x) => [nb("rules", { title: x.title, items: x.items.join("\n") })]),
      characters: c.characters.map((ch) => [nb("character", {
        name: ch.name, epithet: ch.epithet, image: ch.image, desc: ch.desc, rumor: ch.rumor, secret: ch.secret,
        info: ch.info.map(([k, v]) => (v ? k + ": " + v : k)).concat(ch.traits.length ? ["성격: " + ch.traits.join(", ")] : []).join("\n"),
      })]),
      ranks: c.ranks.map((x) => [nb("ranks", { title: x.title, items: x.items.map((it) => (it.note ? it.label + ": " + it.note : it.label)).join("\n"), mine: (x.items.find((it) => it.mine) || {}).label || "" })]),
      secrets: c.secrets.map((x) => [nb("secret", { title: x.title, text: x.text })]),
      timeline: c.timeline.rows.length ? [[nb("timeline", { title: c.timeline.title, rows: c.timeline.rows.map((r) => (r.time + " " + r.text).trim()).join("\n") })]] : [],
      timetable: c.timetable.rows.length ? [[nb("timetable", { title: c.timetable.title, rows: c.timetable.rows.map((r) => [r.day, r.time, r.name].filter(Boolean).join(" ") + (r.note ? " · " + r.note : "")).join("\n") })]] : [],
      chat: c.chat.rows.length ? [[nb("chat", { title: c.chat.title, rows: c.chat.rows.map((r) => [r.time, r.name ? r.name + ":" : ""].filter(Boolean).join(" ") + " " + r.text).map((x) => x.trim()).join("\n") })]] : [],
      images: c.images.map((x) => [nb("image", { url: x.url, caption: x.caption })]),
      relations: c.relations.length ? [[nb("relation", { rows: c.relations.map((r) => r.join(" - ")).join("\n") })]] : [],
      notices: c.notices.length ? [[nb("notice", { items: c.notices.join("\n") })]] : [],
      start: c.start ? [[nb("start", { text: c.start })]] : [],
      question: c.question ? [[nb("question", { text: c.question })]] : [],
    };
    const seq = [];
    const seen = new Set();
    const push = (k, i) => { if (by[k] && by[k][i] && !seen.has(k + i)) { seen.add(k + i); seq.push(...by[k][i]); } };
    if (!(order || []).some(([k]) => k === "head")) push("head", 0);
    (order || []).forEach(([k, i]) => push(k, i));
    Object.keys(by).forEach((k) => by[k].forEach((_, i) => push(k, i)));
    return seq;
  },

  // 디자인의 블록 구성: 기본 디자인은 예시(sample), AI로 만든 디자인은 만들 때 나눈 블록 종류 순서(composition)
  designSpec(design) {
    if (!design) return null;
    if (design.sample) return design.sample;
    return Array.isArray(design.composition) && design.composition.length ? design.composition.map((type) => [type, {}]) : null;
  },

  // 디자인 예시(sample)의 블록 순서대로 새 블록 목록을 만든다.
  compositionBlocks(design) {
    return design.sample.map(([type, data]) => Object.assign(this.newBlock(type, data), { sample: true }));
  },

  // 지금 블록을 새 디자인 구성에 맞춰 다시 배치한다.
  // 같은 종류 블록은 쓴 내용을 그대로 옮기고, 새로 필요한 자리는 디자인 예시로 채운다.
  // 구성에 없는 블록도 내용이 있으면 버리지 않고 같은 종류 뒤(없으면 맨 뒤)에 남긴다.
  recompose(blocks, spec) {
    const pool = blocks.slice();
    const take = (type) => {
      const i = pool.findIndex((b) => b.type === type);
      return i < 0 ? null : pool.splice(i, 1)[0];
    };
    const next = spec.map(([type, data]) => {
      const old = take(type);
      if (old && !old.sample) return old;
      return Object.assign(this.newBlock(type, data), { sample: true });
    });
    // 디자인 구성에 있는 종류만 남긴다. 같은 종류를 더 쓴 블록은 그 종류 뒤에 이어 붙인다.
    const types = new Set(spec.map(([type]) => type));
    const hasContent = (b) => !b.sample && types.has(b.type) && Object.entries(b).some(([k, v]) => !["id", "type"].includes(k) && String(v || "").trim());
    for (const b of pool.filter(hasContent)) {
      let at = -1;
      next.forEach((x, i) => { if (x.type === b.type) at = i; });
      if (at < 0) next.push(b); else next.splice(at + 1, 0, b);
    }
    return next;
  },

  blockName(type, design) {
    return (design && design.names && design.names[type]) || this.BLOCKS[type].name;
  },

  blockEditor(block, design) {
    const def = this.BLOCKS[block.type];
    const esc = ZSC.util.escape;
    const label = (key, fallback) => (design && design.fields && design.fields[block.type + "." + key]) || fallback;
    return `
      <div class="zsc-ed-char zsc-st-block ${block.sample ? "zsc-st-sample" : ""}" data-id="${block.id}">
        <div class="zsc-st-block-head">
          <span class="zsc-st-grip" title="끌어서 순서 바꾸기">⠿</span>
          <b>${esc(this.blockName(block.type, design))}</b>
          ${block.sample ? `<small class="zsc-st-tag">예시</small>` : ""}
          <button class="zsc-btn" data-action="remove" title="삭제">✕</button>
        </div>
        ${def.fields.map(([key, text, kind]) => {
          if (kind === "image") return this.imageField(key, label(key, text), block[key]);
          return kind === "area"
            ? `<label>${esc(label(key, text))}<textarea data-field="${key}" rows="3">${esc(block[key] || "")}</textarea></label>`
            : `<label>${esc(label(key, text))}<input data-field="${key}" value="${esc(block[key] || "")}"></label>`;
        }).join("")}
      </div>`;
  },

  // 사진 칸: 사진이 있으면 사진 위에 마우스를 올렸을 때 오른쪽 위 ⓧ로 지운다. 없으면 "내 기기에서 올리기".
  imageField(key, text, value) {
    const esc = ZSC.util.escape;
    return `
      <div class="zsc-st-img">
        <span class="zsc-st-img-label">${esc(text)}</span>
        ${value
          ? `<div class="zsc-st-img-pic"><img src="${esc(value)}" alt=""><button class="zsc-st-img-x" data-action="clear-image" data-field="${key}" title="사진 지우기" aria-label="사진 지우기"></button>
             <label class="zsc-st-img-change" title="다른 사진으로 바꾸기">바꾸기<input type="file" accept="image/*" data-field="${key}" hidden></label></div>`
          : `<label class="zsc-btn zsc-st-file">내 기기에서 올리기<input type="file" accept="image/*" data-field="${key}" hidden></label>`}
      </div>`;
  },

  refreshImageField(box, value) {
    const thumb = box && box.querySelector(".zsc-st-img-thumb");
    if (!thumb) return;
    thumb.innerHTML = /^https?:\/\//.test(value || "") ? `<img src="${ZSC.util.escape(value)}" alt="">` : "사진 없음";
  },

  // 사진 파일을 긴 변 1600px 이하 JPEG로 줄여 data URL로 만든다. (저장 공간과 미리보기 속도 때문)
  readImage(file) {
    return new Promise((resolve, reject) => {
      if (!/^image\//.test(file.type)) { reject(new Error("사진 파일만 올릴 수 있어요.")); return; }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", 0.92));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("사진을 읽지 못했어요.")); };
      img.src = url;
    });
  },

  // 블록 카드의 ⠿를 끌어서 순서를 바꾼다. 끄는 동안 카드가 그 자리로 바로 옮겨 보이고, 놓으면 순서를 저장한다.
  enableDragSort(list, onDrop) {
    let dragging = null;
    list.addEventListener("pointerdown", (event) => {
      const grip = event.target.closest(".zsc-st-grip");
      if (!grip) return;
      event.preventDefault();
      dragging = grip.closest("[data-id]");
      dragging.classList.add("zsc-st-dragging");
      list.setPointerCapture(event.pointerId);
    });
    list.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const cards = [...list.querySelectorAll(":scope > [data-id]")].filter((c) => c !== dragging);
      const after = cards.find((c) => {
        const r = c.getBoundingClientRect();
        return event.clientY < r.top + r.height / 2;
      });
      if (after) list.insertBefore(dragging, after); else list.appendChild(dragging);
      const scroller = list.closest(".zsc-ed-scroll");
      const r = scroller.getBoundingClientRect();
      if (event.clientY < r.top + 40) scroller.scrollTop -= 12;
      if (event.clientY > r.bottom - 40) scroller.scrollTop += 12;
    });
    const end = () => {
      if (!dragging) return;
      dragging.classList.remove("zsc-st-dragging");
      dragging = null;
      onDrop([...list.querySelectorAll(":scope > [data-id]")].map((c) => c.dataset.id));
    };
    list.addEventListener("pointerup", end);
    list.addEventListener("pointercancel", end);
  },

  // 미리보기 양옆 손잡이를 끌어 너비를 자유롭게 바꾼다. (320px ~ 미리보기 칸 너비)
  enableResize(modal, view, sync) {
    const stage = modal.querySelector(".zsc-st-stage");
    let drag = null;
    stage.addEventListener("pointerdown", (event) => {
      const handle = event.target.closest(".zsc-st-resize");
      if (!handle) return;
      event.preventDefault();
      drag = { x: event.clientX, width: view.width, side: handle.dataset.side };
      stage.setPointerCapture(event.pointerId);
      stage.classList.add("zsc-st-resizing");
    });
    stage.addEventListener("pointermove", (event) => {
      if (!drag) return;
      const dx = (event.clientX - drag.x) * (drag.side === "left" ? -2 : 2); // 가운데 정렬이라 양쪽으로 같이 늘어난다
      const max = modal.querySelector(".zsc-ed-preview-frame").clientWidth - 32;
      view.width = Math.round(Math.max(320, Math.min(max, drag.width + dx)));
      sync();
    });
    const end = () => { drag = null; stage.classList.remove("zsc-st-resizing"); };
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
  },

  // 마켓·썸네일은 내 사진 대신 기본 실루엣으로 보여 준다.
  withoutPhotos(content) {
    return Object.assign({}, content, { images: [], characters: content.characters.map((ch) => Object.assign({}, ch, { image: "" })) });
  },

  // 디자인을 예시 내용으로 640px 폭에 그린 뒤 카드 크기로 줄여 보여 준다.
  async renderThumb(box, design) {
    if (!box) return;
    if (!design) { box.innerHTML = `<span class="zsc-st-thumb-plain"><b>━ 제목 ━</b><i></i><i></i><i></i></span>`; return; }
    box.innerHTML = `<span class="zsc-st-thumb-in"></span>`;
    const inner = box.firstElementChild;
    inner.style.transform = `scale(${(box.clientWidth || 100) / 640})`;
    const sample = design.sample || this.DESIGNS[0].sample;
    const content = this.withoutPhotos(this.toContent(sample.map(([t, d]) => this.newBlock(t, d))));
    await ZSC.stage.renderFrame(inner, design.html, { content });
  },

  // 편집 화면 오른쪽 미리보기에 보이는 캐릭터(프롬프트 탭에서 입력한 이름과 사진)와 소개 탭의 캐릭터 설명을 읽는다.
  charCacheKey() { return "zchars:" + ZSC.util.getPlotId(); },
  // 프롬프트 탭이 열려 있을 때 캐릭터 설명을 적어 둔다. (content.js가 화면이 바뀔 때마다 부른다)
  async cacheZetaCharacters() {
    if (!/\/plots\/[^/]+\/edit/.test(location.pathname)) return;
    const map = {};
    document.querySelectorAll('input[name^="characters."][name$=".name"]').forEach((el) => {
      const desc = document.querySelector(`textarea[name="characters.${el.name.split(".")[1]}.description"]`);
      if (el.value.trim() && desc && desc.value.trim()) map[el.value.trim()] = desc.value.trim();
    });
    const sig = JSON.stringify(map);
    if (!Object.keys(map).length || sig === this._charSig) return;
    this._charSig = sig;
    await ZSC.util.set(this.charCacheKey(), map);
  },

  // 편집 화면의 캐릭터를 읽는다.
  // 프롬프트 탭이 열려 있으면 입력칸(characters.N.name / description)에서, 아니면 오른쪽 미리보기의 캐릭터 카드에서 읽는다.
  readZetaCharacters() {
    const byIndex = {};
    document.querySelectorAll('input[name^="characters."][name$=".name"]').forEach((el) => {
      const i = el.name.split(".")[1];
      const desc = document.querySelector(`textarea[name="characters.${i}.description"]`);
      byIndex[i] = { name: el.value.trim(), desc: desc ? desc.value.trim() : "", image: "" };
    });
    document.querySelectorAll('[data-preview-anchor^="about-character:"], [data-preview-anchor^="character:"]').forEach((el) => {
      const i = el.getAttribute("data-preview-anchor").split(":")[1];
      const img = el.querySelector("img");
      const alt = img ? (img.getAttribute("alt") || "").replace(/^Profile image of\s*/i, "").trim() : "";
      const lines = el.innerText.split("\n").map((x) => x.trim()).filter(Boolean);
      const name = alt && alt !== "null" ? alt : lines[0] || "";
      const src = img ? this.fullImage(img.currentSrc || img.src) : "";
      const field = document.querySelector(`textarea[name="about.characters.${i}.description"]`);
      const cur = byIndex[i] || (byIndex[i] = { name: "", desc: "", image: "" });
      if (!cur.name) cur.name = name;
      if (!cur.desc) cur.desc = (field && field.value.trim()) || lines.filter((x) => x !== name).join("\n");
      if (/^https:/.test(src) && !/default-profile/.test(src)) cur.image = src;
    });
    return Object.keys(byIndex).sort((a, b) => a - b).map((i) => Object.assign(byIndex[i], { index: Number(i) }))
      .filter((ch) => ch.name && !/입력해주세요/.test(ch.name));
  },

  // 캐릭터 사진의 원본 비율 주소를 읽는다.
  // 제타는 화면에 정사각형으로 자른 사진만 보여 주고, 원본은 프롬프트 탭의 "이미지 편집" 창에서만 불러온다.
  // 그래서 소개 탭이면 프롬프트 탭으로 잠깐 옮겨 각 캐릭터의 이미지 편집 창을 열고 원본 주소만 읽은 뒤 닫고 돌아온다.
  async readOriginalImages() {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const tabButton = (label) => [...document.querySelectorAll('button[role="tab"], [role="tab"]')].find((b) => b.textContent.trim() === label);
    const editButtons = () => [...document.querySelectorAll("button")].filter((b) => b.textContent.trim() === "이미지 편집");
    const findDialog = () => {
      const title = [...document.querySelectorAll("body *")].find((e) => !e.children.length && e.textContent.trim() === "이미지 편집" && !e.closest("button") && !e.closest(".zsc-st"));
      if (!title) return null;
      let box = title;
      while (box.parentElement && !box.querySelector("img")) box = box.parentElement;
      return box;
    };
    const closeDialog = async () => {
      for (let k = 0; k < 20 && findDialog(); k++) {
        const box = findDialog();
        if (k % 5 === 0 && box.querySelector("button")) box.querySelector("button").click();
        await sleep(100);
      }
    };
    const out = {};
    const hide = document.createElement("style");
    hide.textContent = ".zsc-probing-hide{opacity:0!important;pointer-events:none!important}";
    document.head.appendChild(hide);
    let switched = false;
    try {
      if (!document.querySelector('input[name^="characters."][name$=".name"]')) {
        const prompt = tabButton("프롬프트");
        if (!prompt) return out;
        prompt.click();
        switched = true;
        for (let k = 0; k < 30 && !document.querySelector('input[name^="characters."][name$=".name"]'); k++) await sleep(100);
      }
      const targets = editButtons().map((b) => {
        let box = b;
        for (let k = 0; k < 10 && box; k++) {
          box = box.parentElement;
          const names = box ? box.querySelectorAll('input[name^="characters."][name$=".name"]') : [];
          if (names.length > 1) return null;
          if (names.length === 1) return { button: b, index: Number(names[0].name.split(".")[1]) };
        }
        return null;
      }).filter(Boolean);
      for (const t of targets) {
        t.button.click();
        let img = null;
        for (let k = 0; k < 40; k++) {
          const box = findDialog();
          if (box) {
            let layer = box;
            for (let el = box; el && el !== document.body; el = el.parentElement) {
              if (el.querySelector(".zsc-st")) break;
              if (getComputedStyle(el).position === "fixed") layer = el;
            }
            layer.classList.add("zsc-probing-hide");
            img = box.querySelector("img");
            if (img && img.complete && img.naturalWidth) break;
          }
          await sleep(100);
        }
        if (img && img.naturalWidth && /^https:/.test(img.src)) out[t.index] = this.fullImage(img.src);
        await closeDialog();
      }
    } catch (e) {
      console.warn("[zeta-stage] 원본 사진 읽기 실패", e);
    } finally {
      if (switched) {
        const intro = tabButton("소개");
        if (intro) intro.click();
        for (let k = 0; k < 30 && !document.querySelector('textarea[name="about.contents.0.content"]'); k++) await sleep(100);
      }
      document.querySelectorAll(".zsc-probing-hide").forEach((el) => el.classList.remove("zsc-probing-hide"));
      hide.remove();
    }
    return out;
  },


  // 불러온 캐릭터를 인물 카드에 채운다. 이름이 같은 카드는 빈칸만 채우고, 예시 카드는 바꾸고, 나머지는 인물 카드 뒤에 붙인다.
  // 프롬프트 캐릭터 설명을 인물 카드 칸으로 나눈다.
  // "나이: 29세" 같은 짧은 정보는 정보 칸, "숨긴 이야기:"는 숨긴 이야기 칸, "외모:" "성격:"은 소개 글로, 나머지 첫 줄들도 소개 글로.
  splitCharacterDesc(text) {
    const out = { desc: [], info: [], secret: "" };
    String(text || "").split("\n").map((x) => x.trim()).filter(Boolean).forEach((line) => {
      const m = line.match(/^([^:：]{1,8})\s*[:：]\s*(.+)$/);
      if (!m) { out.desc.push(line); return; }
      const [, key, value] = m;
      if (/숨긴|비밀|secret/i.test(key)) out.secret = value;
      else if (/나이|키|성별|직업|생일|소속|MBTI/i.test(key)) out.info.push(key.trim() + ": " + value);
      else if (/성격/.test(key)) out.desc.push(value);
    });
    return { desc: out.desc.join("\n"), info: out.info.join("\n"), secret: out.secret };
  },

  // [P0] AI 캐릭터 설정 구조화: 프롬프트 탭의 캐릭터 설명을 AI로 정리해 ch.card(인물 카드 칸)와 ch.relations를 채운다.
  // 정리한 데이터는 플롯 프로필로도 저장해서 등신대(키·고개·눈동자)가 키 값을 쓴다. 실패하면 오류 문구를 돌려준다.
  async structureCharacters(found) {
    const withDesc = found.filter((ch) => ch.desc);
    if (!withDesc.length) return "캐릭터 설명이 비어 있어요";
    let result;
    try {
      result = await chrome.runtime.sendMessage({
        type: "extract-profile",
        payload: {
          title: ZSC.util.getPlotTitle(),
          intro: "",
          characters: found.map((ch) => `## ${ch.name}\n${ch.desc || "(설명 없음)"}`).join("\n\n"),
        },
      });
    } catch (error) {
      result = { ok: false, error: error.message };
    }
    if (!result || !result.ok) return (result && result.error) || "알 수 없는 오류";
    const profile = result.profile;
    for (const ch of found) {
      const c = profile.characters.find((x) => x.name === ch.name);
      if (!c) continue;
      ch.card = this.cardFromProfile(c);
      ch.relations = c.relations;
      c.images = ch.image ? [ch.image] : [];
    }
    profile.updatedAt = Date.now();
    await ZSC.util.set(ZSC.profile.storageKey(), profile);
    return "";
  },

  // 정리된 인물 데이터를 인물 카드 칸으로 옮긴다. 정보 칸은 "라벨: 값" 한 줄씩.
  cardFromProfile(c) {
    const join = (list) => list.join(", ");
    const info = [
      ["나이", c.age],
      ["키", c.height_cm ? `${c.height_cm}cm` : ""],
      ["소속", c.affiliation],
      ["성격", join(c.personality)],
      ["좋아하는 것", join(c.likes)],
      ["싫어하는 것", join(c.dislikes)],
      ["말투", c.speech_style],
    ].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n");
    return {
      epithet: c.epithet,
      desc: c.one_line || c.personality_detail,
      info,
      secret: c.secret,
    };
  },

  // 정리된 관계를 관계 블록에 "이름 - 관계 - 상대" 줄로 넣는다. 작가가 이미 쓴 관계 블록은 건드리지 않는다.
  mergeRelations(blocks, found) {
    const names = found.map((ch) => ch.name);
    const rows = [];
    for (const ch of found) {
      for (const r of ch.relations || []) {
        const target = r.target === "유저" || names.includes(r.target) ? r.target : "";
        if (!target) continue;
        const line = `${ch.name} - ${r.relation} - ${target}`;
        if (!rows.includes(line)) rows.push(line);
      }
    }
    if (!rows.length) return blocks;
    const next = blocks.slice();
    const i = next.findIndex((b) => b.type === "relation");
    if (i >= 0 && !next[i].sample && String(next[i].rows || "").trim()) return next;
    const block = this.newBlock("relation", { rows: rows.join("\n") });
    if (i >= 0) { next[i] = block; return next; }
    let at = -1;
    next.forEach((b, j) => { if (b.type === "character") at = j; });
    next.splice(at + 1, 0, block);
    return next;
  },

  mergeCharacters(blocks, found) {
    const next = blocks.slice();
    for (const ch of found) {
      const raw = this.splitCharacterDesc(ch.desc);
      const parts = { ...raw };
      if (ch.card) Object.entries(ch.card).forEach(([k, v]) => { if (v) parts[k] = v; });
      const same = next.find((b) => b.type === "character" && !b.sample && b.name === ch.name);
      if (same && ch.card) {
        // AI로 정리한 값은 작가가 정리를 눌렀을 때만 오니까 칸을 새로 채운다. 빈 값이 온 칸은 그대로 둔다.
        ["epithet", "desc", "info", "secret"].forEach((k) => { if (parts[k]) same[k] = parts[k]; });
      }
      if (same) {
        same.desc = same.desc || parts.desc;
        same.info = same.info || parts.info;
        same.secret = same.secret || parts.secret;
        // 전에 불러온 제타 사진(정사각형)은 원본 비율 사진으로 바꾸고, 내 기기에서 올린 사진은 그대로 둔다.
        if (!same.image || (ch.image && /^https:\/\/image\.zeta-ai\.io\/profile-image\//.test(same.image))) same.image = ch.image || same.image;
        continue;
      }
      const block = this.newBlock("character", { name: ch.name, epithet: parts.epithet || "", desc: parts.desc, image: ch.image, info: parts.info, secret: parts.secret });
      const sample = next.findIndex((b) => b.type === "character" && b.sample);
      if (sample >= 0) { next[sample] = block; continue; }
      let at = -1;
      next.forEach((b, i) => { if (b.type === "character") at = i; });
      if (at < 0) next.push(block); else next.splice(at + 1, 0, block);
    }
    // 불러온 캐릭터보다 많이 남은 예시 인물 카드는 지운다.
    return found.length ? next.filter((b) => !(b.type === "character" && b.sample)) : next;
  },


  // 내 컴퓨터에서 올린 사진을 제타 소개글의 이미지 올리기 칸에 넣어 본다. (칸을 못 찾으면 0)
  // 소개글에 들어갈 사진 목록 (블록 순서대로). 인물 사진은 c+인물 번호, 사진 블록은 i+사진 번호.
  photoList(blocks) {
    const out = [];
    let ci = 0, ii = 0;
    for (const b of blocks) {
      if (b.type === "character" && b.name) { if (b.image) out.push({ code: "c" + ci, url: b.image }); ci++; }
      if (b.type === "image" && b.url) { out.push({ code: "i" + ii, url: b.url }); ii++; }
    }
    return out.slice(0, this.LIMITS.images);
  },

  // 제타 소개글은 글 속 사진 문법(![]())을 지우고, 사진은 "이미지 칸"으로만 보여 준다.
  // 그래서 사진을 제타 소개글의 사진 올리기 칸에 직접 올린다. 전에 올린 사진(zeta-stage-N)은 먼저 지운다.
  // 소개글에 넣기: 글 조각과 사진을 번갈아 넣는다.
  // 제타는 사진을 올리면 맨 끝에 [이미지 칸, 빈 글 칸]을 붙인다. 그래서 첫 글 칸에 첫 조각을 넣고,
  // 사진을 하나 올릴 때마다 새로 생긴 글 칸에 다음 조각을 넣는다. 전에 우리가 올린 사진(zeta-stage-N)은 먼저 지운다.
  async insertParts(parts, photos) {
    const editor = await this.findIntroEditor();
    if (!editor) return "missing";
    if (editor.tagName !== "TEXTAREA") return this.insertIntoZeta(parts.filter((x) => x.trim()).join("\n\n"));
    const heading = ZSC.util.findHeading("소개글");
    const section = heading && (heading.closest("section") || heading.parentElement);
    const input = section && section.querySelector('input[type="file"]');
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    const setText = (ta, value) => { setter.call(ta, value); ta.dispatchEvent(new Event("input", { bubbles: true })); };
    const fields = () => this.introFields();
    const labels = () => [...section.querySelectorAll("*")].filter((el) => !el.children.length && /^zeta-stage-\d+\.(jpg|png)$/.test(el.textContent.trim()));
    const closeDialog = () => { const ok = [...document.querySelectorAll("button")].find((b) => /^(삭제|확인)$/.test(b.textContent.trim()) && b.offsetParent && !b.closest(".zsc-st")); if (ok) ok.click(); return !!ok; };
    // 1. 전에 올린 사진 지우기 (휴지통 버튼은 그 칸의 첫 버튼, 뒤에 숨은 버튼이 하나 더 있다)
    for (let k = 0; k < 15; k++) {
      const label = labels()[0];
      if (!label) break;
      let row = label;
      for (let j = 0; j < 6 && row && !row.querySelector("button"); j++) row = row.parentElement;
      const button = row && (row.querySelector('button[data-sentry-element="IconButton"]') || [...row.querySelectorAll("button")].find((b) => b.offsetHeight > 0));
      if (!button) break;
      button.click();
      await sleep(500);
      closeDialog();
      await sleep(200);
    }
    // 2. 글 칸 정리: 첫 칸에 첫 조각, 남은 글 칸은 비운다.
    fields().forEach((ta, i) => setText(ta, i === 0 ? parts[0] : ""));
    // 3. 사진을 하나씩 올리고, 새로 생긴 글 칸에 다음 조각을 넣는다.
    for (const [i, photo] of photos.entries()) {
      const next = parts[i + 1] || "";
      let file = null;
      try { file = input && await this.photoFile(photo.url, `zeta-stage-${i + 1}.jpg`); } catch (error) { file = null; }
      const before = { labels: labels().length, fields: fields().length };
      if (file) {
        const transfer = new DataTransfer();
        transfer.items.add(file);
        input.files = transfer.files;
        input.dispatchEvent(new Event("change", { bubbles: true }));
        for (let k = 0; k < 40 && !(labels().length > before.labels && fields().length > before.fields); k++) {
          if (k % 4 === 3) closeDialog();
          await sleep(250);
        }
      }
      const list = fields();
      if (file && list.length > before.fields) {
        setText(list[list.length - 1], next);
      } else {
        // 사진을 못 올렸으면 그 자리 조각은 앞 글 칸 뒤에 이어 붙인다.
        const last = list[list.length - 1];
        setText(last, [last.value, next].filter((x) => x && x.trim()).join("\n\n"));
      }
    }
    closeDialog();
    editor.scrollIntoView({ block: "center" });
    return "inserted";
  },


  // 사진 주소 → 제타에 올릴 파일. 제타는 256px보다 작은 사진을 받지 않아서 작으면 키운다.
  async photoFile(url, name) {
    const blob = await (await fetch(this.fullImage(url))).blob();
    const bitmap = await createImageBitmap(blob);
    const scale = Math.max(1, 256 / Math.min(bitmap.width, bitmap.height));
    const fit = Math.min(scale, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * Math.max(fit, scale > 1 ? scale : fit));
    canvas.height = Math.round(bitmap.height * Math.max(fit, scale > 1 ? scale : fit));
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const out = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.92));
    return new File([out], name, { type: "image/jpeg" });
  },


  // ---------------------------------------------------------------- 디자인 마켓
  async openMarket(modal, { onApply, onSaved }) {
    const esc = ZSC.util.escape;
    const sheet = modal.querySelector(".zsc-st-sheet");
    sheet.hidden = false;
    sheet.innerHTML = `
      <div class="zsc-st-sheet-card">
        <header><b>디자인 마켓</b><input class="zsc-st-search" placeholder="이름, 장르, 만든 사람으로 찾기"><button class="zsc-btn" data-act="close">닫기 ✕</button></header>
        <div class="zsc-st-market"></div>
        <div class="zsc-st-preview" hidden><div class="zsc-st-preview-bar"><button class="zsc-btn" data-act="back">← 목록</button><b></b><button class="zsc-btn zsc-primary" data-act="apply">적용</button></div><div class="zsc-st-preview-box"></div></div>
        <footer>
          <input class="zsc-st-code" placeholder="받은 공유 코드(ZSD1:로 시작)를 붙여 넣기"><button class="zsc-btn" data-act="import">받기</button><p class="zsc-ed-msg"></p>
        </footer>
      </div>`;
    const $ = (sel) => sheet.querySelector(sel);
    const note = (text, error) => { $(".zsc-ed-msg").textContent = text; $(".zsc-ed-msg").classList.toggle("zsc-error", !!error); };
    const render = async () => {
      const list = await this.searchMarket($(".zsc-st-search").value);
      const mine = await this.myDesigns();
      const ownIds = new Set(mine.filter((d) => !d.imported).map((d) => d.id));
      const privateMine = mine.filter((d) => !d.published);
      const card = (d, own) => `
        <div class="zsc-st-mcard" data-id="${esc(d.id)}">
          <span class="zsc-st-thumb zsc-st-mthumb" data-thumb="${esc(d.id)}"></span>
          <div><b>${esc(d.name)}</b><span>${esc(d.genre || "")} · ${esc(d.author || "익명")}</span><p>${esc(d.desc || "")}</p></div>
          <div class="zsc-st-mact">
            <button class="zsc-btn zsc-st-star ${d.saved ? "zsc-st-on" : ""}" data-act="save" title="저장하면 디자인 목록 맨 앞에 보여요">${d.saved ? "★ 저장됨" : "☆ 저장"}</button>
            <button class="zsc-btn zsc-primary" data-act="apply">적용</button>
            ${own ? `<button class="zsc-btn" data-act="publish">${d.published ? "공개 취소" : "마켓에 공개"}</button>
                     <button class="zsc-btn" data-act="code">공유 코드 복사</button>
                     <button class="zsc-btn" data-act="delete">삭제</button>` : ""}
          </div>
        </div>`;
      $(".zsc-st-market").innerHTML =
        (list.length ? list.map((d) => card(d, ownIds.has(d.id))).join("") : `<p class="zsc-st-empty">찾는 디자인이 없어요.</p>`) +
        (privateMine.length ? `<h5>내 비공개 디자인</h5>` + privateMine.map((d) => card(d, true)).join("") : "");
      for (const d of [...list, ...privateMine]) await this.renderThumb(sheet.querySelector(`[data-thumb="${CSS.escape(d.id)}"]`), d);
    };
    $(".zsc-st-search").addEventListener("input", render);
    let previewing = null;
    sheet.onclick = async (event) => {
      let button = event.target.closest("button");
      // 카드를 누르면 미리보기. 적용은 적용 버튼으로만.
      const card = event.target.closest(".zsc-st-mcard");
      if (!button && card) { button = { dataset: { act: "preview" }, closest: () => card }; }
      if (!button) return;
      const act = button.dataset.act;
      if (act === "close") { sheet.hidden = true; sheet.innerHTML = ""; return; }
      if (act === "back") { $(".zsc-st-preview").hidden = true; $(".zsc-st-market").hidden = false; return; }
      if (act === "import") {
        try { const d = await this.importCode($(".zsc-st-code").value); $(".zsc-st-code").value = ""; note(`"${d.name}" 디자인을 받았어요. 내 디자인에도 들어갔어요.`); render(); }
        catch (error) { note(error.message, true); }
        return;
      }
      const holder = button.closest("[data-id]");
      const id = holder ? holder.dataset.id : previewing;
      const design = await this.findDesign(id);
      if (!design) return;
      if (act === "preview") {
        $(".zsc-st-market").hidden = true;
        $(".zsc-st-preview").hidden = false;
        $(".zsc-st-preview-bar b").textContent = design.name;
        previewing = design.id;
        const content = design.sample ? this.toContent(design.sample.map(([t, d]) => this.newBlock(t, d))) : this.toContent(this.fromTemplate(this.TEMPLATES[0]).blocks);
        await ZSC.stage.renderFrame($(".zsc-st-preview-box"), design.html, { content: this.withoutPhotos(content) });
      }
      if (act === "save") {
        const on = await this.toggleSaved(design.id);
        note(on ? `"${design.name}"을(를) 저장했어요. 디자인 목록 맨 앞에 보여요.` : "저장을 취소했어요.");
        if (onSaved) onSaved();
        render();
        return;
      }
      if (act === "apply") { onApply(design); sheet.hidden = true; sheet.innerHTML = ""; }
      if (act === "publish") { await this.saveDesign(Object.assign({}, design, { published: !design.published })); note(design.published ? "공개를 취소했어요." : "마켓에 공개했어요. 공유 코드로 다른 사람에게 보낼 수 있어요."); render(); }
      if (act === "code") { await navigator.clipboard.writeText(this.shareCode(design)); note("공유 코드를 복사했어요. 카톡이나 DM에 붙여 넣어 보내면, 받는 사람이 마켓 아래 칸에 넣어 같은 디자인을 받아요."); }
      if (act === "delete") {
        if (button.dataset.confirm !== "yes") { button.dataset.confirm = "yes"; button.textContent = "한 번 더 누르면 삭제"; return; }
        await this.removeDesign(design.id); note("삭제했어요."); render();
      }
    };
    render();
  },

  // ---------------------------------------------------------------- AI로 새 디자인
  // AI가 글을 직접 쓰지 않고 ZS.content를 읽어 그리는 "디자인"을 만들게 한다. 그래서 만든 디자인을 다른 작품에도 쓸 수 있다.
  openAiDesign(modal, state, onSaved) {
    const sheet = modal.querySelector(".zsc-st-sheet");
    sheet.hidden = false;
    // 지금 블록에 쓴 내용이 있으면 내용 칸에 미리 채워 둔다. (예시 블록만 있으면 비워 둔다)
    const written = state.blocks.filter((b) => !b.sample && b.type !== "image");
    const prefill = written.length ? this.serialize(written, state.tokens).replace(/!\[[^\]]*\]\([^)]*\)\n*/g, "") : "";
    sheet.innerHTML = `
      <div class="zsc-st-sheet-card">
        <header><b>AI로 새 디자인 만들기</b><button class="zsc-btn" data-act="close">닫기 ✕</button></header>
        <div class="zsc-st-ai">
          <div class="zsc-st-ai-guide">
            <b>이렇게 만들어져요</b>
            <ol>
              <li><b>작품 내용</b>에 소개글에 넣을 글을 그대로 써 주세요. 제목, 첫 장면, 세계관, 규칙, 인물 소개처럼 평소 소개글에 쓰는 글이면 돼요. 순서나 모양은 신경 쓰지 않아도 돼요.</li>
              <li><b>원하는 느낌</b>에는 어떤 물건이나 화면처럼 보이고 싶은지, 색과 분위기를 적어 주세요. 구체적일수록 잘 나와요.</li>
              <li><b>만들기</b>를 누르면 AI가 내용을 제목, 첫 장면, 인물 카드 같은 블록으로 나누고, 그 블록에 맞춰 디자인을 그려요. 1~2분쯤 걸려요.</li>
              <li>미리보기가 마음에 들면 <b>저장하고 적용</b>을 눌러 주세요. 왼쪽 블록 구성이 나눠진 내용으로 바뀌고, 디자인이 적용돼요. 블록 내용은 그 뒤에도 자유롭게 고칠 수 있어요.</li>
            </ol>
            <p>인물 사진은 AI에 보내지 않아요. 같은 이름의 인물 카드에 넣어 둔 사진은 그대로 남아요. 디자인은 내 디자인에 저장되고, 다른 작품에서 고르면 글은 비운 채 같은 블록 구성으로 시작해요.</p>
          </div>
          <label>작품 내용<textarea class="zsc-st-text" rows="9" placeholder="예) 제목: 석 달짜리 황후&#10;황녀의 혼처가 정해졌다. 상대는 전쟁에서 죽었다던 북부 대공이었다.&#10;&#10;세계관: 대륙의 절반을 다스리는 제국...&#10;&#10;카시안 벨로아 (북부의 대공)&#10;나이: 28 / 성격: 무뚝뚝하지만 다정하다 ...">${ZSC.util.escape(prefill)}</textarea></label>
          <label>원하는 느낌<textarea class="zsc-vibe" rows="3" placeholder="예) 황실 칙서처럼. 낡은 양피지 위에 붉은 밀랍 인장, 금박 테두리. 인물 카드는 초상화 액자처럼."></textarea></label>
          <label>디자인 이름<input class="zsc-st-name" placeholder="예) 황실 칙서"></label>
          <label>장르<input class="zsc-st-genre" placeholder="예) 로맨스 판타지"></label>
          <div class="zsc-st-row"><button class="zsc-btn zsc-primary" data-act="make">만들기</button>
            <button class="zsc-btn" data-act="save" disabled>저장하고 적용</button>
            <button class="zsc-btn" data-act="publish" disabled>저장하고 마켓에도 공개</button></div>
          <p class="zsc-ed-msg"></p>
          <div class="zsc-st-preview-box"></div>
        </div>
      </div>`;
    const $ = (sel) => sheet.querySelector(sel);
    const note = (text, error) => { $(".zsc-ed-msg").textContent = text; $(".zsc-ed-msg").classList.toggle("zsc-error", !!error); };
    let html = null;
    let blocks = null;
    // AI에 알려 줄 블록 종류 (사진, 구분선, 자유 마크다운은 빼고)
    const types = Object.entries(this.BLOCKS).filter(([type]) => !["image", "divider", "free"].includes(type))
      .map(([type, def]) => ({ type, name: def.name, fields: def.fields.filter(([, , kind]) => kind !== "image").map(([key, label]) => [key, label]) }));
    sheet.onclick = async (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const act = button.dataset.act;
      if (act === "close") { sheet.hidden = true; sheet.innerHTML = ""; return; }
      if (act === "make") {
        const vibe = $(".zsc-vibe").value.trim();
        const text = $(".zsc-st-text").value.trim();
        if (!vibe) { note("원하는 느낌을 한 줄이라도 적어 주세요.", true); return; }
        button.disabled = true;
        blocks = state.blocks;
        if (text) {
          button.textContent = "내용 나누는 중…";
          const res = await chrome.runtime.sendMessage({ type: "structure-content", payload: { text, vibe, types } });
          if (!res || !res.ok) { button.disabled = false; button.textContent = "만들기"; note((res && res.error) || "알 수 없는 오류가 났어요.", true); return; }
          blocks = this.keepPhotos(res.blocks.map(({ type, ...data }) => this.newBlock(type, Object.fromEntries(Object.entries(data).filter(([, v]) => v)))), state.blocks);
        }
        button.textContent = "디자인 그리는 중… (1분쯤)";
        const content = this.toContent(blocks);
        // 사진은 AI에 보내지 않는다. (디자인 안에 내 사진이 박혀 마켓에 올라가지 않게)
        const result = await chrome.runtime.sendMessage({ type: "generate-design", payload: { vibe, content: this.withoutPhotos(content) } });
        button.disabled = false;
        button.textContent = "다시 만들기";
        if (!result || !result.ok) { note((result && result.error) || "알 수 없는 오류가 났어요.", true); return; }
        html = result.html;
        note("");
        $('[data-act="save"]').disabled = false;
        $('[data-act="publish"]').disabled = false;
        await ZSC.stage.renderFrame($(".zsc-st-preview-box"), html, { content });
      }
      if ((act === "save" || act === "publish") && html) {
        const design = await this.saveDesign({
          name: $(".zsc-st-name").value.trim() || "AI 디자인",
          genre: $(".zsc-st-genre").value.trim(),
          desc: $(".zsc-vibe").value.trim().slice(0, 80),
          html,
          composition: blocks.map((b) => b.type),
          published: act === "publish",
        });
        sheet.hidden = true; sheet.innerHTML = "";
        onSaved(design, blocks);
      }
    };
  },

  // AI가 나눈 블록에 원래 블록의 사진을 옮긴다: 같은 이름 인물 사진, 그리고 사진 블록은 뒤에 남긴다.
  keepPhotos(blocks, old) {
    old.filter((b) => b.type === "character" && b.image && b.name).forEach((o) => {
      const b = blocks.find((x) => x.type === "character" && x.name && (x.name === o.name || x.name.includes(o.name) || o.name.includes(x.name)) && !x.image);
      if (b) b.image = o.image;
    });
    return blocks.concat(old.filter((b) => b.type === "image" && b.url && !b.sample));
  },

  // 제타 소개글 입력창을 찾는다. "나만의 소개글 꾸미기"가 꺼져 있으면 켠 뒤 다시 찾는다.
  // 실제 구조(2026-12): 본문은 textarea[name="about.contents.0.content"](최대 1만 자),
  // 그 아래 캐릭터별 소개는 textarea[name="about.characters.N.description"]라서 본문 칸만 골라야 한다.
  async findIntroEditor() {
    const heading = ZSC.util.findHeading("소개글");
    const section = heading && (heading.closest("section") || heading.parentElement);
    if (!section) return null;
    const find = () => section.querySelector('textarea[name^="about.contents"]')
      || section.querySelector('textarea:not([name^="about.characters"]), [contenteditable="true"]');
    if (find()) return find();
    const toggle = section.querySelector("section button[type='button']");
    if (!toggle) return null;
    toggle.click();
    for (let i = 0; i < 20 && !find(); i++) await new Promise((r) => setTimeout(r, 100));
    return find();
  },

  // React가 값 변화를 알아채도록 기본 setter와 input 이벤트로 넣는다. 저장 버튼은 누르지 않는다.
  async insertIntoZeta(md) {
    const editor = await this.findIntroEditor();
    if (!editor) return "missing";
    if (editor.tagName === "TEXTAREA") {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      setter.call(editor, md);
      editor.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
      editor.focus();
      document.execCommand("selectAll", false);
      document.execCommand("insertText", false, md);
    }
    editor.scrollIntoView({ block: "center" });
    return "inserted";
  },
});
