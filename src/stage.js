// [기능 1] 몰입형 연출 (Stage)
// 작가가 편집 화면(Creator Studio)에서 "원하는 느낌"을 적으면 AI가 소개를 인터랙티브 페이지로 만들고,
// 플롯 소개 페이지의 "소개"와 "캐릭터" 구역에서 원래 글 대신 보여 준다.

ZSC.stage = {
  // 연출을 붙일 수 있는 구역. 제타 소개 페이지의 제목 글자로 위치를 찾는다.
  SECTIONS: {
    intro: {
      heading: "소개",
      placeholder: "예) 에브리타임 경영학과 게시판에 익명 글이 올라온 화면처럼. 공감·스크랩 수는 알아서. 댓글을 다 읽으면 단톡방 알림이 뜨게.",
      contentPlaceholder: "예)\n[게시글] 글쓴이: 익명 / 제목: 경영학과 차예서 아는 사람?\n본문: 이번에 과수석으로 들어온 1학년 있잖아...\n[댓글]\n익명1: 아 그 냉미녀? 과 OT 때 아무하고도 말 안 하던데\n익명2: 사는 곳까지 묻는 건 좀 선 넘었다 ㅋㅋ\n[단톡방 알림] 차예서: 에브리타임에 제 얘기 쓴 사람, 누군지 압니다.",
    },
    character: {
      heading: "캐릭터",
      placeholder: "예) 사진이 겨울이니까 눈이 내리고 사진이 바람에 살짝 흔들리게. 학생증 카드, 내 키와 나란히 서 보는 등신대 비교, 성격은 눌러서 뒤집는 카드로.",
      contentPlaceholder: "예)\n[학생증] 울림대학교 경영학과 1학년 / 학번 26-1001 / 168cm\n[성격 카드] 도도함 → \"내가 너한테 관심이라도 가져야 해?\"\n철벽 → \"용건만 말해.\"\n[숨은 카드] 고양이 사진을 몰래 저장해 둔 휴대폰 앨범",
    },
  },

  // 작가가 편집기에서 정한 설정(캐릭터 이미지, 눈 위치, 날씨, 소리 등). 편집기가 없으면 빈 객체.
  configKey() {
    return "stagecfg:" + ZSC.util.getPlotId();
  },

  // sandbox 안 연출 키트(ZS.data)로 넘길 재료 데이터
  async kitData() {
    return {
      profile: await ZSC.profile.load(),
      config: await ZSC.util.get(this.configKey(), {}),
      user: { height: await ZSC.util.get("userHeight", 165) },
    };
  },

  storageKey(sectionId) {
    // 처음 만든 소개 연출과 호환되도록 소개는 예전 키를 그대로 쓴다.
    const suffix = sectionId === "intro" ? "" : ":" + sectionId;
    return "stage:" + ZSC.util.getPlotId() + suffix;
  },

  async mount() {
    if (!ZSC.util.isProfilePage()) return;
    for (const sectionId of Object.keys(this.SECTIONS)) {
      await this.mountSection(sectionId);
    }
  },

  // 구역 제목 아래에 툴바를 붙인다. 이미 붙어 있으면 아무것도 안 한다.
  async mountSection(sectionId) {
    const section = this.SECTIONS[sectionId];
    const heading = ZSC.util.findHeading(section.heading);
    if (!heading || heading.dataset.zscMounted) return;
    const original = heading.nextElementSibling;
    if (!original) return;
    heading.dataset.zscMounted = "true";

    const toolbar = document.createElement("div");
    toolbar.className = "zsc-toolbar";
    toolbar.innerHTML = `
      ${sectionId === "character" ? `
        <button class="zsc-btn" data-action="profile">📋 프로필로 정리</button>
        <button class="zsc-btn" data-action="profile-refresh" hidden>다시 정리</button>` : ""}
      <button class="zsc-btn" data-action="toggle" hidden>원본 보기</button>
      <button class="zsc-btn" data-action="export" hidden>HTML 저장</button>
      <span class="zsc-status" hidden></span>
    `;
    heading.after(toolbar);

    const frameBox = document.createElement("div");
    frameBox.className = "zsc-frame-box";
    frameBox.hidden = true;
    toolbar.after(frameBox);

    const profileBox = document.createElement("div");
    profileBox.className = "zsc-profile-box";
    profileBox.hidden = true;
    frameBox.after(profileBox);

    const ctx = { sectionId, section, heading, original, toolbar, frameBox, profileBox, html: null, view: "original", lastView: null };
    toolbar.addEventListener("click", (event) => {
      const action = event.target.dataset.action;
      if (action === "profile") this.showProfile(ctx, false);
      if (action === "profile-refresh") this.showProfile(ctx, true);
      if (action === "toggle") this.toggle(ctx);
      if (action === "export") this.exportHtml(ctx);
    });

    // 전에 만든 연출이 있으면 바로 보여 준다.
    const saved = await ZSC.util.get(this.storageKey(sectionId), null);
    if (saved) this.show(ctx, saved.html);
  },

  // 원본 / AI 연출 / 프로필 중 하나만 보이게 한다.
  setView(ctx, view) {
    if (view !== "original") ctx.lastView = view;
    ctx.view = view;
    ctx.original.hidden = view !== "original";
    ctx.frameBox.hidden = view !== "stage";
    ctx.profileBox.hidden = view !== "profile";
    const $ = (action) => ctx.toolbar.querySelector(`[data-action="${action}"]`);
    $("toggle").hidden = !ctx.lastView;
    $("toggle").textContent = view === "original"
      ? (ctx.lastView === "profile" ? "프로필 보기" : "연출 보기")
      : "원본 보기";
    $("export").hidden = view !== "stage";
    if ($("profile-refresh")) $("profile-refresh").hidden = view !== "profile";
  },

  // 저장된 프로필이 있으면 보여 주고, 없거나 다시 정리를 누르면 AI로 정리한다.
  async showProfile(ctx, refresh) {
    const status = ctx.toolbar.querySelector(".zsc-status");
    const buttons = ctx.toolbar.querySelectorAll("button");
    let profile = refresh ? null : await ZSC.profile.load();
    if (!profile) {
      buttons.forEach((b) => { b.disabled = true; });
      status.hidden = false;
      status.className = "zsc-status";
      status.textContent = "AI가 소개글에서 캐릭터 정보를 정리하는 중… (30초쯤 걸려요)";
      try {
        profile = await ZSC.profile.extract();
        status.hidden = true;
      } catch (error) {
        status.className = "zsc-status zsc-error";
        status.textContent = error.message;
        return;
      } finally {
        buttons.forEach((b) => { b.disabled = false; });
      }
    }
    ZSC.profile.render(ctx.profileBox, profile);
    this.setView(ctx, "profile");
  },

  // 소개 원문, 등장인물, 이미지 주소를 화면에서 모은다.
  collectSource(ctx) {
    const introHeading = ZSC.util.findHeading("소개");
    const charHeading = ZSC.util.findHeading("캐릭터");
    const textAfter = (h) => (h && h.parentElement ? h.parentElement.innerText.replace(h.textContent, "").trim() : "");
    const intro = ctx.sectionId === "intro" ? ctx.original.innerText.trim() : textAfter(introHeading).slice(0, 2000);
    const characters = ctx.sectionId === "character" ? ctx.original.innerText.trim().slice(0, 6000) : textAfter(charHeading).slice(0, 3000);
    const images = [...document.querySelectorAll("main img")]
      .map((img) => img.currentSrc || img.src)
      .filter((src) => src && src.startsWith("https://"))
      .filter((src, i, all) => all.indexOf(src) === i)
      .slice(0, 6);
    return { section: ctx.sectionId, title: ZSC.util.getPlotTitle(), intro, characters, images };
  },

  openEditor(ctx) {
    const modal = document.createElement("div");
    modal.className = "zsc-modal";
    modal.innerHTML = `
      <div class="zsc-modal-card">
        <h3>어떤 느낌의 ${ZSC.util.escape(ctx.section.heading)}로 만들고 싶나요?</h3>
        <p class="zsc-hint">AI가 이 플롯의 글과 이미지를 읽고, 적어 주신 분위기대로 연출 페이지를 만들어요.</p>
        <label class="zsc-label">원하는 느낌·디자인</label>
        <textarea class="zsc-vibe" rows="4"></textarea>
        <label class="zsc-label">안에 들어갈 내용 <span class="zsc-hint">(적은 글은 그대로 들어가요. 비우면 원래 글을 써요)</span></label>
        <textarea class="zsc-content" rows="7"></textarea>
        <p class="zsc-error" hidden></p>
        <div class="zsc-modal-actions">
          <span class="zsc-hint zsc-draft-note"></span>
          <button class="zsc-btn" data-action="cancel">취소</button>
          <button class="zsc-btn" data-action="draft">임시 저장</button>
          <button class="zsc-btn zsc-primary" data-action="go">만들기</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    const vibeInput = modal.querySelector(".zsc-vibe");
    vibeInput.placeholder = ctx.section.placeholder;
    const contentInput = modal.querySelector(".zsc-content");
    contentInput.placeholder = ctx.section.contentPlaceholder;
    const errorBox = modal.querySelector(".zsc-error");
    vibeInput.focus();
    // 임시 저장해 둔 글이 있으면 다시 채운다.
    const draftKey = "aidraft:" + ZSC.util.getPlotId() + ":" + (ctx.sectionId || "intro");
    const draftNote = modal.querySelector(".zsc-draft-note");
    const stamp = (at) => new Date(at).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
    ZSC.util.get(draftKey, null).then((d) => {
      if (!d) return;
      if (!vibeInput.value) vibeInput.value = d.vibe || "";
      if (!contentInput.value) contentInput.value = d.content || "";
      draftNote.textContent = `${stamp(d.at)}에 임시 저장한 글을 불러왔어요`;
    });

    modal.addEventListener("click", async (event) => {
      const action = event.target.dataset.action;
      if (event.target === modal || action === "cancel") modal.remove();
      if (action === "draft") {
        const at = Date.now();
        await ZSC.util.set(draftKey, { vibe: vibeInput.value, content: contentInput.value, at });
        draftNote.textContent = `${stamp(at)} 임시 저장했어요`;
        return;
      }
      if (action !== "go") return;

      const vibe = vibeInput.value.trim();
      if (!vibe) {
        errorBox.hidden = false;
        errorBox.textContent = "원하는 느낌을 한 줄이라도 적어 주세요.";
        return;
      }
      const options = [];

      const goButton = event.target;
      goButton.disabled = true; // 생성 중 중복 요청 방지
      goButton.textContent = "만드는 중… (1~2분, 붐비면 자동으로 다시 시도해요)";
      errorBox.hidden = true;

      const content = contentInput.value.trim();
      // 연출 키트가 쓸 캐릭터 정보가 없으면 먼저 정리한다.
      if (!(await ZSC.profile.load())) {
        goButton.textContent = "캐릭터 정보 정리하는 중… (30초쯤)";
        try {
          await ZSC.profile.extract();
        } catch (error) {
          // 정리에 실패해도 연출은 원문만으로 만들 수 있으니 계속 진행한다.
        }
        goButton.textContent = "만드는 중… (1~2분, 붐비면 자동으로 다시 시도해요)";
      }
      const { profile, config } = await this.kitData();
      const source = ctx.collect ? ctx.collect() : this.collectSource(ctx);
      const payload = { ...source, vibe, content, options, profile, config };
      const result = await chrome.runtime.sendMessage({ type: "generate-stage", payload });

      if (!result || !result.ok) {
        goButton.disabled = false;
        goButton.textContent = "다시 시도";
        errorBox.hidden = false;
        errorBox.textContent = (result && result.error) || "알 수 없는 오류가 났어요.";
        return;
      }
      await ZSC.util.set(this.storageKey(ctx.sectionId), { html: result.html, vibe, createdAt: Date.now() });
      modal.remove();
      if (ctx.onDone) ctx.onDone(result.html);
      else this.show(ctx, result.html);
    });
  },

  // 격리된 sandbox.html을 iframe으로 띄우고, 준비되면 HTML을 보낸다.
  async show(ctx, html) {
    ctx.html = html;
    await this.renderFrame(ctx.frameBox, html);
    this.setView(ctx, "stage");
  },

  // 소개 페이지와 편집 화면 미리보기가 같이 쓰는 연출 표시 함수
  // extra: 디자인 템플릿처럼 추가로 넘길 데이터 (예: { content })
  async renderFrame(box, html, extra) {
    const data = Object.assign(await this.kitData(), extra || {});
    const previous = box.querySelector("iframe");
    const frame = document.createElement("iframe");
    frame.className = "zsc-frame";
    if (previous) frame.style.height = previous.style.height; // 다시 그릴 때 높이가 튀지 않게
    frame.src = chrome.runtime.getURL("sandbox.html");
    box.innerHTML = "";
    box.appendChild(frame);

    const onMessage = (event) => {
      if (!frame.isConnected) { window.removeEventListener("message", onMessage); return; }
      if (event.source !== frame.contentWindow) return;
      if (event.data.type === "zsc-ready") {
        frame.contentWindow.postMessage({ type: "zsc-render", html, data }, "*");
      }
      if (event.data.type === "zsc-height") {
        // 너무 길어지는 것을 막기 위해 최대 높이를 둔다.
        frame.style.height = Math.min(Math.max(event.data.height, 120), 8000) + "px";
      }
    };
    window.addEventListener("message", onMessage);
  },

  toggle(ctx) {
    this.setView(ctx, ctx.view === "original" ? ctx.lastView : "original");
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
