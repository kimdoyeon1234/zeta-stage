// [Creator Studio] 소개글 디자인 편집기 화면
// 왼쪽: 템플릿, 디자인 토큰, 블록 목록 / 오른쪽: 제타 문법 미리보기(PC·모바일 폭), 글자 수, 넣기 버튼.
// 결과는 제타 소개글 입력창에 넣기만 하고, 저장은 작가가 제타 화면에서 직접 누른다.

Object.assign(ZSC.studio, {
  draftKey() { return "studio:" + ZSC.util.getPlotId(); },

  async open() {
    const saved = await ZSC.util.get(this.draftKey(), null);
    const state = saved || this.fromTemplate(this.TEMPLATES[0]);
    const modal = document.createElement("div");
    modal.className = "zsc-ed zsc-st";
    modal.innerHTML = `
      <div class="zsc-ed-panel">
        <header><b>Creator Studio · 소개글 꾸미기</b><button class="zsc-btn" data-action="close">닫기 ✕</button></header>
        <div class="zsc-ed-scroll">
          <section>
            <h4>1. 장르 템플릿</h4>
            <div class="zsc-st-templates">${this.TEMPLATES.map((t) => `
              <button class="zsc-st-tpl" data-template="${t.id}"><b>${t.name}</b><span>${t.hint}</span></button>`).join("")}
            </div>
          </section>
          <section>
            <h4>2. 꾸밈</h4>
            <div class="zsc-ed-grid">${Object.entries(this.TOKENS).map(([key, def]) => `
              <label>${def.label}<select data-token="${key}">${def.options.map((o) => {
                const [value, text] = Array.isArray(o) ? o : [o, o || "없음"];
                return `<option value="${ZSC.util.escape(value)}">${ZSC.util.escape(text)}</option>`;
              }).join("")}</select></label>`).join("")}
            </div>
          </section>
          <section>
            <h4>3. 블록</h4>
            <div class="zsc-st-blocks"></div>
            <label class="zsc-st-add">블록 추가<select data-action="add">
              <option value="">+ 추가할 블록 고르기</option>
              ${Object.entries(this.BLOCKS).map(([type, def]) => `<option value="${type}">${def.name}</option>`).join("")}
            </select></label>
          </section>
        </div>
        <footer>
          <p class="zsc-ed-msg" data-msg="main"></p>
          <button class="zsc-btn" data-action="copy">마크다운 복사</button>
          <button class="zsc-btn zsc-primary" data-action="insert">소개글에 넣기</button>
        </footer>
      </div>
      <div class="zsc-ed-preview">
        <div class="zsc-ed-preview-bar zsc-st-bar">
          <span>미리보기</span>
          <button class="zsc-btn zsc-st-on" data-width="pc">PC</button>
          <button class="zsc-btn" data-width="mobile">모바일</button>
          <span class="zsc-st-count"></span>
        </div>
        <div class="zsc-ed-preview-frame">
          <ul class="zsc-st-warn"></ul>
          <article class="zsc-st-md"></article>
        </div>
      </div>`;
    document.body.appendChild(modal);

    const $ = (sel) => modal.querySelector(sel);
    const msg = (text, error) => {
      $('[data-msg="main"]').textContent = text || "";
      $('[data-msg="main"]').classList.toggle("zsc-error", !!error);
    };
    let saveTimer = null;
    const update = () => {
      const md = this.serialize(state.blocks, state.tokens);
      const result = this.check(md, state.blocks);
      $(".zsc-st-md").innerHTML = this.renderMarkdown(md);
      $(".zsc-st-count").textContent = `${result.chars.toLocaleString()} / 10,000자 · 이미지 ${result.images} / 5`;
      $(".zsc-st-count").classList.toggle("zsc-error", result.chars > this.LIMITS.chars || result.images > this.LIMITS.images);
      $(".zsc-st-warn").innerHTML = result.warnings.map((w) => `<li>${ZSC.util.escape(w)}</li>`).join("");
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => ZSC.util.set(this.draftKey(), state), 500); // 작성 중인 내용 자동 저장
      return md;
    };
    const syncTokens = () => modal.querySelectorAll("[data-token]").forEach((sel) => { sel.value = state.tokens[sel.dataset.token]; });
    const renderBlocks = () => {
      $(".zsc-st-blocks").innerHTML = state.blocks.map((b, i) => this.blockEditor(b, i, state.blocks.length)).join("");
      update();
    };

    // 토큰 하나를 바꾸면 소개글 전체 꾸밈이 한 번에 바뀐다.
    modal.querySelectorAll("[data-token]").forEach((sel) => sel.addEventListener("change", () => {
      state.tokens[sel.dataset.token] = sel.value;
      update();
    }));
    // 글자 입력은 블록 목록을 다시 그리지 않고 상태만 바꾼다. (입력 중 커서가 튀지 않게)
    $(".zsc-st-blocks").addEventListener("input", (event) => {
      const field = event.target.dataset.field;
      const card = event.target.closest("[data-id]");
      if (!field || !card) return;
      const block = state.blocks.find((b) => b.id === card.dataset.id);
      block[field] = event.target.value;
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
      if (!target) return;
      const action = target.dataset.action;
      if (action === "close") { update(); modal.remove(); }
      if (target.dataset.template) {
        const template = this.TEMPLATES.find((t) => t.id === target.dataset.template);
        const hasText = state.blocks.some((b) => Object.keys(b).some((k) => !["id", "type"].includes(k) && b[k]));
        if (hasText && target.dataset.confirm !== "yes") {
          target.dataset.confirm = "yes";
          msg(`지금 블록이 ${template.name} 템플릿으로 바뀌어요. 한 번 더 누르면 바꿔요.`);
          return;
        }
        delete target.dataset.confirm;
        Object.assign(state, this.fromTemplate(template));
        syncTokens();
        renderBlocks();
        msg(`${template.name} 템플릿을 불러왔어요. 내용을 내 작품에 맞게 고쳐 주세요.`);
      }
      const card = target.closest("[data-id]");
      if (card && ["up", "down", "remove"].includes(action)) {
        const i = state.blocks.findIndex((b) => b.id === card.dataset.id);
        if (action === "remove") state.blocks.splice(i, 1);
        if (action === "up" && i > 0) state.blocks.splice(i - 1, 0, state.blocks.splice(i, 1)[0]);
        if (action === "down" && i < state.blocks.length - 1) state.blocks.splice(i + 1, 0, state.blocks.splice(i, 1)[0]);
        renderBlocks();
      }
      if (target.dataset.width) {
        modal.querySelectorAll("[data-width]").forEach((b) => b.classList.toggle("zsc-st-on", b === target));
        $(".zsc-st-md").classList.toggle("zsc-st-mobile", target.dataset.width === "mobile");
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
    renderBlocks();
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
