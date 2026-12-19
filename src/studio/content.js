// [Creator Studio] 소개글 내용 모델과 디자인 표시
// 디자인 템플릿은 글을 직접 갖지 않고 "내용(content)"만 받아 그린다. 그래서 한 디자인을 여러 작품이 같이 쓸 수 있다.
// 내용은 작가 쪽에서는 블록에서, 독자 쪽에서는 제타가 그린 작품 설명 화면에서 다시 읽어 온다.

Object.assign(ZSC.studio, {
  // 블록 목록 → 디자인이 쓰는 내용 객체
  toContent(blocks) {
    const c = { title: "", sub: "", tagline: "", tags: [], characters: [], relations: [], sections: [], start: "", notices: [], images: [] };
    for (const b of blocks) {
      if (b.type === "title") { c.title = b.text || ""; c.sub = b.sub || ""; }
      if (b.type === "tagline" && !c.tagline) c.tagline = b.text || "";
      if (b.type === "tags") c.tags.push(...this.parseTags(b.text));
      if (b.type === "character" && b.name) c.characters.push(this.characterOf(b.name, b.desc, this.pairs(b.info), b.image));
      if (b.type === "image" && b.url) c.images.push({ url: b.url, caption: b.caption || "" });
      if (b.type === "relation") this.splitLines(b.rows).forEach((line) => {
        const parts = line.split(/\s+-\s+/);
        if (parts.length >= 3) c.relations.push([parts[0], parts.slice(1, -1).join(" - "), parts[parts.length - 1]]);
      });
      if (b.type === "text" && b.text) c.sections.push({ title: b.title || "", text: b.text });
      if (b.type === "start") c.start = b.text || "";
      if (b.type === "notice") c.notices.push(...this.splitLines(b.items));
    }
    return c;
  },

  parseTags(text) { return (String(text || "").match(/#[^\s#]+/g) || []).map((t) => t.slice(1)); },

  // "성격: 도도함, 허당" 같은 줄은 성격 칩(traits)으로 따로 뺀다.
  characterOf(name, desc, info, image) {
    const traits = [];
    const rest = [];
    for (const [k, v] of info) {
      if (/^(성격|PERSONALITY)/i.test(k)) traits.push(...v.split(/[,，·]/).map((x) => x.trim()).filter(Boolean));
      else rest.push([k, v]);
    }
    return { name, desc: desc || "", info: rest, traits, image: image || "" };
  },

  // ---------------------------------------------------------------- 보이지 않는 디자인 표시
  // 소개글 끝에 폭이 없는 문자(U+200B, U+200C)로 "zsd:디자인ID"를 적어 둔다. 사람 눈에는 보이지 않는다.
  MARK_START: "\u2060\u2063",
  MARK_END: "\u2063\u2060",
  encodeMark(designId) {
    const bits = [...new TextEncoder().encode("zsd:" + designId)].map((n) => n.toString(2).padStart(8, "0")).join("");
    return this.MARK_START + bits.replace(/0/g, "\u200b").replace(/1/g, "\u200c") + this.MARK_END;
  },
  decodeMark(text) {
    const s = String(text || "");
    const i = s.lastIndexOf(this.MARK_START);
    const j = s.lastIndexOf(this.MARK_END);
    if (i < 0 || j <= i) return null;
    const bits = s.slice(i + this.MARK_START.length, j).replace(/\u200b/g, "0").replace(/\u200c/g, "1");
    if (!/^[01]+$/.test(bits) || bits.length % 8) return null;
    const bytes = new Uint8Array(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
    const decoded = new TextDecoder().decode(bytes);
    return decoded.startsWith("zsd:") ? decoded.slice(4) : null;
  },

  // ---------------------------------------------------------------- 작품 설명 화면 → 내용
  // 제타가 마크다운을 그린 결과(h1, h2, h3, blockquote, p, ul)를 우리 블록 규칙대로 다시 읽는다.
  fromRendered(root) {
    const c = { title: "", sub: "", tagline: "", tags: [], characters: [], relations: [], sections: [], start: "", notices: [], images: [] };
    const clean = (t) => String(t || "").replace(/[\u200b\u200c\u2060\u2063]/g, "").replace(/\n{2,}/g, "\n").trim(); // 제타가 줄바꿈을 두 번 그려도 한 줄로
    const stripMark = (t) => clean(t).replace(/^[✦◆❖☾♱]\s*/, "").replace(/\s*[✦◆❖☾♱]$/, "").trim();
    let mode = "";
    let current = null;
    let section = null;
    for (const el of root.querySelectorAll("h1, h2, h3, blockquote, p, ul, ol")) {
      if (el.closest("blockquote") && el.tagName !== "BLOCKQUOTE") continue;
      if (el.parentElement && el.parentElement.closest("ul, ol")) continue;
      // 사진: 인물 이름 바로 아래 사진은 그 인물 사진, 나머지는 소개글 사진으로 모은다.
      const pics = el.tagName === "P" ? [...el.querySelectorAll("img")].map((img) => ({ url: img.currentSrc || img.src, caption: img.alt || "" })).filter((x) => /^https?:/.test(x.url)) : [];
      for (const pic of pics) {
        if (current && !current.image && !current.desc && !current.info.length) current.image = pic.url;
        else c.images.push(pic);
      }
      const text = clean(el.innerText);
      if (!text) continue;
      if (el.tagName === "H1") { c.title = stripMark(text); mode = "head"; continue; }
      if (el.tagName === "H2") {
        const h = stripMark(text);
        mode = h === "시작 상황" ? "start" : h === "주의사항" ? "notice" : /등장인물|용의자|캐릭터/.test(h) ? "chars" : "section";
        section = mode === "section" ? { title: h, text: "" } : null;
        if (section) c.sections.push(section);
        current = null;
        continue;
      }
      if (el.tagName === "H3") { current = { name: stripMark(text), desc: "", info: [] }; c.characters.push(current); continue; }
      if (el.tagName === "BLOCKQUOTE") {
        if (mode === "start") c.start = text;
        else if (!c.tagline) c.tagline = text;
        continue;
      }
      if (el.tagName === "UL" || el.tagName === "OL") {
        const items = [...el.children].map((li) => clean(li.innerText)).filter(Boolean);
        if (mode === "notice") c.notices.push(...items);
        continue;
      }
      // 문단
      if (mode === "head" && !c.sub && el.querySelector("em") && clean(el.querySelector("em").innerText) === text) { c.sub = text; continue; }
      if (/^#\S/.test(text) && text.split(/\s+/).every((w) => w.startsWith("#"))) { c.tags.push(...this.parseTags(text)); continue; }
      if (text.includes(" ━ ")) {
        text.split("\n").forEach((line) => {
          const parts = line.split(" ━ ").map((x) => x.replace(/[「」*]/g, "").trim());
          if (parts.length >= 3) c.relations.push([parts[0], parts.slice(1, -1).join(" ━ "), parts[parts.length - 1]]);
        });
        continue;
      }
      if (current && /^◇/.test(text)) {
        text.split("\n").forEach((line) => {
          const m = line.match(/^◇\s*(.+?)\s*┊\s*(.*)$/);
          if (m) current.info.push([m[1].replace(/^[A-Z ]+·\s*/, ""), m[2]]);
        });
        continue;
      }
      if (current && !current.desc && !current.info.length) { current.desc = text; continue; }
      if (section) { section.text += (section.text ? "\n" : "") + text; continue; }
    }
    c.characters = c.characters.map((ch) => this.characterOf(ch.name, ch.desc, ch.info, ch.image));
    return c;
  },
});
