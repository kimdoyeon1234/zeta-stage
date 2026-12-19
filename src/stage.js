// [기능 1] 연출 소개 (Stage)
// 플롯 소개 페이지에서 제작자가 "원하는 느낌"을 적으면,
// AI가 소개 글을 인터랙티브 페이지로 만들어 원래 소개 자리에 보여 준다.

ZSC.stage = {
  OPTIONS: [
    "들어가기 전 봉인·문·커튼 같은 열기 연출",
    "클릭하면 나오는 숨은 페이지(비밀 설정)",
    "독자가 자기 이름이나 역할을 넣으면 문장이 바뀌는 부분",
    "웹툰 컷처럼 장면을 나눠 보여 주기",
    "배경 효과(눈, 별, 촛불, 빗방울 등)",
  ],

  storageKey() {
    return "stage:" + ZSC.util.getPlotId();
  },

  // 소개 페이지에 툴바를 붙인다. 이미 붙어 있으면 아무것도 안 한다.
  async mount() {
    if (!ZSC.util.isProfilePage()) return;
    const heading = ZSC.util.findHeading("소개");
    if (!heading || heading.dataset.zscMounted) return;
    const original = heading.nextElementSibling;
    if (!original) return;
    heading.dataset.zscMounted = "true";

    const toolbar = document.createElement("div");
    toolbar.className = "zsc-toolbar";
    toolbar.innerHTML = `
      <button class="zsc-btn zsc-primary" data-action="create">✨ 연출 만들기</button>
      <button class="zsc-btn" data-action="toggle" hidden>원본 소개 보기</button>
      <button class="zsc-btn" data-action="export" hidden>HTML 저장</button>
    `;
    heading.after(toolbar);

    const frameBox = document.createElement("div");
    frameBox.className = "zsc-frame-box";
    frameBox.hidden = true;
    toolbar.after(frameBox);

    const ctx = { heading, original, toolbar, frameBox, html: null };
    toolbar.addEventListener("click", (event) => {
      const action = event.target.dataset.action;
      if (action === "create") this.openEditor(ctx);
      if (action === "toggle") this.toggle(ctx);
      if (action === "export") this.exportHtml(ctx);
    });

    // 전에 만든 연출이 있으면 바로 보여 준다.
    const saved = await ZSC.util.get(this.storageKey(), null);
    if (saved) this.show(ctx, saved.html);
  },

  // 소개 원문, 등장인물, 이미지 주소를 화면에서 모은다.
  collectSource(ctx) {
    const intro = ctx.original.innerText.trim();
    const charHeading = ZSC.util.findHeading("캐릭터");
    const characters = charHeading && charHeading.parentElement
      ? charHeading.parentElement.innerText.replace(/^캐릭터\s*/, "").slice(0, 3000)
      : "";
    const images = [...document.querySelectorAll("main img")]
      .map((img) => img.currentSrc || img.src)
      .filter((src) => src && src.startsWith("https://"))
      .filter((src, i, all) => all.indexOf(src) === i)
      .slice(0, 6);
    return { title: ZSC.util.getPlotTitle(), intro, characters, images };
  },

  openEditor(ctx) {
    const modal = document.createElement("div");
    modal.className = "zsc-modal";
    modal.innerHTML = `
      <div class="zsc-modal-card">
        <h3>어떤 느낌의 소개로 만들고 싶나요?</h3>
        <p class="zsc-hint">AI가 이 플롯의 소개 글을 읽고, 적어 주신 분위기대로 연출 페이지를 만들어요.</p>
        <textarea class="zsc-vibe" rows="5" placeholder="예) 마법 학교 입학 통지서처럼. 낡은 양피지에 흘림체 글씨, 붉은 밀랍 봉인을 누르면 봉투가 열리고 편지가 펼쳐지면 좋겠어요."></textarea>
        <div class="zsc-options">
          ${this.OPTIONS.map((label, i) => `
            <label><input type="checkbox" value="${i}"> ${ZSC.util.escape(label)}</label>
          `).join("")}
        </div>
        <p class="zsc-error" hidden></p>
        <div class="zsc-modal-actions">
          <button class="zsc-btn" data-action="cancel">취소</button>
          <button class="zsc-btn zsc-primary" data-action="go">만들기</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    const vibeInput = modal.querySelector(".zsc-vibe");
    const errorBox = modal.querySelector(".zsc-error");
    vibeInput.focus();

    modal.addEventListener("click", async (event) => {
      const action = event.target.dataset.action;
      if (event.target === modal || action === "cancel") modal.remove();
      if (action !== "go") return;

      const vibe = vibeInput.value.trim();
      if (!vibe) {
        errorBox.hidden = false;
        errorBox.textContent = "원하는 느낌을 한 줄이라도 적어 주세요.";
        return;
      }
      const options = [...modal.querySelectorAll("input:checked")].map(
        (box) => this.OPTIONS[Number(box.value)]
      );

      const goButton = event.target;
      goButton.disabled = true; // 생성 중 중복 요청 방지
      goButton.textContent = "만드는 중… (1~2분)";
      errorBox.hidden = true;

      const payload = { ...this.collectSource(ctx), vibe, options };
      const result = await chrome.runtime.sendMessage({ type: "generate-stage", payload });

      if (!result || !result.ok) {
        goButton.disabled = false;
        goButton.textContent = "다시 시도";
        errorBox.hidden = false;
        errorBox.textContent = (result && result.error) || "알 수 없는 오류가 났어요.";
        return;
      }
      await ZSC.util.set(this.storageKey(), { html: result.html, vibe, createdAt: Date.now() });
      modal.remove();
      this.show(ctx, result.html);
    });
  },

  // 격리된 sandbox.html을 iframe으로 띄우고, 준비되면 HTML을 보낸다.
  show(ctx, html) {
    ctx.html = html;
    ctx.frameBox.innerHTML = "";
    const frame = document.createElement("iframe");
    frame.className = "zsc-frame";
    frame.src = chrome.runtime.getURL("sandbox.html");
    ctx.frameBox.appendChild(frame);

    const onMessage = (event) => {
      if (event.source !== frame.contentWindow) return;
      if (event.data.type === "zsc-ready") {
        frame.contentWindow.postMessage({ type: "zsc-render", html }, "*");
      }
      if (event.data.type === "zsc-height") {
        // 너무 길어지는 것을 막기 위해 최대 높이를 둔다.
        frame.style.height = Math.min(Math.max(event.data.height, 200), 4000) + "px";
      }
    };
    window.addEventListener("message", onMessage);

    ctx.frameBox.hidden = false;
    ctx.original.hidden = true;
    ctx.toolbar.querySelector('[data-action="create"]').textContent = "✨ 다시 만들기";
    ctx.toolbar.querySelector('[data-action="toggle"]').hidden = false;
    ctx.toolbar.querySelector('[data-action="toggle"]').textContent = "원본 소개 보기";
    ctx.toolbar.querySelector('[data-action="export"]').hidden = false;
  },

  toggle(ctx) {
    const showingStage = !ctx.frameBox.hidden;
    ctx.frameBox.hidden = showingStage;
    ctx.original.hidden = !showingStage;
    ctx.toolbar.querySelector('[data-action="toggle"]').textContent =
      showingStage ? "연출 보기" : "원본 소개 보기";
  },

  // 제작자가 결과물을 파일로 받아 보관하거나 공유할 수 있게 한다.
  exportHtml(ctx) {
    if (!ctx.html) return;
    const blob = new Blob([ctx.html], { type: "text/html" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${ZSC.util.getPlotTitle() || "zeta-stage"}.html`;
    link.click();
    URL.revokeObjectURL(link.href);
  },
};
