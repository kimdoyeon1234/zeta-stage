// [Creator Studio] 소개글 디자인 편집기 화면
// 왼쪽: 디자인(마켓·AI), 블록 구성 템플릿, 텍스트 꾸밈, 블록 목록
// 오른쪽: "확장 사용자 화면"(디자인으로 그린 모습)과 "일반 독자 화면"(제타 마크다운 그대로)을 바꿔 보는 미리보기
// 결과는 제타 소개글 입력창에 넣기만 하고, 저장은 작가가 제타 화면에서 직접 누른다.

Object.assign(ZSC.studio, {
  draftKey() { return "studio:" + ZSC.util.getPlotId(); },

  async open() {
    const saved = await ZSC.util.get(this.draftKey(), null);
    const state = Object.assign({ design: "film" }, saved || this.fromTemplate(this.TEMPLATES[0]));
    const view = { mode: state.design ? "design" : "plain", width: "pc" };
    const esc = ZSC.util.escape;
    const modal = document.createElement("div");
    modal.className = "zsc-ed zsc-st";
    modal.innerHTML = `
      <div class="zsc-ed-panel">
        <header><b>Creator Studio · 소개글 꾸미기</b><button class="zsc-btn" data-action="close">닫기 ✕</button></header>
        <div class="zsc-ed-scroll">
          <section>
            <h4>1. 디자인 <span class="zsc-hint">확장을 설치한 독자에게 보이는 모습</span></h4>
            <div class="zsc-st-designs"></div>
            <div class="zsc-st-row">
              <button class="zsc-btn" data-action="market">디자인 마켓</button>
              <button class="zsc-btn" data-action="ai-design">✨ AI로 새 디자인</button>
            </div>
          </section>
          <section>
            <h4>2. 블록 구성 <span class="zsc-hint">장르별 기본 순서</span></h4>
            <div class="zsc-st-templates">${this.TEMPLATES.map((t) => `
              <button class="zsc-st-tpl" data-template="${t.id}"><b>${t.name}</b><span>${t.hint}</span></button>`).join("")}
            </div>
          </section>
          <section>
            <h4>3. 텍스트 꾸밈 <span class="zsc-hint">확장이 없는 독자에게 보이는 모습</span></h4>
            <div class="zsc-ed-grid">${Object.entries(this.TOKENS).map(([key, def]) => `
              <label>${def.label}<select data-token="${key}">${def.options.map((o) => {
                const [value, text] = Array.isArray(o) ? o : [o, o || "없음"];
                return `<option value="${esc(value)}">${esc(text)}</option>`;
              }).join("")}</select></label>`).join("")}
            </div>
          </section>
          <section>
            <h4>4. 내용</h4>
            <div class="zsc-st-blocks"></div>
            <label class="zsc-st-add">블록 추가<select data-action="add">
              <option value="">+ 추가할 블록 고르기</option>
              ${Object.entries(this.BLOCKS).map(([type, def]) => `<option value="${type}">${def.name}</option>`).join("")}
            </select></label>
          </section>
        </div>
        <footer>
          <p class="zsc-ed-msg" data-msg="main"></p>
          <button class="zsc-btn" data-action="copy">복사</button>
          <button class="zsc-btn zsc-primary" data-action="insert">소개글에 넣기</button>
        </footer>
      </div>
      <div class="zsc-ed-preview">
        <div class="zsc-ed-preview-bar zsc-st-bar">
          <button class="zsc-btn" data-mode="design">확장 사용자 화면</button>
          <button class="zsc-btn" data-mode="plain">일반 독자 화면</button>
          <span class="zsc-st-sep"></span>
          <button class="zsc-btn" data-width="pc">PC</button>
          <button class="zsc-btn" data-width="mobile">모바일</button>
          <span class="zsc-st-count"></span>
        </div>
        <div class="zsc-ed-preview-frame">
          <ul class="zsc-st-warn"></ul>
          <div class="zsc-st-stage">
            <div class="zsc-st-design"></div>
            <article class="zsc-st-md"></article>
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

    const currentDesign = async () => (state.design ? this.findDesign(state.design) : null);
    const output = () => {
      const md = this.serialize(state.blocks, state.tokens);
      return state.design ? md + this.encodeMark(state.design) : md;
    };
    const renderDesign = async () => {
      const design = await currentDesign();
      const box = $(".zsc-st-design");
      if (!design) { box.innerHTML = `<p class="zsc-st-empty">디자인을 고르지 않았어요. 확장 사용자도 일반 독자와 같은 글을 봐요.</p>`; lastDesignKey = ""; return; }
      const content = this.toContent(state.blocks);
      const key = design.id + JSON.stringify(content);
      if (key === lastDesignKey) return;
      lastDesignKey = key;
      await ZSC.stage.renderFrame(box, design.html, { content });
    };
    const syncView = () => {
      modal.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("zsc-st-on", b.dataset.mode === view.mode));
      modal.querySelectorAll("[data-width]").forEach((b) => b.classList.toggle("zsc-st-on", b.dataset.width === view.width));
      $(".zsc-st-design").hidden = view.mode !== "design";
      $(".zsc-st-md").hidden = view.mode !== "plain";
      $(".zsc-st-stage").classList.toggle("zsc-st-mobile", view.width === "mobile");
    };
    const update = () => {
      const md = output();
      const result = this.check(md, state.blocks);
      $(".zsc-st-md").innerHTML = this.renderMarkdown(md);
      $(".zsc-st-count").textContent = `${result.chars.toLocaleString()} / 10,000자`;
      $(".zsc-st-count").classList.toggle("zsc-error", result.chars > this.LIMITS.chars || result.images > this.LIMITS.images);
      $(".zsc-st-warn").innerHTML = result.warnings.map((w) => `<li>${esc(w)}</li>`).join("");
      clearTimeout(designTimer);
      designTimer = setTimeout(renderDesign, 400); // 입력할 때마다 다시 그리지 않고 잠깐 멈췄을 때 그린다.
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => ZSC.util.set(this.draftKey(), state), 500);
      return md;
    };
    const renderDesigns = async () => {
      const mine = (await this.myDesigns()).slice(0, 6);
      const list = [{ id: "", name: "디자인 없이", genre: "글만" }, ...this.DESIGNS, ...mine];
      $(".zsc-st-designs").innerHTML = list.map((d) => `
        <button class="zsc-st-dcard ${d.id === (state.design || "") ? "zsc-st-on" : ""}" data-design="${esc(d.id)}">
          <i style="background:linear-gradient(135deg,${(d.swatch || ["#2c2c2e", "#555", "#888"]).join(",")})"></i>
          <b>${esc(d.name)}</b><span>${esc(d.genre || (d.builtin ? "" : "내 디자인"))}</span>
        </button>`).join("");
    };
    const syncTokens = () => modal.querySelectorAll("[data-token]").forEach((sel) => { sel.value = state.tokens[sel.dataset.token]; });
    const renderBlocks = () => {
      $(".zsc-st-blocks").innerHTML = state.blocks.map((b, i) => this.blockEditor(b, i, state.blocks.length)).join("");
      update();
    };
    const setDesign = (id) => {
      state.design = id || null;
      view.mode = state.design ? "design" : "plain";
      lastDesignKey = "";
      renderDesigns(); syncView(); update();
    };
    const loadBlocks = (spec) => {
      state.blocks = spec.map(([type, data]) => this.newBlock(type, data));
      renderBlocks();
    };

    modal.querySelectorAll("[data-token]").forEach((sel) => sel.addEventListener("change", () => {
      state.tokens[sel.dataset.token] = sel.value;
      update();
    }));
    $(".zsc-st-blocks").addEventListener("input", (event) => {
      const field = event.target.dataset.field;
      const card = event.target.closest("[data-id]");
      if (!field || !card) return;
      state.blocks.find((b) => b.id === card.dataset.id)[field] = event.target.value;
      update();
    });
    $('[data-action="add"]').addEventListener("change", (event) => {
      if (!event.target.value) return;
      state.blocks.push(this.newBlock(event.target.value));
      event.target.value = "";
      renderBlocks();
      $(".zsc-st-blocks").lastElementChild.scrollIntoView({ block: "nearest" });
    });

    modal.addEventListener("click", async (event) => {
      const target = event.target.closest("button");
      if (!target || target.closest(".zsc-st-sheet")) return;
      const action = target.dataset.action;
      if (action === "close") { update(); modal.remove(); }
      if (target.dataset.design !== undefined) setDesign(target.dataset.design);
      if (target.dataset.mode) { view.mode = target.dataset.mode; syncView(); }
      if (target.dataset.width) { view.width = target.dataset.width; syncView(); }
      if (action === "market") this.openMarket(modal, { onApply: (d) => { setDesign(d.id); msg(`"${d.name}" 디자인을 적용했어요.`); }, onSample: (d) => { setDesign(d.id); loadBlocks(d.sample); msg(`"${d.name}" 샘플 내용을 불러왔어요. 내 작품에 맞게 고쳐 주세요.`); } });
      if (action === "ai-design") this.openAiDesign(modal, state, (d) => { setDesign(d.id); msg(`"${d.name}" 디자인을 저장하고 적용했어요.`); });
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
      if (card && ["up", "down", "remove"].includes(action)) {
        const i = state.blocks.findIndex((b) => b.id === card.dataset.id);
        if (action === "remove") state.blocks.splice(i, 1);
        if (action === "up" && i > 0) state.blocks.splice(i - 1, 0, state.blocks.splice(i, 1)[0]);
        if (action === "down" && i < state.blocks.length - 1) state.blocks.splice(i + 1, 0, state.blocks.splice(i, 1)[0]);
        renderBlocks();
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
        const done = await this.insertIntoZeta(md, target);
        if (done === "confirm") msg("소개글 입력창에 이미 글이 있어요. 한 번 더 누르면 지금 글로 바꿔요.");
        else if (done === "inserted") { msg("소개글에 넣었어요. 제타 화면에서 확인하고 저장해 주세요."); setTimeout(() => modal.remove(), 900); }
        else {
          await navigator.clipboard.writeText(md);
          msg("소개글 입력창을 못 찾아서 복사해 뒀어요. '나만의 소개글 꾸미기'를 켜고 붙여 넣어 주세요.");
        }
      }
    });

    syncTokens();
    await renderDesigns();
    syncView();
    renderBlocks();
  },

  // ---------------------------------------------------------------- 디자인 마켓
  async openMarket(modal, { onApply, onSample }) {
    const esc = ZSC.util.escape;
    const sheet = modal.querySelector(".zsc-st-sheet");
    sheet.hidden = false;
    sheet.innerHTML = `
      <div class="zsc-st-sheet-card">
        <header><b>디자인 마켓</b><input class="zsc-st-search" placeholder="이름, 장르, 만든 사람으로 찾기"><button class="zsc-btn" data-act="close">닫기 ✕</button></header>
        <div class="zsc-st-market"></div>
        <div class="zsc-st-preview" hidden><div class="zsc-st-preview-bar"><b></b><button class="zsc-btn" data-act="back">← 목록</button></div><div class="zsc-st-preview-box"></div></div>
        <footer><input class="zsc-st-code" placeholder="공유 코드(ZSD1:...)를 붙여 넣어 받기"><button class="zsc-btn" data-act="import">받기</button><p class="zsc-ed-msg"></p></footer>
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
          <i style="background:linear-gradient(135deg,${(d.swatch || ["#2c2c2e", "#6728ff", "#999"]).join(",")})"></i>
          <div><b>${esc(d.name)}</b><span>${esc(d.genre || "")} · ${esc(d.author || "익명")}</span><p>${esc(d.desc || "")}</p></div>
          <div class="zsc-st-mact">
            <button class="zsc-btn" data-act="preview">미리보기</button>
            <button class="zsc-btn zsc-primary" data-act="apply">적용</button>
            ${d.sample ? `<button class="zsc-btn" data-act="sample">샘플 내용까지</button>` : ""}
            ${own ? `<button class="zsc-btn" data-act="publish">${d.published ? "공개 취소" : "마켓에 공개"}</button>
                     <button class="zsc-btn" data-act="code">공유 코드 복사</button>
                     <button class="zsc-btn" data-act="delete">삭제</button>` : ""}
          </div>
        </div>`;
      $(".zsc-st-market").innerHTML =
        (list.length ? list.map((d) => card(d, ownIds.has(d.id))).join("") : `<p class="zsc-st-empty">찾는 디자인이 없어요.</p>`) +
        (privateMine.length ? `<h5>내 비공개 디자인</h5>` + privateMine.map((d) => card(d, true)).join("") : "");
    };
    $(".zsc-st-search").addEventListener("input", render);
    sheet.onclick = async (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const act = button.dataset.act;
      if (act === "close") { sheet.hidden = true; sheet.innerHTML = ""; return; }
      if (act === "back") { $(".zsc-st-preview").hidden = true; $(".zsc-st-market").hidden = false; return; }
      if (act === "import") {
        try { const d = await this.importCode($(".zsc-st-code").value); $(".zsc-st-code").value = ""; note(`"${d.name}" 디자인을 받았어요. 내 디자인에도 들어갔어요.`); render(); }
        catch (error) { note(error.message, true); }
        return;
      }
      const id = button.closest("[data-id]") && button.closest("[data-id]").dataset.id;
      const design = await this.findDesign(id);
      if (!design) return;
      if (act === "preview") {
        $(".zsc-st-market").hidden = true;
        $(".zsc-st-preview").hidden = false;
        $(".zsc-st-preview-bar b").textContent = design.name;
        const content = design.sample ? this.toContent(design.sample.map(([t, d]) => this.newBlock(t, d))) : this.toContent(this.fromTemplate(this.TEMPLATES[0]).blocks);
        await ZSC.stage.renderFrame($(".zsc-st-preview-box"), design.html, { content });
      }
      if (act === "apply") { onApply(design); sheet.hidden = true; sheet.innerHTML = ""; }
      if (act === "sample") { onSample(design); sheet.hidden = true; sheet.innerHTML = ""; }
      if (act === "publish") { await this.saveDesign(Object.assign({}, design, { published: !design.published })); note(design.published ? "공개를 취소했어요." : "마켓에 공개했어요. 공유 코드로 다른 사람에게 보낼 수 있어요."); render(); }
      if (act === "code") { await navigator.clipboard.writeText(this.shareCode(design)); note("공유 코드를 복사했어요. 다른 사람이 마켓 아래 칸에 붙여 넣으면 같은 디자인을 받아요."); }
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
    sheet.innerHTML = `
      <div class="zsc-st-sheet-card">
        <header><b>✨ AI로 새 디자인 만들기</b><button class="zsc-btn" data-act="close">닫기 ✕</button></header>
        <div class="zsc-st-ai">
          <label>원하는 느낌<textarea class="zsc-vibe" rows="3" placeholder="예) 아이돌 데뷔 무대 포스터처럼. 핑크 네온, 캐릭터마다 응원봉 색이 다르게."></textarea></label>
          <label>디자인 이름<input class="zsc-st-name" placeholder="예) 네온 무대"></label>
          <label>장르<input class="zsc-st-genre" placeholder="예) 아이돌 · 현대"></label>
          <p class="zsc-hint">지금 내용으로 미리 보지만, 디자인에는 글이 들어가지 않아서 다른 작품에도 그대로 쓸 수 있어요.</p>
          <div class="zsc-st-row"><button class="zsc-btn zsc-primary" data-act="make">만들기</button>
            <button class="zsc-btn" data-act="save" disabled>내 디자인에 저장</button>
            <button class="zsc-btn" data-act="publish" disabled>저장하고 마켓에 공개</button></div>
          <p class="zsc-ed-msg"></p>
          <div class="zsc-st-preview-box"></div>
        </div>
      </div>`;
    const $ = (sel) => sheet.querySelector(sel);
    const note = (text, error) => { $(".zsc-ed-msg").textContent = text; $(".zsc-ed-msg").classList.toggle("zsc-error", !!error); };
    let html = null;
    sheet.onclick = async (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const act = button.dataset.act;
      if (act === "close") { sheet.hidden = true; sheet.innerHTML = ""; return; }
      if (act === "make") {
        const vibe = $(".zsc-vibe").value.trim();
        if (!vibe) { note("원하는 느낌을 한 줄이라도 적어 주세요.", true); return; }
        button.disabled = true;
        button.textContent = "만드는 중… (1분쯤)";
        const content = this.toContent(state.blocks);
        const result = await chrome.runtime.sendMessage({ type: "generate-design", payload: { vibe, content } });
        button.disabled = false;
        button.textContent = "다시 만들기";
        if (!result || !result.ok) { note((result && result.error) || "알 수 없는 오류가 났어요.", true); return; }
        html = result.html;
        note("마음에 들면 저장해 주세요.");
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
          published: act === "publish",
        });
        sheet.hidden = true; sheet.innerHTML = "";
        onSaved(design);
      }
    };
  },

  blockEditor(block, index, total) {
    const def = this.BLOCKS[block.type];
    const esc = ZSC.util.escape;
    return `
      <div class="zsc-ed-char zsc-st-block" data-id="${block.id}">
        <div class="zsc-st-block-head">
          <b>${esc(def.name)}</b>
          <button class="zsc-btn" data-action="up" ${index === 0 ? "disabled" : ""} title="위로">↑</button>
          <button class="zsc-btn" data-action="down" ${index === total - 1 ? "disabled" : ""} title="아래로">↓</button>
          <button class="zsc-btn" data-action="remove" title="삭제">✕</button>
        </div>
        ${def.fields.map(([key, label, kind]) => kind === "area"
          ? `<label>${esc(label)}<textarea data-field="${key}" rows="3">${esc(block[key] || "")}</textarea></label>`
          : `<label>${esc(label)}<input data-field="${key}" value="${esc(block[key] || "")}"></label>`).join("")}
      </div>`;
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
  async insertIntoZeta(md, button) {
    const editor = await this.findIntroEditor();
    if (!editor) return "missing";
    const current = editor.tagName === "TEXTAREA" ? editor.value : editor.innerText;
    if (current.trim() && button.dataset.confirm !== "yes") {
      button.dataset.confirm = "yes";
      return "confirm";
    }
    delete button.dataset.confirm;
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
