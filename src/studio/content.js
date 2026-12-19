// [Creator Studio] 소개글 내용 모델과 디자인 표시
// 디자인 템플릿은 글을 직접 갖지 않고 "내용(content)"만 받아 그린다. 그래서 한 디자인을 여러 작품이 같이 쓸 수 있다.
// 내용은 작가 쪽에서는 블록에서, 독자 쪽에서는 제타가 그린 작품 설명 화면에서 다시 읽어 온다.

Object.assign(ZSC.studio, {
  // 블록 목록 → 디자인이 쓰는 내용 객체
  toContent(blocks) {
    const c = this.emptyContent();
    // 블록 순서를 디자인에 넘긴다: [[종류, 번호], ...]
    const KINDS = { text: "sections", rules: "rules", character: "characters", ranks: "ranks", secret: "secrets", timeline: "timeline", timetable: "timetable",
      chat: "chat", image: "images", relation: "relations", notice: "notices", start: "start", question: "question",
      title: "head", hook: "head", tagline: "head", tags: "head" };
    const size = (k) => (k === "head" ? (c.title || c.sub || c.hook.lines.length || c.hook.quote || c.tagline || c.tags.length ? 1 : 0)
      : ["timeline", "timetable", "chat"].includes(k) ? (c[k].rows.length ? 1 : 0) : ["start", "question"].includes(k) ? (c[k] ? 1 : 0) : c[k].length);
    c.order = [];
    for (const b of blocks) {
      const kind = KINDS[b.type];
      const before = kind ? size(kind) : 0;
      this.addBlock(c, b);
      if (kind && size(kind) > before && !c.order.some((x) => x[0] === kind && x[1] === before)) {
        if (["head", "timeline", "timetable", "chat", "relations", "notices", "start", "question"].includes(kind)) { if (!c.order.some((x) => x[0] === kind)) c.order.push([kind, 0]); }
        else for (let i = before; i < size(kind); i++) c.order.push([kind, i]);
      }
    }
    return c;
  },

  // 블록 하나를 내용 객체에 더한다
  addBlock(c, b) {
      if (b.type === "title") { c.title = b.text || ""; c.sub = b.sub || ""; }
      if (b.type === "tagline" && !c.tagline) c.tagline = b.text || "";
      if (b.type === "tags") c.tags.push(...this.parseTags(b.text));
      if (b.type === "character" && b.name) c.characters.push(Object.assign(this.characterOf(b.name, b.desc, this.pairs(b.info), b.image),
        { epithet: b.epithet || "", rumor: String(b.rumor || "").replace(/^["“]|["”]$/g, ""), secret: b.secret || "" }));
      if (b.type === "hook") { c.hook.lines.push(...this.splitLines(b.lines)); if (b.quote) c.hook.quote = String(b.quote).replace(/^["“]|["”]$/g, ""); }
      if (b.type === "rules" && b.items) c.rules.push({ title: b.title || "", items: this.splitLines(b.items) });
      if (b.type === "ranks" && b.items) c.ranks.push({ title: b.title || "", items: this.rankItems(this.splitLines(b.items), b.mine) });
      if (b.type === "secret" && b.text) c.secrets.push({ title: b.title || "", text: b.text });
      if (b.type === "question" && b.text) c.question = b.text;
      if (b.type === "timetable") { c.timetable.title = b.title || ""; c.timetable.rows.push(...this.splitLines(b.rows).map((x) => this.timetableRow(x))); }
      if (b.type === "timeline") { c.timeline.title = b.title || ""; c.timeline.rows.push(...this.splitLines(b.rows).map((x) => this.timelineRow(x))); }
      if (b.type === "chat") { c.chat.title = b.title || ""; c.chat.rows.push(...this.splitLines(b.rows).map((x) => this.chatRow(x))); }
      if (b.type === "image" && b.url) c.images.push({ url: b.url, caption: b.caption || "" });
      if (b.type === "relation") this.splitLines(b.rows).forEach((line) => {
        const parts = line.split(/\s+-\s+/);
        if (parts.length >= 3) c.relations.push([parts[0], parts.slice(1, -1).join(" - "), parts[parts.length - 1]]);
      });
      if (b.type === "text" && b.text) c.sections.push({ title: b.title || "", text: b.text });
      if (b.type === "start") c.start = b.text || "";
      if (b.type === "notice") c.notices.push(...this.splitLines(b.items));
  },

  // 디자인이 받는 내용의 빈 모양. 새 칸은 hook부터 아래 (실제 소개글 구성: 훅, 세계 규칙, 서열, 기밀, 떡밥, 장르 전용 칸)
  emptyContent() {
    return { title: "", sub: "", tagline: "", tags: [], characters: [], relations: [], sections: [], start: "", notices: [], images: [],
      hook: { lines: [], quote: "" }, rules: [], ranks: [], secrets: [], question: "",
      timetable: { title: "", rows: [] }, timeline: { title: "", rows: [] }, chat: { title: "", rows: [] } };
  },
  // "화 10:30 마케팅원론 · 같은 조" → { day, time, name, note }
  timetableRow(line) {
    const m = String(line).match(/^([월화수목금토일])\s*(\d{1,2}:\d{2})?\s*(.*)$/);
    const [name, note] = (m ? m[3] : line).split(/\s+·\s+/);
    return { day: m ? m[1] : "", time: m && m[2] ? m[2] : "", name: (name || "").trim(), note: (note || "").trim() };
  },
  // "23:40 편의점에서 맥주 계산" → { time, text }
  timelineRow(line) {
    const m = String(line).match(/^(\?\?:\?\?|\d{1,2}:\d{2})\s*(.*)$/);
    return m ? { time: m[1], text: m[2] } : { time: "", text: String(line) };
  },
  // "09:02 팀장 권도하: 신입 옵니다" → { time, name, text }
  chatRow(line) {
    const m = String(line).match(/^(\d{1,2}:\d{2})?\s*([^:：]+)[:：]\s*(.*)$/);
    return m ? { time: m[1] || "", name: m[2].trim(), text: m[3] } : { time: "", name: "", text: String(line) };
  },
  // "천벌 · 하늘의 벼락을 견딘다"처럼 설명이 붙은 칸도 앞 단어로 강조 칸을 찾는다.
  isMine(label, mine) {
    const m = String(mine || "").trim();
    return !!m && (label === m || label.split(/\s*[·:：(]\s*/)[0].trim() === m);
  },
  rankItems(items, mine) {
    return items.map((x) => {
      const i = x.search(/[:：]/);
      const label = (i < 0 ? x : x.slice(0, i)).trim();
      return { label, note: i < 0 ? "" : x.slice(i + 1).trim(), mine: this.isMine(label, mine) };
    });
  },

  // 제타 화면의 이미지 주소에는 작은 썸네일 크기(w=48)와 secret 값이 붙어 있다.
  // 뒤에 붙은 값을 떼면 원본 크기 이미지가 나온다.
  fullImage(url) {
    const u = String(url || "");
    return /^https:\/\/image\.zeta-ai\.io\//.test(u) ? u.split("?")[0] : u;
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
    return { name, desc: desc || "", info: rest, traits, image: image || "", epithet: "", rumor: "", secret: "" };
  },

  // ---------------------------------------------------------------- 보이지 않는 디자인 표시
  // 소개글 끝에 폭이 없는 문자(U+200B, U+200C)로 "zsd:디자인ID"를 적어 둔다. 사람 눈에는 보이지 않는다.
  MARK_START: "\u2060\u2063",
  MARK_END: "\u2063\u2060",
  // 기본 템플릿은 작가가 고른 색도 같이 적는다: "zsd:디자인ID|배경,카드,글자,포인트,네온,네온세기"
  // 순서도 적는다: "zsd:디자인ID|색|s0.r0.c0.c1" (색이 없으면 비워 둔다)
  // 사진도 적는다: "zsd:디자인ID|색|순서|c0.c2.i0" = 제타 이미지 칸에 올린 사진이 차례대로 누구 것인지 (c: 인물 번호, i: 사진 번호)
  encodeMark(designId, theme, order, pics) {
    const ord = this.packOrder(order);
    const pic = (pics || []).filter((x) => /^[ci]\d+$/.test(x)).join(".");
    const body = designId + (theme || ord || pic ? "|" + (theme ? this.packTheme(theme) : "") : "") + (ord || pic ? "|" + ord : "") + (pic ? "|" + pic : "");
    const bits = [...new TextEncoder().encode("zsd:" + body)].map((n) => n.toString(2).padStart(8, "0")).join("");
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
    return decoded.startsWith("zsd:") ? decoded.slice(4).split("|")[0] : null;
  },
  ORDER_CODE: { sections: "s", rules: "r", characters: "c", ranks: "k", secrets: "x", timeline: "l", timetable: "t", chat: "m", images: "i", relations: "e", notices: "n", start: "a", question: "q", head: "h" },
  packOrder(order) {
    if (!Array.isArray(order) || !order.length) return "";
    return order.map(([k, i]) => (this.ORDER_CODE[k] || "") + i).filter((x) => /^[a-z]\d+$/.test(x)).join(".");
  },
  decodeOrder(text) {
    const raw = this.markBody(text);
    const packed = raw ? raw.split("|")[2] : "";
    if (!packed) return null;
    const back = {};
    Object.entries(this.ORDER_CODE).forEach(([k, v]) => { back[v] = k; });
    return packed.split(".").map((x) => { const m = x.match(/^([a-z])(\d+)$/); return m && back[m[1]] ? [back[m[1]], +m[2]] : null; }).filter(Boolean);
  },
  decodePics(text) {
    const raw = this.markBody(text);
    const packed = raw ? raw.split("|")[3] : "";
    return packed ? packed.split(".").filter((x) => /^[ci]\d+$/.test(x)) : [];
  },
  markBody(text) {
    const s = String(text || "");
    const i = s.lastIndexOf(this.MARK_START);
    const j = s.lastIndexOf(this.MARK_END);
    if (i < 0 || j <= i) return null;
    const bits = s.slice(i + this.MARK_START.length, j).replace(/\u200b/g, "0").replace(/\u200c/g, "1");
    if (!/^[01]+$/.test(bits) || bits.length % 8) return null;
    const decoded = new TextDecoder().decode(new Uint8Array(bits.match(/.{8}/g).map((b) => parseInt(b, 2))));
    return decoded.startsWith("zsd:") ? decoded.slice(4) : null;
  },
  decodeTheme(text) {
    const s = String(text || "");
    const i = s.lastIndexOf(this.MARK_START);
    const j = s.lastIndexOf(this.MARK_END);
    if (i < 0 || j <= i) return null;
    const bits = s.slice(i + this.MARK_START.length, j).replace(/\u200b/g, "0").replace(/\u200c/g, "1");
    if (!/^[01]+$/.test(bits) || bits.length % 8) return null;
    const decoded = new TextDecoder().decode(new Uint8Array(bits.match(/.{8}/g).map((b) => parseInt(b, 2))));
    const packed = decoded.startsWith("zsd:") ? decoded.split("|")[1] : "";
    return packed ? this.unpackTheme(packed) : null;
  },
  THEME_KEYS: ["bg", "card", "text", "point", "glow"],
  packTheme(t) {
    return this.THEME_KEYS.map((k) => String(t[k] || "").replace("#", "")).join(",") + "," + Math.round((+t.g || 0) * 100) / 100;
  },
  unpackTheme(packed) {
    const p = String(packed).split(",");
    if (p.length !== 6 || !p.slice(0, 5).every((x) => /^[0-9a-f]{6}$/i.test(x))) return null;
    const t = {};
    this.THEME_KEYS.forEach((k, i) => { t[k] = "#" + p[i].toLowerCase(); });
    t.g = Math.max(0, Math.min(1, parseFloat(p[5]) || 0));
    return t;
  },
  // 디자인의 색 프리셋 한 줄([이름, 배경, 카드, 글자, 포인트, 네온, 세기])을 색 객체로
  presetTheme(row) {
    return { bg: row[1], card: row[2], text: row[3], point: row[4], glow: row[5], g: row[6] };
  },

  // ---------------------------------------------------------------- 작품 설명 화면 → 내용
  // 제타가 마크다운을 그린 결과(h1, h2, h3, blockquote, p, ul)를 우리 블록 규칙대로 다시 읽는다.
  fromRendered(root) {
    const c = this.emptyContent();
    const clean = (t) => String(t || "").replace(/[\u200b\u200c\u2060\u2063]/g, "").replace(/\n{2,}/g, "\n").trim(); // 제타가 줄바꿈을 두 번 그려도 한 줄로
    const stripMark = (t) => clean(t).replace(/^[✦◆❖☾♱]\s*/, "").replace(/\s*[✦◆❖☾♱]$/, "").trim();
    let mode = "head";
    let current = null;
    let section = null;
    const onlyBody = !!root.querySelector(".body1") && !root.classList.contains("body1");
    for (const el of root.querySelectorAll("h1, h2, h3, blockquote, p, ul, ol")) {
      if (onlyBody && !el.closest(".body1")) continue; // 소개글 글 칸 밖(제타 화면 제목 등)은 읽지 않는다
      if (el.closest("blockquote") && el.tagName !== "BLOCKQUOTE") continue;
      if (el.parentElement && el.parentElement.closest("ul, ol")) continue;
      // 사진: 인물 이름 바로 아래 사진은 그 인물 사진, 나머지는 소개글 사진으로 모은다.
      const pics = el.tagName === "P" ? [...el.querySelectorAll("img")].map((img) => ({ url: this.fullImage(img.currentSrc || img.src), caption: img.alt || "" })).filter((x) => /^https?:/.test(x.url)) : [];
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
      if (el.tagName === "H3") {
        const [name, ...rest] = stripMark(text).split(" — ");
        current = { name: name.trim(), epithet: rest.join(" — ").trim(), desc: "", info: [] };
        if (mode === "head" || mode === "timetable" || mode === "timeline") mode = "chars";
        c.characters.push(current);
        continue;
      }
      if (el.tagName === "BLOCKQUOTE") {
        if (current && mode !== "start") { current.rumor = text.replace(/^["“]|["”]$/g, ""); continue; }
        if (mode === "start") c.start = text;
        else if (!c.tagline) c.tagline = text;
        continue;
      }
      if (el.tagName === "UL" || el.tagName === "OL") {
        const items = [...el.children].map((li) => clean(li.innerText)).filter(Boolean);
        if (mode === "notice") c.notices.push(...items);
        else if (mode === "timetable") c.timetable.rows.push(...items.map((x) => this.timetableRow(x)));
        else if (mode === "timeline") c.timeline.rows.push(...items.map((x) => this.timelineRow(x)));
        else if (section && !section.text) { // 소제목 바로 아래 목록 = 세계 규칙
          c.rules.push({ title: section.title, items });
          c.sections.splice(c.sections.indexOf(section), 1);
          section = null;
        }
        continue;
      }
      // 문단: 앞 글자로 구분하는 칸 (기밀, 떡밥, 서열, 시간표, 타임라인, 메신저)
      const first = text.split("\n")[0];
      const body = text.split("\n").slice(1).join("\n").trim();
      const bare = (t) => t.replace(/^\S+\s*/, "").replace(/\*/g, "").trim();
      if (/^🔒/.test(text)) {
        if (current && bare(first) === "숨긴 이야기") current.secret = body;
        else c.secrets.push({ title: bare(first), text: body });
        continue;
      }
      if (/^❓/.test(text)) { c.question = bare(text); continue; }
      const rk = text.match(/^::\s*(.+?)\s*::\s*(.*)$/s);
      if (rk) {
        const mine = el.querySelector("strong") ? clean(el.querySelector("strong").innerText).split(/[:：]/)[0].trim() : "";
        c.ranks.push({ title: rk[1], items: this.rankItems(rk[2].split(/\s+>\s+/), mine) });
        continue;
      }
      if (/^📅/.test(text)) { mode = "timetable"; c.timetable.title = bare(first); current = null; continue; }
      if (/^🕰/.test(text)) { mode = "timeline"; c.timeline.title = bare(first); current = null; continue; }
      if (/^💬/.test(text)) { c.chat.title = bare(first); c.chat.rows.push(...this.splitLines(body).map((x) => this.chatRow(x))); continue; }
      // 문단
      if (mode === "head" && !c.sub && el.querySelector("em") && clean(el.querySelector("em").innerText) === text) { c.sub = text; continue; }
      if (/^#\S/.test(text) && text.split(/\s+/).every((w) => w.startsWith("#"))) { c.tags.push(...this.parseTags(text)); continue; }
      if (mode === "head") { // 제목 아래 짧은 줄들 = 훅, 굵은 따옴표 줄 = 대사
        if (/^["“].*["”]$/.test(text) && el.querySelector("strong")) c.hook.quote = text.replace(/^["“]|["”]$/g, "");
        else c.hook.lines.push(...text.split("\n").map((x) => x.trim()).filter(Boolean));
        continue;
      }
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
    c.characters = c.characters.map((ch) => Object.assign(this.characterOf(ch.name, ch.desc, ch.info, ch.image),
      { epithet: ch.epithet || "", rumor: ch.rumor || "", secret: ch.secret || "" }));
    return c;
  },
});
