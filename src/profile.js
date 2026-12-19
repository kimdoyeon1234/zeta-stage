// [P0] AI 캐릭터 설정 구조화 - 화면 쪽
// "캐릭터" 구역의 글을 background로 보내 정리된 데이터(JSON)를 받고, 읽기 편한 프로필 카드로 보여 준다.
// 정리된 데이터는 플롯마다 저장해서 오프닝·등신대·편집기에서 다시 쓴다.

ZSC.profile = {
  storageKey() {
    return "profile:" + ZSC.util.getPlotId();
  },

  // 저장된 프로필을 읽는다. 다른 기능(오프닝, 등신대)도 이 함수를 쓴다.
  load() {
    return ZSC.util.get(this.storageKey(), null);
  },

  // 화면에서 소개글, 캐릭터 설명, 캐릭터별 이미지를 모은다.
  collectSource() {
    const textOf = (heading) => {
      if (!heading) return "";
      const box = heading.parentElement;
      return box ? box.innerText.replace(heading.textContent, "").trim() : "";
    };
    return {
      title: ZSC.util.getPlotTitle(),
      intro: textOf(ZSC.util.findHeading("소개")).slice(0, 4000),
      characters: textOf(ZSC.util.findHeading("캐릭터")).slice(0, 8000),
    };
  },

  // 제타는 캐릭터 이미지 alt에 "Profile image of 이름"을 넣는다. 이걸로 이미지와 캐릭터를 잇는다.
  collectImages() {
    const byName = {};
    for (const img of document.querySelectorAll('img[alt^="Profile image of "]')) {
      const name = img.alt.replace("Profile image of ", "").trim();
      const url = this.bestSrc(img);
      if (!url) continue;
      byName[name] = byName[name] || [];
      if (!byName[name].includes(url)) byName[name].push(url);
    }
    return byName;
  },

  // srcset에서 가장 큰 https 주소를 고른다.
  bestSrc(img) {
    const candidates = (img.getAttribute("srcset") || "")
      .split(",")
      .map((part) => part.trim().split(/\s+/)[0])
      .filter((url) => url && url.startsWith("https://"));
    const src = img.currentSrc || img.src;
    return candidates.pop() || (src && src.startsWith("https://") ? src : null);
  },

  // AI로 정리하고 저장한다. 실패하면 에러 문구를 던진다.
  async extract() {
    const result = await chrome.runtime.sendMessage({ type: "extract-profile", payload: this.collectSource() });
    if (!result || !result.ok) throw new Error((result && result.error) || "알 수 없는 오류가 났어요.");
    const images = this.collectImages();
    const profile = result.profile;
    profile.characters.forEach((c) => {
      c.images = images[c.name] || [];
    });
    profile.updatedAt = Date.now();
    await ZSC.util.set(this.storageKey(), profile);
    return profile;
  },

  // 프로필 카드를 그린다. 제타 화면의 CSS와 섞이지 않도록 Shadow DOM 안에 넣는다.
  render(container, profile) {
    const root = container.shadowRoot || container.attachShadow({ mode: "open" });
    const e = ZSC.util.escape;
    const attr = (text) => e(text).replace(/"/g, "&quot;");
    const chips = (items, cls = "") => items.map((t) => `<span class="chip ${cls}">${e(t)}</span>`).join("");
    const row = (label, value) => (value ? `<div class="row"><b>${label}</b><span>${e(value)}</span></div>` : "");
    const w = profile.world;

    root.innerHTML = `
      <style>${this.CSS}</style>
      <section class="world">
        <div class="tags">${chips([w.genre, w.setting, w.mood].filter(Boolean), "soft")}</div>
        ${w.summary ? `<p>${e(w.summary)}</p>` : ""}
      </section>
      <nav class="tabs">
        ${profile.characters.map((c, i) => `<button data-i="${i}" class="${i ? "" : "on"}">${e(c.name)}</button>`).join("")}
      </nav>
      ${profile.characters.map((c, i) => `
        <article class="card" data-i="${i}" ${i ? "hidden" : ""}>
          <div class="head">
            ${c.images[0] ? `<img src="${attr(c.images[0])}" alt="">` : `<div class="noimg">${e(c.name.slice(0, 1))}</div>`}
            <div>
              <h2>${e(c.name)}</h2>
              <div class="meta">${[c.age, c.gender, c.height_cm ? c.height_cm + "cm" : ""].filter(Boolean).map(e).join(" · ")}</div>
              ${c.affiliation ? `<div class="aff">${e(c.affiliation)}</div>` : ""}
            </div>
          </div>
          ${c.sample_line ? `<blockquote>“${e(c.sample_line)}”</blockquote>` : ""}
          ${c.personality.length ? `<h3>성격</h3><div class="tags">${chips(c.personality)}</div>` : ""}
          ${c.personality_detail ? `<p>${e(c.personality_detail)}</p>` : ""}
          ${c.likes.length || c.dislikes.length ? `
            <div class="two">
              <div><h3>좋아하는 것</h3><div class="tags">${chips(c.likes, "like")}</div></div>
              <div><h3>싫어하는 것</h3><div class="tags">${chips(c.dislikes, "dislike")}</div></div>
            </div>` : ""}
          ${row("외모", c.appearance)}
          ${row("말투", c.speech_style)}
          ${c.relations.length ? `<h3>관계</h3><ul class="rel">${c.relations
            .map((r) => `<li><b>${e(r.target)}</b><span>${e(r.relation)}</span></li>`).join("")}</ul>` : ""}
        </article>
      `).join("")}
    `;

    root.querySelector(".tabs").addEventListener("click", (event) => {
      const i = event.target.dataset.i;
      if (i === undefined) return;
      root.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.i === i));
      root.querySelectorAll(".card").forEach((card) => { card.hidden = card.dataset.i !== i; });
    });
  },

  CSS: `
    :host { display: block; color: #eee; font-family: inherit; }
    .world { background: #232323; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px; }
    .world p { margin: 8px 0 0; line-height: 1.6; color: #ccc; font-size: 14px; }
    .tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
    .tabs button { background: #2a2a2a; color: #bbb; border: 0; border-radius: 999px; padding: 6px 14px; cursor: pointer; font: inherit; }
    .tabs button.on { background: #8b5cf6; color: #fff; }
    .card { background: #232323; border-radius: 12px; padding: 16px; }
    .head { display: flex; gap: 14px; align-items: center; }
    .head img, .noimg { width: 88px; height: 88px; border-radius: 12px; object-fit: cover; flex: none; }
    .noimg { background: #333; display: grid; place-items: center; font-size: 32px; color: #888; }
    h2 { margin: 0 0 4px; font-size: 20px; }
    h3 { margin: 16px 0 6px; font-size: 13px; color: #a78bfa; }
    .meta { color: #bbb; font-size: 14px; }
    .aff { color: #888; font-size: 13px; margin-top: 2px; }
    blockquote { margin: 14px 0 0; padding: 10px 14px; border-left: 3px solid #8b5cf6; background: #1c1c1c; border-radius: 0 8px 8px 0; color: #ddd; }
    p { margin: 6px 0 0; line-height: 1.6; color: #ccc; font-size: 14px; }
    .tags { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { background: #322a45; color: #d8ccff; padding: 4px 10px; border-radius: 999px; font-size: 13px; }
    .chip.soft { background: #2d2d2d; color: #ccc; }
    .chip.like { background: #3a2530; color: #ffc2d6; }
    .chip.dislike { background: #2a2f36; color: #b9c6d6; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .row { display: flex; gap: 10px; margin-top: 12px; font-size: 14px; line-height: 1.5; }
    .row b { color: #a78bfa; flex: none; width: 34px; font-weight: 600; }
    .rel { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }
    .rel li { display: flex; gap: 10px; font-size: 14px; }
    .rel b { min-width: 60px; }
    .rel span { color: #bbb; }
  `,
};
