// [Creator Studio] 장르별 기본 템플릿과 연출 템플릿
// 기본 템플릿: 누구나 쓰는 담백한 구성. 장르마다 모양이 조금씩 다르고, 배경·카드·글자·포인트·네온 색을 작가가 고를 수 있다.
// 연출 템플릿: 장르 안의 장면(커튼이 걷힌 초상화의 방, 수사 상황판, 휴대폰 화면, 야근 중 메신저, 족자)으로 소개글을 연출한다.
// 디자인은 글을 갖지 않고 ZS.content만 읽어 그린다. 그래서 그리는 코드는 sandbox 안에서 그대로 돌도록 함수째 넣는다.
// 접는 칸은 기밀, 숨긴 이야기처럼 독자가 궁금해서 눌러 보는 내용에만 쓴다.

(() => {
  const S = ZSC.studio;
  const head = S.designHead;
  const tail = S.designTail;

  // ---------------------------------------------------------------- sandbox 안에서 같이 쓰는 도구
  // 아래 함수들은 문자열로 바뀌어 sandbox에 들어간다. 바깥 변수는 쓰지 않는다.
  function shared() {
    const SM = '<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMax meet"><path d="M50 14c-13 0-21 10-21 23 0 9 4 16 9 20-2 5-6 7-14 10-12 4-19 11-20 25v18h92V92c-1-14-8-21-20-25-8-3-12-5-14-10 5-4 9-11 9-20 0-13-8-23-21-23z" style="fill:var(--sil,#0b0a0c)"/></svg>';
    const SF = '<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMax meet"><path d="M50 12c-15 0-23 11-23 25 0 6 1 12-3 22-3 8-9 12-9 18 6 2 14-2 19-6-1 3-3 6-6 8-10 4-17 10-18 23v8h80v-8c-1-13-8-19-18-23-3-2-5-5-6-8 5 4 13 8 19 6 0-6-6-10-9-18-4-10-3-16-3-22 0-14-8-25-23-25z" style="fill:var(--sil,#0b0a0c)"/></svg>';
    // 성별 칸이 있으면 그걸 따르고, 없으면 별칭·설명에 있는 말로 짐작한다.
    const isF = (ch) => {
      const g = val(ch, /성별|gender/i);
      if (g) return /여|女|f/i.test(g);
      return /황녀|공녀|영애|아가씨|소녀|처녀|여성|여자|그녀|딸|왕비|황후|여왕/.test((ch.epithet || "") + (ch.desc || ""));
    };
    window.SILH = (ch) => (isF(ch) ? SF : SM);
    window.phc = (ch, cls) => (ch.image ? '<img class="' + cls + '" src="' + src(ch.image) + '" alt="">' : '<div class="' + cls + ' sil">' + SILH(ch) + "</div>");
    window.metaOf = (ch) => info(ch).concat((ch.traits || []).map(e)).join(" · ");
    window.hookLines = () => (H.lines.length ? H.lines : c.tagline ? c.tagline.split("\n") : []);
    window.allRules = () => (c.rules || []).reduce((a, r) => a.concat(r.items), []);
    // 작가가 편집기에서 정한 블록 순서. c.order = [[종류, 번호], ...]. 없으면 디자인 기본 순서.
    const HAS = { sections: c.sections.length, rules: (c.rules || []).length, characters: c.characters.length, ranks: (c.ranks || []).length, secrets: (c.secrets || []).length,
      timeline: TL.rows.length ? 1 : 0, timetable: TT.rows.length ? 1 : 0, chat: CH.rows.length ? 1 : 0, images: imgs.length, relations: c.relations.length ? 1 : 0,
      notices: c.notices.length ? 1 : 0, start: c.start ? 1 : 0, question: c.question ? 1 : 0,
      head: c.title || c.sub || H.lines.length || H.quote || c.tagline || c.tags.length ? 1 : 0 };
    window.orderList = (defaults) => {
      const out = [], seen = {};
      // 제목 순서가 적혀 있지 않은 예전 소개글은 제목을 맨 앞에 둔다.
      if (HAS.head && !(Array.isArray(c.order) && c.order.some((x) => x && x[0] === "head"))) { seen.head0 = 1; out.push(["head", 0]); }
      (Array.isArray(c.order) ? c.order : []).forEach((x) => { const k = x && x[0], i = x && +x[1]; if (HAS[k] && i >= 0 && i < HAS[k] && !seen[k + i]) { seen[k + i] = 1; out.push([k, i]); } });
      defaults.forEach((k) => { for (let i = 0; i < (HAS[k] || 0); i++) if (!seen[k + i]) { seen[k + i] = 1; out.push([k, i]); } });
      return out;
    };
    // 연출 템플릿은 장면 단위로 순서를 바꾼다. CUT(장면 이름, 그 장면이 쓰는 종류, 지금 길이)로 장면 경계를 적고, 마지막에 reorderCuts로 다시 잇는다.
    window.__cuts = [];
    window.CUT = (name, kinds, at) => { __cuts.push([name, kinds, at]); };
    window.reorderCuts = (h) => {
      const cuts = __cuts.splice(0);
      if (cuts.length < 2) return h;
      const end = cuts[cuts.length - 1][2];
      const parts = cuts.slice(0, -1).map((x, j) => ({ kinds: x[1], html: h.slice(x[2], cuts[j + 1][2]), j }));
      const list = orderList(parts.reduce((a, p) => a.concat(p.kinds), []));
      const pos = (kinds) => { const i = list.findIndex((x) => kinds.indexOf(x[0]) >= 0); return i < 0 ? 1e9 : i; };
      parts.forEach((p) => { p.pos = pos(p.kinds); });
      parts.sort((a, b) => a.pos - b.pos || a.j - b.j);
      return h.slice(0, cuts[0][2]) + parts.map((p) => p.html).join("") + h.slice(end);
    };
    // 작가가 고른 색 (기본 템플릿만)
    window.applyTheme = () => {
      const t = c.theme;
      if (!t) return;
      const r = document.documentElement.style;
      ["bg", "card", "text", "point", "glow"].forEach((k) => { if (/^#[0-9a-f]{6}$/i.test(t[k] || "")) r.setProperty("--c-" + k, t[k]); });
      if (t.g !== undefined && !isNaN(+t.g)) r.setProperty("--glow", String(Math.max(0, Math.min(1, +t.g))));
    };
  }
  // 웹 글꼴. 소개글 iframe 안에서만 불러온다.
  const GF = "https://fonts.googleapis.com/css2?display=swap&family=";
  const withFont = (fam, html) => html.replace("<style>", '<link rel="stylesheet" href="' + GF + fam + '"><style>');
  const run = (fn) => "(" + shared.toString() + ")();(" + fn.toString() + ")();";

  // ================================================================ 기본 템플릿
  const BASIC_CSS = `
:root{--c-bg:#faf7f1;--c-card:#fff;--c-text:#2b2522;--c-point:#7a1f2b;--c-glow:#d4a95a;--glow:0;--head:"Noto Serif KR",serif;
 --serif:"Noto Serif KR","Nanum Myeongjo",serif;--mono:ui-monospace,Menlo,Consolas,monospace;
 --sub:color-mix(in srgb,var(--c-text) 58%,var(--c-bg));--line:color-mix(in srgb,var(--c-text) 13%,var(--c-bg));
 --soft:color-mix(in srgb,var(--c-point) 9%,var(--c-card));--phbg:color-mix(in srgb,var(--c-text) 14%,var(--c-card));
 --hook:color-mix(in srgb,var(--c-text) 82%,var(--c-bg));--g:color-mix(in srgb,var(--c-glow) calc(var(--glow)*100%),transparent)}
#app{background:var(--c-bg);color:var(--c-text);border-radius:8px;padding:52px 40px 48px;font-size:15px;line-height:1.85}
header{text-align:center}
.genre{display:inline-block;font-size:12px;font-weight:500;letter-spacing:.2em;color:var(--c-point)}
h1{margin:14px 0 0;font:700 clamp(25px,6vw,32px)/1.35 var(--head);letter-spacing:.02em;text-shadow:0 0 18px var(--g),0 0 2px var(--g)}
.hook{margin:22px 0 0;font:400 15.5px/2 var(--serif);color:var(--hook)}
.quote{margin:18px 0 0;font:600 16px/1.8 var(--serif);color:var(--c-point);text-shadow:0 0 12px var(--g)}
.tags{margin-top:14px;font-size:13px;color:var(--sub)}
.orn{display:flex;align-items:center;justify-content:center;gap:10px;margin:38px 0 0;color:var(--c-point)}
.orn i{width:40px;height:1px;background:currentColor;opacity:.5}.orn b{font-size:10px}
h2{margin:42px 0 16px;font-size:13px;font-weight:600;letter-spacing:.18em;color:var(--sub);display:flex;align-items:center;gap:12px}
h2:after{content:"";flex:1;height:1px;background:var(--line)}
p{margin:0}.txt p+p{margin-top:10px}
.rules{margin:16px 0 0;padding:0;list-style:none;counter-reset:r}
.rules li{counter-increment:r;position:relative;padding:10px 0 10px 34px;border-top:1px solid var(--line)}
.rules li:last-child{border-bottom:1px solid var(--line)}
.rules li:before{content:counter(r);position:absolute;left:0;top:10px;width:22px;text-align:center;font:600 14px/1.85 var(--serif);color:var(--c-point)}
.people{display:grid;gap:14px}
.person{display:grid;grid-template-columns:112px 1fr;gap:18px;padding:18px;background:var(--c-card);border:1px solid var(--line);border-radius:6px}
.ph{width:100%;aspect-ratio:3/4;border-radius:4px;overflow:hidden;background:var(--phbg);object-fit:cover;--sil:#0c0b0d}
img.ph{aspect-ratio:auto;height:auto;object-position:center top}
.name{font:700 18px/1.3 var(--head)}.ep{margin-top:3px;font-size:12.5px;font-weight:500;color:var(--c-point)}
.desc{margin-top:10px;font-size:14.5px;line-height:1.8}.rum{margin-top:8px;font-size:14px;font-style:italic;color:var(--hook)}
.meta{margin-top:8px;font-size:12.5px;color:var(--sub)}
.sec{margin-top:10px}
.sec>summary{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:500;color:var(--sub);padding:7px 12px;border:1px solid var(--line);border-radius:20px;background:var(--c-bg)}
.sec>summary:after{content:"";width:6px;height:6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg) translateY(-2px);transition:transform .2s}
.sec[open]>summary:after{transform:rotate(225deg) translateY(-1px)}
.sec .lk{display:none}
.sec .sb{margin-top:10px;padding:12px 14px;border-left:2px solid var(--c-point);background:var(--soft);font-size:14px;line-height:1.85;border-radius:0 4px 4px 0;box-shadow:-6px 0 14px -8px var(--g)}
.secrets .sec{margin-top:8px}.secrets .sec>summary{font-size:13.5px;padding:10px 16px;color:var(--c-text)}
.rows{display:grid}
.rows div{display:flex;align-items:baseline;gap:12px;padding:9px 2px;border-bottom:1px solid var(--line);font-size:14.5px}
.rows div span{min-width:64px;font-size:12.5px;color:var(--sub)}
.rows div small{color:var(--sub);font-size:12.5px}
.chat{display:grid;gap:12px}.bub{display:flex;gap:10px;align-items:flex-start}
.bub .av{flex:none;width:36px;height:36px;border-radius:50%;overflow:hidden;background:var(--phbg);display:grid;place-items:center;--sil:#0c0b0d}
.bub .av b{font-size:14px;color:var(--c-point)}.bub .avi{width:100%;height:100%;object-fit:cover}
.bub .bn{font-size:12.5px;font-weight:600;color:var(--sub)}.bub .bn small{margin-left:6px;font-weight:400;font-size:11px}
.bub .bt{display:inline-block;margin-top:4px;padding:9px 13px;border-radius:4px 14px 14px 14px;background:var(--c-card);border:1px solid var(--line);font-size:14.5px;line-height:1.6;box-shadow:0 0 10px -4px var(--g)}
.rows div.me{font-weight:700;color:var(--c-point);text-shadow:0 0 10px var(--g)}
.rows div.me:after{content:"지금 여기";margin-left:auto;font-size:11px;font-weight:500;padding:4px 8px;border-radius:10px;background:var(--c-point);color:var(--c-card);box-shadow:0 0 12px var(--g);text-shadow:none;white-space:nowrap}
.img{display:block;width:100%;margin-top:16px;border-radius:6px}
.start{margin-top:42px;padding:18px 20px;border-radius:6px;background:var(--soft);font:400 15px/1.9 var(--serif)}
.end{margin-top:44px;text-align:center;font:400 15px/1.9 var(--serif);color:var(--hook)}
/* 추리: 왼쪽 정렬 사건 파일 */
.v-mystery header{text-align:left;padding-left:18px;border-left:4px solid var(--c-point)}
.v-mystery .genre{font-family:var(--mono);letter-spacing:.12em}
.v-mystery .orn{display:none}
.v-mystery .person{border-radius:0;border-top:3px solid var(--c-text)}
.v-mystery .ph{border-radius:0;filter:grayscale(1)}
.v-mystery .rows div span{font-family:var(--mono);min-width:56px}
.v-mystery h2{font-family:var(--mono);letter-spacing:.1em}
.v-mystery .sec>summary{border-radius:2px}.v-mystery .sec .sb{border-radius:0}
/* 대학: 둥근 카드 */
.v-campus{border-radius:22px!important}
.v-campus header{padding:32px 18px 28px;border-radius:20px;background:var(--soft)}
.v-campus .genre{padding:6px 12px;border-radius:20px;background:var(--c-point);color:var(--c-card);letter-spacing:.12em}
.v-campus h1{font-family:inherit;font-weight:900;letter-spacing:-.01em}
.v-campus .hook,.v-campus .quote,.v-campus .end,.v-campus .start{font-family:inherit}
.v-campus .orn{display:none}
.v-campus h2{letter-spacing:.04em;font-size:14px;color:var(--c-text)}.v-campus h2:after{display:none}
.v-campus .person{border:0;border-radius:20px;box-shadow:0 6px 20px color-mix(in srgb,var(--c-text) 8%,transparent)}
.v-campus .ph,.v-campus img.ph{border-radius:50%;aspect-ratio:1;align-self:start}
.v-campus .rules li{border:0;margin-bottom:6px;padding:10px 14px 10px 40px;border-radius:14px;background:var(--c-card)}
.v-campus .rules li:before{left:8px}
.v-campus .rows{grid-template-columns:1fr 1fr;gap:8px}
.v-campus .rows div{flex-direction:column;align-items:flex-start;gap:2px;padding:12px 14px;border:0;border-radius:14px;background:var(--c-card)}
.v-campus .rows div.me{background:var(--c-point);color:var(--c-card)}.v-campus .rows div.me span,.v-campus .rows div.me small{color:inherit;opacity:.85}
.v-campus .rows div.me:after{margin:6px 0 0;background:var(--c-card);color:var(--c-point)}
/* 직장: 보고서 */
.v-office{border-radius:2px!important;padding-top:42px!important}
.v-office header{text-align:left;padding-bottom:24px;border-bottom:2px solid var(--c-text)}
.v-office .genre{font-weight:700;letter-spacing:.14em}
.v-office h1{font-family:inherit}
.v-office .hook,.v-office .quote,.v-office .end,.v-office .start{font-family:inherit}
.v-office .orn{display:none}
.v-office h2{padding:8px 10px;background:var(--soft);color:var(--c-text);letter-spacing:.06em;border-radius:2px}.v-office h2:after{display:none}
.v-office .person{border-radius:4px;grid-template-columns:84px 1fr}
.v-office .rows{border:1px solid var(--line);border-radius:4px}
.v-office .rows div{padding:10px 14px}.v-office .rows div:last-child{border-bottom:0}
.v-office .rows div span{font-weight:700}
/* 동양: 이중 테두리, 한자 번호 */
.v-eastern{position:relative;outline:1px solid var(--line);outline-offset:-14px}
.v-eastern:before{content:"";position:absolute;inset:20px;border:1px solid var(--line);pointer-events:none}
.v-eastern h1{letter-spacing:.14em}.v-eastern .genre{letter-spacing:.4em}
.v-eastern h2{justify-content:center;letter-spacing:.5em}.v-eastern h2:before{content:"";flex:1;height:1px;background:var(--line)}
.v-eastern .rules li:before{content:counter(r,cjk-ideographic)}
.v-eastern .person{border-radius:0;outline:1px solid var(--line);outline-offset:4px}
.v-eastern .ph,.v-eastern .sec>summary{border-radius:0}
@media (max-width:520px){
 #app{padding:38px 20px 38px}
 .person{grid-template-columns:84px 1fr;gap:14px;padding:14px}
 .v-campus .rows{grid-template-columns:1fr}
}`;

  function renderBasic() {
    applyTheme();
    app.className = "v-" + V;
    let h = "";
    const R = {
      head: () => {
        let x = "<header><span class=\"genre\">" + e(c.sub || GENRE) + "</span><h1>" + e(c.title) + "</h1>";
        const hl = hookLines();
        if (hl.length) x += '<p class="hook">' + hl.map(e).join("<br>") + "</p>";
        if (H.quote) x += '<p class="quote">“' + e(H.quote) + "”</p>";
        if (c.tags.length) x += '<p class="tags">' + c.tags.map((t) => "#" + e(t)).join(" ") + "</p>";
        return x + '<div class="orn"><i></i><b>◆</b><i></i></div></header>';
      },
      sections: (i) => { const s = c.sections[i]; return "<h2>" + e(s.title || LBL.world) + '</h2><div class="txt"><p>' + L(s.text) + "</p></div>"; },
      rules: (i) => { const r = c.rules[i]; return "<h2>" + e(r.title || LBL.world) + '</h2><ol class="rules">' + r.items.map((x) => "<li>" + e(x) + "</li>").join("") + "</ol>"; },
      images: (i) => pic(imgs[i].url, "img"),
      ranks: (i) => { const r = c.ranks[i]; return "<h2>" + e(r.title || "서열") + '</h2><div class="rows">' + r.items.map((x, j) => '<div class="' + (x.mine ? "me" : "") + '"><span>' + (x.note ? e(x.label) : j + 1) + "</span>" + e(x.note || x.label) + "</div>").join("") + "</div>"; },
      timeline: () => "<h2>" + e(TL.title || "타임라인") + '</h2><div class="rows">' + TL.rows.map((r) => "<div><span>" + e(r.time) + "</span>" + e(r.text) + "</div>").join("") + "</div>",
      timetable: () => { const hot = TT.rows.findIndex((r) => r.note); return "<h2>" + e(TT.title || "시간표") + '</h2><div class="rows">' + TT.rows.map((r, i) => '<div class="' + (i === hot ? "me" : "") + '"><span>' + e((r.day + " " + r.time).trim()) + "</span>" + e(r.name) + (r.note ? " <small>· " + e(r.note) + "</small>" : "") + "</div>").join("") + "</div>"; },
      chat: () => {
        const who = (n) => c.characters.find((ch) => n && (n.indexOf(ch.name) >= 0 || ch.name.indexOf(n) >= 0));
        return "<h2>" + e(CH.title || "대화") + '</h2><div class="chat">' + CH.rows.map((r) => { const ch = who(r.name);
          return '<div class="bub"><div class="av">' + (ch ? phc(ch, "avi") : "<b>" + e((r.name || "?").slice(0, 1)) + "</b>") + '</div><div><div class="bn">' + e(r.name || "") + (r.time ? "<small>" + e(r.time) + "</small>" : "") + '</div><div class="bt">' + e(r.text) + "</div></div></div>"; }).join("") + "</div>";
      },
      relations: () => '<h2>관계</h2><div class="rows">' + c.relations.map((r) => "<div><span>" + e(r[1]) + "</span>" + e(r[0]) + " · " + e(r[2]) + "</div>").join("") + "</div>",
      notices: () => '<h2>주의사항</h2><ol class="rules">' + c.notices.map((x) => "<li>" + e(x) + "</li>").join("") + "</ol>",
      start: () => '<div class="start">' + L(c.start) + "</div>",
      question: () => '<p class="end">' + L(c.question) + "</p>",
    };
    const person = (ch) => '<article class="person">' + phc(ch, "ph") + "<div><div class=\"name\">" + e(ch.name) + "</div>" + (ch.epithet ? '<div class="ep">' + e(ch.epithet) + "</div>" : "") +
      (ch.desc ? '<p class="desc">' + L(ch.desc) + "</p>" : "") + (ch.rumor ? '<p class="rum">“' + e(ch.rumor) + "”</p>" : "") +
      (metaOf(ch) ? '<div class="meta">' + metaOf(ch) + "</div>" : "") + (ch.secret ? sec("숨긴 이야기", ch.secret) : "") + "</div></article>";
    // 편집기의 블록 순서대로 그린다. 연달아 있는 인물 카드, 숨긴 이야기는 한 묶음으로 보여 준다.
    const list = orderList(["head", "sections", "rules", "images", "characters", "ranks", "timeline", "timetable", "chat", "relations", "notices", "secrets", "start", "question"]);
    for (let k = 0; k < list.length; k++) {
      const [kind, i] = list[k];
      if (kind === "characters" || kind === "secrets") {
        const run = [i];
        while (list[k + 1] && list[k + 1][0] === kind) run.push(list[++k][1]);
        if (kind === "characters") h += "<h2>" + e(LBL.people) + '</h2><div class="people">' + run.map((j) => person(c.characters[j])).join("") + "</div>";
        else h += "<h2>" + e(LBL.secret) + '</h2><div class="secrets">' + run.map((j) => sec(c.secrets[j].title || "열어 보기", c.secrets[j].text)).join("") + "</div>";
        continue;
      }
      h += R[kind](i);
    }
    app.innerHTML = h;
  }

  const basic = (key, o) => ({
    id: key + "-basic",
    kind: "basic",
    name: o.name,
    genre: o.genre + " · 기본",
    author: "제타 스테이지",
    desc: o.desc,
    colors: o.colors,
    names: Object.assign({ title: "제목", hook: "첫 문장", text: "세계관 글", rules: "규칙", character: "인물 카드", ranks: "목록", secret: "숨긴 이야기", question: "마지막 한 줄", start: "시작 상황" }, o.names || {}),
    fields: Object.assign({ "title.sub": "제목 위 작은 글씨 (예: 장르 이름)", "character.info": "정보 (한 줄에 하나, 라벨: 값. 성별: 여 라고 쓰면 실루엣이 바뀌어요)", "character.secret": "숨긴 이야기 (독자가 눌러야 보여요)" }, o.fields || {}),
    sample: o.sample,
    html: withFont("Noto+Serif+KR:wght@400;600;700", head(BASIC_CSS.replace(":root{--c-bg:#faf7f1;--c-card:#fff;--c-text:#2b2522;--c-point:#7a1f2b;--c-glow:#d4a95a;--glow:0;--head:\"Noto Serif KR\",serif;",
      `:root{--c-bg:${o.colors[0][1]};--c-card:${o.colors[0][2]};--c-text:${o.colors[0][3]};--c-point:${o.colors[0][4]};--c-glow:${o.colors[0][5]};--glow:${o.colors[0][6]};--head:${o.font};`)) +
      `const V=${JSON.stringify(key)},GENRE=${JSON.stringify(o.label)},LBL=${JSON.stringify(o.lbl)};` + run(renderBasic) + tail),
  });

  // 장르별 예시 이야기 (기본·연출이 같이 쓴다). 모두 새로 지은 문장이다.
  const STORY = {
    rofan: [
      ["title", { text: "석 달짜리 황후", sub: "제3황녀 레티시아의 이야기" }],
      ["hook", { lines: "황녀의 혼처가 정해졌다.\n상대는 전쟁에서 죽었다던 북부 대공이었다.", quote: "이 혼인은 석 달짜리입니다, 전하." }],
      ["text", { title: "세계관", text: "대륙의 절반을 다스리는 발루아 제국. 황제의 셋째 딸은 존재감 없는 황녀로 자랐다.\n전쟁이 끝난 해 겨울, 황제는 북부를 붙잡아 두기 위해 그녀를 대공에게 시집보내기로 한다." }],
      ["rules", { title: "황실 칙령", items: "황족의 혼인은 황제의 인장 없이 무를 수 없다.\n북부는 겨울 석 달 동안 황도와의 길이 끊긴다.\n발루아 황가의 피는 거짓말을 하면 눈동자가 붉게 물든다." }],
      ["character", { name: "카시안 벨로아", epithet: "북부의 검 · 대공", desc: "전장에서 죽었다던 북부 대공. 살아 돌아와 혼인에 석 달이라는 조건을 걸었다.", rumor: "전장에서 죽었다던 그가 웃는 걸 본 사람은 아무도 없다.", info: "나이: 28\n성별: 남", secret: "십 년 전, 궁 뒤뜰에서 길을 잃은 어린 황녀를 업어 준 적이 있다. 그날 받은 리본을 아직 갖고 있다." }],
      ["character", { name: "레티시아 발루아", epithet: "버려진 장미 · 제3황녀", desc: "황궁에서 가장 조용한 황녀. 석 달 뒤 받을 영지만 생각하고 있다.", rumor: "가장 조용한 황녀라서, 아무도 그녀를 의심하지 않는다.", info: "나이: 21\n성별: 여", secret: "그녀의 눈은 거짓말을 해도 붉어지지 않는다. 발루아의 피가 아니라는 뜻이다." }],
      ["ranks", { title: "황실 서열", items: "황제: 루이 발루아\n황태자: 에드윈 발루아\n대공: 카시안 벨로아\n제3황녀: 레티시아 발루아", mine: "제3황녀" }],
      ["text", { title: "혼인 계약서", text: "제1조 혼인 기간은 첫눈이 내리는 날부터 석 달로 한다.\n제2조 두 사람은 침실을 따로 쓰며, 공식 석상에서만 부부로 행동한다.\n제3조 계약이 끝나면 대공은 황녀에게 북부의 영지 하나를 넘긴다.\n제4조 어느 한쪽이 먼저 사랑에 빠지면, 이 계약은 무효로 한다." }],
      ["secret", { title: "황후가 남긴 편지", text: "레티시아, 네 아버지는 황제가 아니란다. 북부 대공가에 맡긴 상자를 찾거라. 그 안에 네 진짜 이름이 있다." }],
      ["question", { text: "추신. 제4조는 당신을 위해 넣은 조항이에요, 대공." }],
    ],
    mystery: [
      ["title", { text: "물이 빠진 수족관", sub: "CASE NO. 2026-1147" }],
      ["hook", { lines: "폐장한 수족관에서 관리인이 발견됐다.\n마지막으로 그를 본 사람은 다섯 명, 그리고 전원이 서로를 의심하고 있다.", quote: "제가 도착했을 땐 이미 물이 빠져 있었어요." }],
      ["text", { title: "사건 개요", text: "사망 추정 시각은 밤 11시에서 새벽 1시 사이. 수족관은 오후 9시에 문을 닫았고, 출입 기록에는 여섯 명이 남아 있다." }],
      ["rules", { title: "증거물", items: "정문 출입문은 밤 10시 이후 안에서만 열린다.\n대형 수조의 물은 한 시간에 30cm씩만 빠진다.\n관리실 시계는 11시 40분에 멈춰 있었다." }],
      ["character", { name: "박정만", epithet: "피해자 · 관리인", desc: "수족관에서 20년을 일한 관리인. 폐장 이후에도 매일 밤 남아 있었다.", rumor: "누군가에게 돈을 빌려줬다", info: "나이: 61\n성별: 남" }],
      ["character", { name: "한도윤", epithet: "담당 형사", desc: "사건을 맡은 강력계 형사. 피해자와 같은 고등학교를 나왔다는 사실을 말하지 않았다.", rumor: "피해자와 동창", info: "나이: 34\n성별: 남", secret: "그날 밤 11시, 내 개인 휴대폰으로 피해자에게 전화를 걸었다. 통화는 짧았다." }],
      ["character", { name: "서이안", epithet: "사육사 · 목격자", desc: "사건 당일 밤 마지막까지 남아 있던 사육사.", rumor: "진술 3번 바뀜", info: "나이: 27\n성별: 여", secret: "사실은 내가 밸브를 열었다. 안에 있는 걸 꺼내야 했으니까." }],
      ["timeline", { title: "CCTV 기록", rows: "21:00 정문 셔터가 내려가고 직원들이 퇴근한다\n22:15 복도를 지나는 사람 한 명, 얼굴은 보이지 않는다\n23:40 대형 수조의 수위가 내려가기 시작한다\n01:10 순찰 중이던 경비원이 손전등을 비춘다" }],
      ["question", { text: "범인은 왜 시계를 멈췄을까?" }],
      ["start", { text: "관리실 시계는 아직도 11시 40분에 멈춰 있다." }],
    ],
    campus: [
      ["title", { text: "3강의실 맨 뒷자리", sub: "CAMPUS ROMANCE" }],
      ["hook", { lines: "개강 첫 주, 익명 게시판에 내 뒷모습 사진이 올라왔다.\n제목은 “이 사람 아는 분”.", quote: "찾았다. 너 맞지? 3강의실 맨 뒷자리." }],
      ["text", { title: "이 사람 아는 분", text: "미디어 기획론 3강의실 맨 뒷자리. 축제 때 무대에서 노래했던 사람 같은데 확실하지 않아서요." }],
      ["rules", { title: "게시판 이용 안내", items: "글쓴이는 운영자도 볼 수 없어요.\n전공 필수는 팀 과제가 성적의 절반이에요.\n학생회실 열쇠는 학생회장만 가지고 있어요." }],
      ["chat", { title: "댓글", rows: "23:10 익명1: 이거 3학년 차예린 아님?\n23:11 익명(글쓴이): 이름은 안 물어봤어요. 맞는지만요.\n23:12 익명2: 글쓴이 학생회 사람 같은데ㅋㅋ" }],
      ["timetable", { title: "이번 학기 시간표", rows: "월 10:30 미디어 기획론 · 시후와 같은 반\n수 13:00 영상 제작 실습\n목 15:00 교양 심리학\n금 18:00 동아리" }],
      ["character", { name: "윤시후", epithet: "미디어학과 4학년 · 학생회장", desc: "모두에게 다정한데, 나에게만 이상하게 차갑다.", info: "나이: 24\n성별: 남", secret: "익명 게시판에 사진을 올린 사람은 그였다. 찾고 있던 건 내가 아니라, 축제 무대의 그 사람이었다." }],
      ["character", { name: "차예린", epithet: "미디어학과 3학년", desc: "튀지 않게 졸업하는 게 목표. 팀 과제에서 윤시후와 같은 조가 됐다.", info: "나이: 22\n성별: 여", secret: "1학년 때 축제 무대에서 노래를 부른 적이 있다. 그 영상은 아직 어딘가에 남아 있다." }],
      ["secret", { title: "익명", text: "축제 때 노래 부른 사람 맞죠? 그 영상, 저만 갖고 있는 줄 알았는데." }],
      ["question", { text: "쪽지함에 읽지 않은 메시지 1개." }],
    ],
    office: [
      ["title", { text: "우리 처음 보는 거 맞죠", sub: "OFFICE ROMANCE" }],
      ["hook", { lines: "입사 첫날, 내 사수는\n전 직장에서 나를 잘라 낸 그 팀장이었다.", quote: "반가워요, 신입. 우리 처음 보는 거 맞죠?" }],
      ["text", { title: "회사", text: "국내 3위 콘텐츠 플랫폼 ‘오름’ 기획2팀. 신규 서비스 출시까지 2주, 이번 주 전원 야근입니다." }],
      ["rules", { title: "신입 안내", items: "신입 평가는 입사 3개월 안에, 평가자는 직속 사수\n같은 팀 사내 연애 시 한 명은 팀 이동" }],
      ["chat", { title: "# 기획2팀", rows: "09:02 권도하: 신입 정하윤 씨 오늘부터 합류합니다. 사수는 제가 맡아요.\n09:05 정하윤: 잘 부탁드립니다!\n23:44 권도하: 정하윤 씨, 아직 안 갔어요?" }],
      ["character", { name: "권도하", epithet: "기획2팀 · 팀장", desc: "일 잘하고 말 없는 팀장. 신입의 이름을 듣고 잠깐 멈칫했다.", info: "입사: 7년 차\n성별: 남", secret: "전 직장에서 해고 명단에 정하윤의 이름을 올린 건 그가 아니었다. 오히려 마지막까지 반대했다." }],
      ["character", { name: "정하윤", epithet: "기획2팀 · 신입", desc: "다시는 잘리지 않겠다고 다짐한 신입. 첫 평가자가 하필 그다.", info: "나이: 27\n성별: 여", secret: "이직 서류에 전 직장 경력을 한 줄도 쓰지 않았다." }],
      ["ranks", { title: "기획2팀", items: "본부장: 이서진\n팀장: 권도하\n선임: 오민재\n신입: 정하윤", mine: "신입" }],
      ["timeline", { title: "출시 일정", rows: "03:04 입사 첫날\n03:11 중간 점검\n03:18 신규 서비스 출시" }],
      ["secret", { title: "탕비실에서 들은 이야기", text: "권 팀장이 이 회사로 옮긴 건 누군가를 따라왔기 때문이래. 그 사람이 이번에 들어온 신입이라던데." }],
      ["question", { text: "사무실 불이 하나 더 꺼졌다. 출시까지 D-14." }],
    ],
    eastern: [
      ["title", { text: "산신과의 계약", sub: "청연국 기담" }],
      ["hook", { lines: "천 년 동안 봉인돼 있던 산신의 사당 문이,\n내가 실수로 흘린 피 한 방울에 열렸다.", quote: "계약은 성립됐다, 인간. 이제 네 수명의 절반은 내 것이다." }],
      ["text", { title: "세계", text: "요괴와 사람이 산 하나를 사이에 두고 사는 나라, 청연국. 산을 지키던 신이 사라진 뒤로 경계가 무너지고 있다." }],
      ["rules", { title: "천계 법도", items: "신과 맺은 계약은 둘 중 하나가 죽어야 풀린다.\n보름달이 뜨는 밤에는 요괴가 사람의 모습을 할 수 없다.\n부적은 쓴 사람의 피로만 효력이 생긴다." }],
      ["character", { name: "무영", epithet: "백운산 산신", desc: "천 년 만에 깨어난 산신. 인간을 하찮게 여기지만 계약자에게서 눈을 떼지 못한다.", info: "나이: 미상\n성별: 남", secret: "천 년 전 그를 봉인한 사람은, 그가 유일하게 믿었던 인간이었다." }],
      ["character", { name: "연화", epithet: "약초꾼의 딸", desc: "산기슭에서 약초를 캐며 사는 처녀. 사당 문을 연 대가로 신과 묶였다.", info: "나이: 19\n성별: 여", secret: "그녀의 핏줄은 천 년 전 산신을 봉인한 무녀에게서 이어진다." }],
      ["ranks", { title: "수련의 경지", items: "화신: 신과 겨룬다\n결단: 요괴를 다룬다\n축기: 부적을 쓴다\n입문: 기를 느낀다", mine: "입문" }],
      ["secret", { title: "봉인된 부적", text: "다시 그를 깨우는 자가 있다면, 그 아이에게 진짜 이름을 전하라." }],
      ["question", { text: "보름까지 남은 날은 아흐레. 달이 차면, 계약도 찬다." }],
    ],
  };

  const BASICS = [
    basic("rofan", { name: "로판 기본", genre: "로판", label: "ROMANCE FANTASY", font: '"Noto Serif KR",serif', desc: "아이보리 바탕에 명조 제목. 누구나 쓰는 담백한 로판 소개글", lbl: { world: "세계관", people: "등장인물", secret: "봉인된 편지" },
      colors: [["아이보리", "#faf7f1", "#ffffff", "#2b2522", "#7a1f2b", "#d4a95a", 0], ["와인 나이트", "#1c0b10", "#2a1218", "#f3e6d0", "#e0b56a", "#ffcf7a", 0.55], ["로즈", "#fff5f6", "#ffffff", "#3a2328", "#c2456a", "#ff8fb0", 0.2]], sample: STORY.rofan }),
    basic("mystery", { name: "추리 기본", genre: "추리", label: "MYSTERY", font: '"Noto Serif KR",serif', desc: "왼쪽 정렬 사건 파일. 흑백 사진과 시간 기록", lbl: { world: "사건 개요", people: "용의자", secret: "비공개 수사 기록" },
      colors: [["화이트 파일", "#fdfdfd", "#ffffff", "#1f2328", "#b42318", "#ff5a4a", 0], ["야간 수사", "#0f1318", "#171c23", "#e6e9ee", "#ff4d3d", "#ff4d3d", 0.6], ["누아르", "#f1efe9", "#faf8f3", "#1b1b1b", "#1b1b1b", "#000000", 0]], sample: STORY.mystery }),
    basic("campus", { name: "대학 기본", genre: "대학", label: "CAMPUS", font: 'Pretendard,"Noto Sans KR",sans-serif', desc: "둥근 카드와 원형 사진. 앱처럼 가벼운 캠퍼스 소개글", lbl: { world: "배경", people: "등장인물", secret: "읽지 않은 쪽지" },
      colors: [["벚꽃", "#fff7fa", "#ffffff", "#24212b", "#e0487a", "#ff7aa6", 0.15], ["라벤더 밤", "#17142a", "#221d3a", "#f0ecfa", "#ff6f9f", "#ff6f9f", 0.65], ["민트", "#f2fbf8", "#ffffff", "#1d2a27", "#13a383", "#3fe0b8", 0.2]], sample: STORY.campus }),
    basic("office", { name: "직장 기본", genre: "직장", label: "OFFICE", font: 'Pretendard,"Noto Sans KR",sans-serif', desc: "보고서처럼 정리한 직장물 소개글. 팀 구성은 표로", lbl: { world: "회사", people: "등장인물", secret: "탕비실에서 들은 이야기" },
      colors: [["화이트", "#ffffff", "#ffffff", "#1d232b", "#0f766e", "#2ec4b6", 0], ["야근 다크", "#12161c", "#1a1f27", "#e5e7eb", "#2ec4b6", "#2ec4b6", 0.6], ["네이비", "#f4f6fb", "#ffffff", "#14213d", "#1d4ed8", "#60a5fa", 0.15]], sample: STORY.office }),
    basic("eastern", { name: "동양 판타지 기본", genre: "동양 판타지", label: "EASTERN FANTASY", font: '"Noto Serif KR",serif', desc: "한지 바탕에 이중 테두리, 一 二 三 번호", lbl: { world: "세계", people: "등장인물", secret: "봉인된 부적" },
      colors: [["한지", "#fbf9f4", "#fffdf8", "#22201c", "#b23a2b", "#e9b24a", 0], ["먹빛 밤", "#121110", "#1b1917", "#efe6d2", "#d6b46a", "#ffd27a", 0.6], ["청자", "#f1f6f3", "#fbfdfc", "#1f2b27", "#3d7a6a", "#7fd1b9", 0.15]], sample: STORY.eastern }),
  ];

  // ================================================================ 연출 템플릿
  const STAGES = [];

  // ---------------------------------------------------------------- 로판: 커튼이 걷힌 초상화의 방
  function renderRofan() {
    const CUR = '<svg class="curtain" viewBox="0 0 200 640" preserveAspectRatio="none" aria-hidden="true"> <defs> <linearGradient id="fA" x1="0" x2="1"><stop offset="0" stop-color="#1a0208"/><stop offset=".3" stop-color="#5e0d20"/><stop offset=".55" stop-color="#a5253f"/><stop offset=".7" stop-color="#7a1530"/><stop offset="1" stop-color="#1e030a"/></linearGradient> <linearGradient id="fB" x1="0" x2="1"><stop offset="0" stop-color="#22040c"/><stop offset=".4" stop-color="#6e1228"/><stop offset=".62" stop-color="#bf3352"/><stop offset=".78" stop-color="#6a1126"/><stop offset="1" stop-color="#190207"/></linearGradient> <linearGradient id="fC" x1="0" x2="1"><stop offset="0" stop-color="#1c0309"/><stop offset=".35" stop-color="#560b1c"/><stop offset=".6" stop-color="#93203a"/><stop offset="1" stop-color="#1a0208"/></linearGradient> <linearGradient id="shadeV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient> <linearGradient id="rope" x1="0" x2="1"><stop offset="0" stop-color="#8a6526"/><stop offset=".5" stop-color="#f6e2a6"/><stop offset="1" stop-color="#9c7434"/></linearGradient> <radialGradient id="knob" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff3c8"/><stop offset=".45" stop-color="#d9b46a"/><stop offset="1" stop-color="#5a3d12"/></radialGradient> </defs> <path d="M0.0 0 C0.0 170 3.3 300 6.0 405 C6.0 480 4.4 560 4.0 640 L25.5 640 C22.6 560 11.3 480 11.3 405 C14.4 300 18.2 170 18.2 0 Z" fill="url(#fA)"/><path d="M18.2 0 C18.2 170 14.4 300 11.3 405 C11.3 480 22.6 560 25.5 640 L30.9 640 C28.0 560 16.5 480 16.5 405 C25.5 300 36.4 170 36.4 0 Z" fill="url(#fB)"/><path d="M36.4 0 C36.4 170 25.5 300 16.5 405 C16.5 480 28.0 560 30.9 640 L56.4 640 C49.5 560 21.8 480 21.8 405 C36.5 300 54.5 170 54.5 0 Z" fill="url(#fC)"/><path d="M54.5 0 C54.5 170 36.5 300 21.8 405 C21.8 480 49.5 560 56.4 640 L61.8 640 C54.9 560 27.1 480 27.1 405 C47.6 300 72.7 170 72.7 0 Z" fill="url(#fA)"/><path d="M72.7 0 C72.7 170 47.6 300 27.1 405 C27.1 480 54.9 560 61.8 640 L87.3 640 C76.3 560 32.4 480 32.4 405 C58.7 300 90.9 170 90.9 0 Z" fill="url(#fB)"/><path d="M90.9 0 C90.9 170 58.7 300 32.4 405 C32.4 480 76.3 560 87.3 640 L92.7 640 C81.7 560 37.6 480 37.6 405 C69.8 300 109.1 170 109.1 0 Z" fill="url(#fC)"/><path d="M109.1 0 C109.1 170 69.8 300 37.6 405 C37.6 480 81.7 560 92.7 640 L118.2 640 C103.1 560 42.9 480 42.9 405 C80.9 300 127.3 170 127.3 0 Z" fill="url(#fA)"/><path d="M127.3 0 C127.3 170 80.9 300 42.9 405 C42.9 480 103.1 560 118.2 640 L123.6 640 C108.5 560 48.2 480 48.2 405 C92.0 300 145.5 170 145.5 0 Z" fill="url(#fB)"/><path d="M145.5 0 C145.5 170 92.0 300 48.2 405 C48.2 480 108.5 560 123.6 640 L149.1 640 C130.0 560 53.5 480 53.5 405 C103.0 300 163.6 170 163.6 0 Z" fill="url(#fC)"/><path d="M163.6 0 C163.6 170 103.0 300 53.5 405 C53.5 480 130.0 560 149.1 640 L154.5 640 C135.4 560 58.7 480 58.7 405 C114.1 300 181.8 170 181.8 0 Z" fill="url(#fA)"/><path d="M181.8 0 C181.8 170 114.1 300 58.7 405 C58.7 480 135.4 560 154.5 640 L174.0 640 C152.0 560 64.0 480 64.0 405 C125.2 300 200.0 170 200.0 0 Z" fill="url(#fB)"/> <rect width="200" height="640" fill="url(#shadeV)"/> <path d="M200.0 0 C200.0 170 125.2 300 64.0 405 C64.0 480 152.0 560 174.0 640" fill="none" stroke="#e9cc85" stroke-width="3.5" vector-effect="non-scaling-stroke"/> <path d="M200.0 0 C200.0 170 125.2 300 64.0 405 C64.0 480 152.0 560 174.0 640" fill="none" stroke="#5a3d12" stroke-width="1" stroke-dasharray="3 3" vector-effect="non-scaling-stroke" transform="translate(-4 0)"/> <path d="M-4 399 Q32.0 419 72.0 403" fill="none" stroke="url(#rope)" stroke-width="9" stroke-linecap="round"/><path d="M-4 399 Q32.0 419 72.0 403" fill="none" stroke="#3a240c" stroke-width="9" stroke-dasharray="2 5" opacity=".45"/><g class="tassel"><path d="M74.0 403 v10" stroke="#d9b46a" stroke-width="2"/><ellipse cx="74.0" cy="419" rx="7" ry="8" fill="url(#knob)"/><path d="M66.0 427 h16 l-2 6 h-12z" fill="url(#knob)"/><path d="M65.0 431 q-0.5 22 -4.2 41.9" stroke="#f6e2a6" stroke-width="1.3" fill="none"/><path d="M66.6 431 q0.5 22 -3.5 41.4" stroke="#d9b46a" stroke-width="1.3" fill="none"/><path d="M68.2 431 q0.1 22 -2.8 43.2" stroke="#9c7434" stroke-width="1.3" fill="none"/><path d="M69.8 431 q-1.3 22 -2.1 44.0" stroke="#f6e2a6" stroke-width="1.3" fill="none"/><path d="M71.4 431 q-1.4 22 -1.4 43.6" stroke="#d9b46a" stroke-width="1.3" fill="none"/><path d="M73.0 431 q-1.3 22 -0.7 41.5" stroke="#9c7434" stroke-width="1.3" fill="none"/><path d="M74.6 431 q-0.2 22 0.0 46.0" stroke="#f6e2a6" stroke-width="1.3" fill="none"/><path d="M76.2 431 q-1.1 22 0.7 42.3" stroke="#d9b46a" stroke-width="1.3" fill="none"/><path d="M77.8 431 q0.4 22 1.4 46.7" stroke="#9c7434" stroke-width="1.3" fill="none"/><path d="M79.4 431 q0.2 22 2.1 43.4" stroke="#f6e2a6" stroke-width="1.3" fill="none"/><path d="M81.0 431 q1.4 22 2.8 41.3" stroke="#d9b46a" stroke-width="1.3" fill="none"/><path d="M82.6 431 q1.1 22 3.5 42.7" stroke="#9c7434" stroke-width="1.3" fill="none"/></g> </svg>';
    const VAL = '<svg class="valance" viewBox="0 0 640 120" preserveAspectRatio="none" aria-hidden="true"> <defs> <linearGradient id="swag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0613"/><stop offset=".45" stop-color="#9c2440"/><stop offset=".7" stop-color="#6a1126"/><stop offset="1" stop-color="#2a040e"/></linearGradient> <linearGradient id="band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0208"/><stop offset=".6" stop-color="#6a1126"/><stop offset="1" stop-color="#3a0613"/></linearGradient> <linearGradient id="fringe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e2a6"/><stop offset="1" stop-color="#8a6526"/></linearGradient> <radialGradient id="vk" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff3c8"/><stop offset=".45" stop-color="#d9b46a"/><stop offset="1" stop-color="#5a3d12"/></radialGradient> </defs> <rect width="640" height="30" fill="url(#band)"/> <path d="M-6.0 26 Q80.0 112 166.0 26 Z" fill="url(#swag)"/><path d="M-6.0 26 Q80.0 112 166.0 26" fill="none" stroke="url(#fringe)" stroke-width="11" stroke-dasharray="1.4 2.2"/><path d="M0.0 30 Q80.0 96 160.0 30" fill="none" stroke="#e9cc85" stroke-width="2"/><path d="M14.0 30 Q80.0 54 146.0 30" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M20.0 30 Q80.0 66 140.0 30" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M26.0 30 Q80.0 78 134.0 30" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M154.0 26 Q240.0 112 326.0 26 Z" fill="url(#swag)"/><path d="M154.0 26 Q240.0 112 326.0 26" fill="none" stroke="url(#fringe)" stroke-width="11" stroke-dasharray="1.4 2.2"/><path d="M160.0 30 Q240.0 96 320.0 30" fill="none" stroke="#e9cc85" stroke-width="2"/><path d="M174.0 30 Q240.0 54 306.0 30" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M180.0 30 Q240.0 66 300.0 30" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M186.0 30 Q240.0 78 294.0 30" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M314.0 26 Q400.0 112 486.0 26 Z" fill="url(#swag)"/><path d="M314.0 26 Q400.0 112 486.0 26" fill="none" stroke="url(#fringe)" stroke-width="11" stroke-dasharray="1.4 2.2"/><path d="M320.0 30 Q400.0 96 480.0 30" fill="none" stroke="#e9cc85" stroke-width="2"/><path d="M334.0 30 Q400.0 54 466.0 30" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M340.0 30 Q400.0 66 460.0 30" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M346.0 30 Q400.0 78 454.0 30" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M474.0 26 Q560.0 112 646.0 26 Z" fill="url(#swag)"/><path d="M474.0 26 Q560.0 112 646.0 26" fill="none" stroke="url(#fringe)" stroke-width="11" stroke-dasharray="1.4 2.2"/><path d="M480.0 30 Q560.0 96 640.0 30" fill="none" stroke="#e9cc85" stroke-width="2"/><path d="M494.0 30 Q560.0 54 626.0 30" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M500.0 30 Q560.0 66 620.0 30" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M506.0 30 Q560.0 78 614.0 30" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/> <rect y="24" width="640" height="5" fill="#d9b46a"/><rect y="25.5" width="640" height="2" fill="#5a3d12" opacity=".5"/> <g transform="translate(0.0 30)"><circle r="9" fill="url(#vk)"/><path d="M-5 8 h10 l-2 20 h-6z" fill="url(#vk)"/></g><g transform="translate(160.0 30)"><circle r="9" fill="url(#vk)"/><path d="M-5 8 h10 l-2 20 h-6z" fill="url(#vk)"/></g><g transform="translate(320.0 30)"><circle r="9" fill="url(#vk)"/><path d="M-5 8 h10 l-2 20 h-6z" fill="url(#vk)"/></g><g transform="translate(480.0 30)"><circle r="9" fill="url(#vk)"/><path d="M-5 8 h10 l-2 20 h-6z" fill="url(#vk)"/></g><g transform="translate(640.0 30)"><circle r="9" fill="url(#vk)"/><path d="M-5 8 h10 l-2 20 h-6z" fill="url(#vk)"/></g> </svg>';
    CUT("head", ["head"], 0);
    let h = '<section class="ttl"><div class="rule"></div>' + (c.sub ? '<p class="who">' + e(c.sub) + "</p>" : "") + "<h1>" + e(c.title) + "</h1>";
    const hl = hookLines();
    if (hl.length) h += '<p class="hook">' + hl.map(e).join("<br>") + "</p>";
    if (H.quote) h += '<p class="line">“' + e(H.quote) + "”</p>";
    h += '<div class="rule b"></div></section>';
    CUT("hall", ["characters"], h.length);
    if (c.characters.length) {
      h += '<section class="hall"><div class="hcur l">' + CUR + '</div><div class="hcur r">' + CUR + '</div><div class="hval">' + VAL + '</div><div class="sign">The Portrait Hall<b>초상화의 방</b></div><div class="walls' + (c.characters.length === 1 ? " one" : "") + '">';
      c.characters.forEach((ch) => {
        h += '<figure class="art"><svg class="cord" viewBox="0 0 100 76" preserveAspectRatio="none"><path d="M50 0L14 76M50 0L86 76" stroke="#b48b45" stroke-width="1.2" fill="none" vector-effect="non-scaling-stroke"/><circle cx="50" cy="3" r="3" fill="#d9b46a"/></svg><div class="lamp"><s></s><i></i></div>' +
          '<div class="flip"' + (ch.secret ? ' data-flip tabindex="0"' : "") + '><div class="card"><div class="face frame">' + '<svg class="orn a"><use href="#orn"/></svg><svg class="orn b"><use href="#orn"/></svg><svg class="orn c"><use href="#orn"/></svg><svg class="orn d"><use href="#orn"/></svg>' +
          '<div class="canvas">' + phc(ch, "pimg") + "</div></div>" + (ch.secret ? '<div class="back"><div class="linen"><div class="note">' + L(ch.secret) + "<small>액자 뒤에 끼워진 쪽지</small></div></div></div>" : "") + "</div></div>" +
          '<div class="plaque"><b>' + e(ch.name) + "</b>" + (ch.epithet ? "<span>" + e(ch.epithet) + "</span>" : "") + "</div>" +
          '<figcaption class="label">' + (ch.rumor ? "<i>“" + e(ch.rumor) + "”</i>" : "") + (ch.desc ? "<p>" + L(ch.desc) + "</p>" : "") + (metaOf(ch) ? "<em>" + metaOf(ch) + "</em>" : "") + "</figcaption>" +
          (ch.secret ? '<div class="hint">액자를 눌러 뒷면 보기</div>' : "") + "</figure>";
      });
      h += "</div></section>";
    }
    CUT("chamber", ["rules","ranks"], h.length);
    const rule = (c.rules || [])[0], rank = (c.ranks || [])[0];
    if (rule || rank) {
      h += '<section class="chamber' + (rule && rank ? "" : " solo") + '">';
      if (rule) h += '<div class="scroll"><div class="rod"></div><div class="parch"><h3>' + e(rule.title || "칙령") + "</h3>" + rule.items.map((x) => "<p>" + e(x) + "</p>").join('<span class="fl">❦</span>') + '</div><svg class="ribbon" viewBox="0 0 70 96"><path d="M22 0v70l-8 20 12-8 4 12 4-24V0z" fill="#8e1622"/><path d="M48 0v70l8 20-12-8-4 12-4-24V0z" fill="#6a0d17"/><use href="#wax" x="5" y="2" width="60" height="60"/></svg></div>';
      if (rank) h += '<div class="tap"><div class="rod"></div><div class="banner"><svg class="cr" viewBox="0 0 52 30"><use href="#fcrown"/></svg><div class="ttl2">' + e(rank.title || "서열") + "</div><ol>" + rank.items.map((x) => '<li class="' + (x.mine ? "me" : "") + '"><span>' + e(x.note ? x.label + " " + x.note : x.label) + "</span>" + (x.mine ? "<small>you are here</small>" : "") + "</li>").join("") + '</ol></div><svg class="tassel2" viewBox="0 0 30 70"><path d="M15 0v10" stroke="#d9b46a" stroke-width="2"/><ellipse cx="15" cy="16" rx="7" ry="7" fill="url(#goldg)"/><path d="M8 22h14l-1 5H9z" fill="url(#goldg)"/><path d="M9 27v38M11 27v40M13 27v38M15 27v41M17 27v39M19 27v40M21 27v37" stroke="#d9b46a" stroke-width="1.2"/></svg></div>';
      h += "</section>";
    }
    CUT("desk", ["sections","secrets","images","start","question"], h.length);
    const docs = c.sections.filter((s, i) => i > 0 || (c.rules || []).length || !/세계|배경/.test(s.title || "") ? true : true);
    if (docs.length || (c.secrets || []).length || c.question || c.start) {
      h += '<section class="desk">';
      docs.forEach((s) => {
        const ls = String(s.text).split("\n").filter(Boolean);
        const arts = ls.filter((x) => /^제\s?\d+\s?조/.test(x));
        h += '<article class="doc"><h3>' + e(s.title || "기록") + "</h3>" + (arts.length >= 2 ? "<ol>" + ls.map((x) => { const m = x.match(/^(제\s?\d+\s?조)\s*(.*)$/); return m ? "<li><b>" + e(m[1]) + "</b><span>" + e(m[2]) + "</span></li>" : "<li><b></b><span>" + e(x) + "</span></li>"; }).join("") + "</ol>" : "<p>" + L(s.text) + "</p>") + "</article>";
      });
      (c.secrets || []).forEach((s) => {
        h += '<details class="letter"><summary><svg class="seal" viewBox="0 0 64 64"><use href="#wax"/><path class="crack" d="M30 8l4 14-6 8 8 10-4 18" fill="none" stroke="#2a0306" stroke-width="1.6"/></svg><span class="to">' + e(s.title || "봉인된 편지") + '</span><span class="tip">break the seal</span></summary><div class="open">' + L(s.text) + "</div></details>";
      });
      imgs.forEach((x) => { h += pic(x.url, "m-img"); });
      h += misc(["sections", "rules", "ranks", "secrets", "images", "question", "start"]);
      if (c.start) h += '<div class="ps">' + L(c.start) + "</div>";
      if (c.question) h += '<div class="ps">' + L(c.question) + "</div>";
      h += "</section>";
    }
    CUT(null, [], h.length);
    h = reorderCuts(h);
    app.innerHTML = h;
    app.querySelectorAll("[data-flip]").forEach((f) => { const t = () => f.classList.toggle("on"); f.addEventListener("click", t); f.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); t(); } }); });
  }
  const ROFAN_DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="satin" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="4" height="4" fill="#c9a159"/><rect width="1.6" height="4" fill="#f6e2a6"/><rect x="2.6" width=".8" height="4" fill="#8a6526"/></pattern><radialGradient id="waxg" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#d23a46"/><stop offset=".55" stop-color="#8e1622"/><stop offset="1" stop-color="#4a0710"/></radialGradient><linearGradient id="goldg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c8"/><stop offset=".45" stop-color="#d9b46a"/><stop offset="1" stop-color="#6e4f1f"/></linearGradient><symbol id="wax" viewBox="0 0 64 64"><path d="M32 3c6 0 8 3 13 4s9 5 10 10 5 8 4 14 2 10-2 14-5 9-10 11-8 5-15 5-9-3-14-5-9-5-10-10-5-8-4-14-2-11 2-15 5-8 10-10 9-4 16-4z" fill="url(#waxg)"/><circle cx="32" cy="33" r="19" fill="none" stroke="#5a0912" stroke-width="2" opacity=".7"/><circle cx="32" cy="33" r="16" fill="#a3202d" opacity=".5"/><path d="M24 26l4 5 4-7 4 7 4-5-1.5 10h-13z" fill="#5a0912" opacity=".8"/><path d="M24 42h16" stroke="#5a0912" stroke-width="2" opacity=".7"/><ellipse cx="24" cy="18" rx="8" ry="4" fill="#fff" opacity=".2" transform="rotate(-25 24 18)"/></symbol><symbol id="orn" viewBox="0 0 52 52"><path d="M3 3h26c-3 3-9 2-12 6 5-2 10 1 10 6-4-3-9-2-11 2 3 0 6 3 5 7-3-3-7-3-9-1 0-4-3-6-6-5 2-3 1-7-3-9 4 0 4-4 0-6z" fill="url(#goldg)" stroke="#3a240c" stroke-width=".9"/><path d="M29 3c6 0 10 4 16 2-2 3-6 4-9 3M3 29c0 6 4 10 2 16-3-2-4-6-3-9" fill="none" stroke="url(#goldg)" stroke-width="2.6" stroke-linecap="round"/><circle cx="9" cy="9" r="4.2" fill="url(#goldg)" stroke="#3a240c" stroke-width=".8"/><circle cx="8" cy="8" r="1.4" fill="#fff6d4"/></symbol><symbol id="fcrown" viewBox="0 0 52 30"><path d="M6 26l2-16 9 8 9-15 9 15 9-8 2 16z" fill="url(#goldg)" stroke="#4a300c" stroke-width="1"/><circle cx="26" cy="4" r="3" fill="#b0202f"/><circle cx="8" cy="9" r="2" fill="#fff3c8"/><circle cx="44" cy="9" r="2" fill="#fff3c8"/></symbol></defs></svg>';
  STAGES.push({
    id: "rofan-stage", kind: "stage", name: "초상화의 방", genre: "로판 · 연출", author: "제타 스테이지",
    desc: "벨벳 커튼 사이 금박 액자 초상화, 칙령 두루마리와 금사 자수 서열, 밀랍 인장 편지",
    names: { title: "제목", hook: "첫 문장", character: "초상화", rules: "칙령 두루마리", ranks: "서열 태피스트리", text: "문서 (계약서 등)", secret: "밀랍 편지", question: "추신 쪽지", start: "마지막 쪽지" },
    fields: { "title.sub": "제목 위 작은 글씨 (예: 제3황녀 레티시아의 이야기)", "character.secret": "액자 뒷면 쪽지 (액자를 눌러야 보여요)", "character.rumor": "초상화 아래 소문 한 줄", "text.text": "내용 (제1조, 제2조처럼 쓰면 조항으로 보여요)" },
    sample: STORY.rofan,
    html: withFont("Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Noto+Serif+KR:wght@400;600;900&family=Nanum+Myeongjo:wght@400;700;800&family=Nanum+Pen+Script", head(`
:root{--gold:#d9b46a;--gold2:#f6e2a6;--gold3:#9c7434;--ink:#3b2416;--wine:#5c0f22;
  --serif:"Noto Serif KR","Nanum Myeongjo",serif;--my:"Nanum Myeongjo",serif;--script:"Pinyon Script",cursive;--hand:"Nanum Pen Script",cursive;
  --foil:linear-gradient(100deg,#7a5520 0%,#e9cc85 18%,#fff6d4 27%,#d4a957 38%,#7a5520 52%,#e6c47a 70%,#fff0bd 80%,#a27a35 100%);
  --brass:linear-gradient(180deg,#f6e2a6 0%,#c9a159 45%,#8a6526 55%,#c9a159 80%,#6e4f1f 100%);
  --damask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='110' height='150' viewBox='0 0 110 150'%3E%3Cg fill='none' stroke='%23d9b46a' stroke-width='1.1'%3E%3Cpath d='M55 14c-9 13-22 19-22 35 0 13 11 20 22 20s22-7 22-20c0-16-13-22-22-35z'/%3E%3Cpath d='M55 30c-4 7-11 11-11 19 0 6 5 11 11 11s11-5 11-11c0-8-7-12-11-19zM55 69v28M40 86c6 0 9 4 15 11 6-7 9-11 15-11M33 49c-13 0-20 9-20 20 0 9 7 15 15 15M77 49c13 0 20 9 20 20 0 9-7 15-15 15M55 97c-7 9-18 13-18 24 0 7 7 13 18 13s18-6 18-13c0-11-11-15-18-24z'/%3E%3Cpath d='M0 66c7 4 7 14 0 18M110 66c-7 4-7 14 0 18'/%3E%3C/g%3E%3C/svg%3E");
  --noise:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
*{box-sizing:border-box}
#app{position:relative;width:100%;max-width:640px;overflow:hidden;border-radius:4px;box-shadow:0 30px 90px rgba(0,0,0,.8);
  background:radial-gradient(80% 30% at 50% 0%,rgba(120,30,50,.25),transparent 70%),linear-gradient(#120409 0%,#1c070e 22%,#1a060d 55%,#22080f 78%,#12040a 100%)}
#app::before{content:"";position:absolute;inset:0;background:var(--damask);background-size:84px auto;opacity:.055;pointer-events:none}
:where(#app)>*{position:relative}

/* ================= 1. TITLE (plain) ================= */
.ttl{padding:96px 36px 64px;text-align:center}
.ttl .rule{width:56px;height:1px;margin:0 auto;background:#c9a159;opacity:.7}
.ttl .who{margin:22px 0 0;font:500 13px/1 var(--serif);letter-spacing:.28em;color:#b89a64}
.ttl h1{margin:16px 0 0;font:600 38px/1.3 var(--serif);letter-spacing:.04em;color:#ecd6a4}
.ttl .hook{margin:34px auto 0;max-width:420px;font:400 15.5px/2 var(--my);color:#d9cbb0}
.ttl .line{margin:22px 0 0;font:700 17px/1.7 var(--my);color:#f1dcae}
.ttl .rule.b{margin-top:44px}
.ttl .fade{animation:rise 1.4s both}
@keyframes rise{from{opacity:0;transform:translateY(8px)}}
/* ================= 2. GALLERY HALL ================= */
.hall{position:relative;padding:20px 26px 60px;background:radial-gradient(70% 50% at 50% 40%,rgba(0,0,0,.35),transparent 75%)}
.rail{position:relative;z-index:1;height:7px;margin:0 -26px;background:var(--brass);box-shadow:0 3px 6px rgba(0,0,0,.6)}
.sign{position:relative;z-index:1;text-align:center;margin:64px 0 4px;font:400 26px/1 var(--script);color:#cfae6c;opacity:.85}
.sign b{display:block;margin-top:6px;font:600 12px/1 var(--serif);letter-spacing:.4em;color:#9d8458;opacity:.9}
.walls{position:relative;z-index:1;display:grid;grid-template-columns:1fr 1fr;gap:44px;padding:10px 15% 0}
.art{position:relative;text-align:center;padding-top:66px}
.art .cord{position:absolute;left:0;top:-6px;width:100%;height:76px;pointer-events:none}
.art::before{content:"";position:absolute;left:50%;top:0;width:170%;height:120%;transform:translateX(-50%);pointer-events:none;z-index:0;
  background:radial-gradient(36% 24% at 50% 32%,rgba(255,214,150,.26),rgba(255,200,130,.07) 55%,transparent 75%)}
.lamp{position:absolute;left:50%;top:52px;transform:translateX(-50%);width:46%;height:20px;z-index:3}
.lamp i{position:absolute;inset:6px 0 auto;height:9px;border-radius:5px 5px 9px 9px;background:var(--brass);box-shadow:0 3px 6px rgba(0,0,0,.6)}
.lamp i::after{content:"";position:absolute;left:8%;right:8%;bottom:-3px;height:3px;border-radius:2px;background:#fff6d4;box-shadow:0 0 14px 4px rgba(255,220,150,.7)}
.lamp s{position:absolute;left:50%;top:-6px;width:4px;height:14px;margin-left:-2px;background:var(--brass)}
.flip{position:relative;z-index:1;perspective:1200px;cursor:pointer}
.card{position:relative;transition:transform 1s cubic-bezier(.4,.1,.2,1);transform-style:preserve-3d}
.flip.on .card{transform:rotateY(180deg)}
.face,.back{backface-visibility:hidden;-webkit-backface-visibility:hidden}
/* ornate frame */
.frame{position:relative;padding:24px;
  background:
   repeating-linear-gradient(45deg,rgba(40,24,4,.35) 0 1.5px,transparent 1.5px 4.5px),
   linear-gradient(135deg,rgba(255,240,200,.35),transparent 35%,transparent 65%,rgba(0,0,0,.45)),
   linear-gradient(135deg,#4a320f,#b48b45 16%,#ecd08c 28%,#8a6526 46%,#5a3c12 58%,#c9a159 76%,#4a320f);
  box-shadow:0 26px 44px rgba(0,0,0,.85),0 0 0 2px #1a0f03,inset 0 0 0 1px rgba(255,240,200,.5),inset 0 0 0 3px #3a240c}
.frame::before{content:"";position:absolute;inset:13px;pointer-events:none;border:7px solid transparent;
  border-image:linear-gradient(135deg,#fff3c8,#c9a159 30%,#7a5520 55%,#e9cc85 75%,#6e4f1f) 1;
  box-shadow:0 0 0 1px #2a1806,inset 0 0 0 1px #2a1806,0 2px 4px rgba(0,0,0,.6)}
.frame::after{content:"";position:absolute;inset:8px;pointer-events:none;
  background:radial-gradient(circle,#fff3c8 0 1.3px,#6e4f1f 1.4px 1.9px,transparent 2px) 0 0/6px 6px;
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;padding:4px;opacity:.75}
.frame .orn{position:absolute;width:52px;height:52px;z-index:2;filter:drop-shadow(0 2px 2px rgba(0,0,0,.6))}
.frame .orn.a{left:-10px;top:-10px}.frame .orn.b{right:-10px;top:-10px;transform:scaleX(-1)}
.frame .orn.c{left:-10px;bottom:-10px;transform:scaleY(-1)}.frame .orn.d{right:-10px;bottom:-10px;transform:scale(-1)}
.frame .crown{position:absolute;left:50%;top:-20px;width:52px;height:30px;transform:translateX(-50%);z-index:2}
.canvas{position:relative;aspect-ratio:3/4;overflow:hidden;box-shadow:inset 0 0 0 3px #2a1806,inset 0 0 40px rgba(0,0,0,.85);
  background:radial-gradient(70% 55% at 50% 32%,#6f4a26 0%,#3a2413 45%,#150b05 100%)}
.canvas::before{content:"";position:absolute;inset:0;background:var(--noise);opacity:.6;mix-blend-mode:overlay}
.canvas::after{content:"";position:absolute;inset:0;background:radial-gradient(60% 50% at 50% 8%,rgba(255,220,160,.28),transparent 70%)}
.canvas svg{position:absolute;left:50%;bottom:-2px;width:88%;transform:translateX(-50%);filter:drop-shadow(0 -1px 0 rgba(255,210,140,.25)) drop-shadow(0 0 10px rgba(255,190,110,.12))}
/* back of canvas */
.back{position:absolute;inset:0;transform:rotateY(180deg);padding:14px;
  background:linear-gradient(90deg,#4a2c14,#6b4220 50%,#4a2c14);box-shadow:0 22px 36px rgba(0,0,0,.75)}
.back .linen{position:relative;height:100%;
  background:repeating-linear-gradient(0deg,rgba(80,60,30,.18) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(80,60,30,.16) 0 1px,transparent 1px 3px),linear-gradient(#cdbb94,#b9a57a);
  box-shadow:inset 0 0 30px rgba(60,40,15,.6)}
.back .linen::before,.back .linen::after{content:"";position:absolute;background:linear-gradient(90deg,#6b4220,#8a5a2c,#6b4220);opacity:.55}
.back .linen::before{left:50%;top:0;bottom:0;width:12px;margin-left:-6px}
.back .linen::after{top:50%;left:0;right:0;height:12px;margin-top:-6px;background:linear-gradient(#6b4220,#8a5a2c,#6b4220)}
.back .note{position:absolute;left:8%;right:8%;top:12%;z-index:1;padding:12px 12px 10px;transform:rotate(-3deg);text-align:left;
  background:linear-gradient(#f6ecd4,#e6d4ac);color:#3b2416;font:400 clamp(14px,3.4vw,18px)/1.3 var(--hand);box-shadow:0 6px 12px rgba(0,0,0,.45)}
.back .note::before{content:"";position:absolute;left:50%;top:-7px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d23a46,#6a0d17)}
.back .note small{display:block;margin-top:8px;font:600 11px/1.3 var(--serif);color:#7a5524}
.plaque{position:relative;z-index:1;display:inline-block;margin-top:18px;padding:7px 18px 8px;border-radius:2px;color:#2a1808;background:var(--brass);
  box-shadow:0 4px 8px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.6),inset 0 0 0 1px rgba(90,60,20,.6)}
.plaque::before,.plaque::after{content:"";position:absolute;top:50%;width:4px;height:4px;margin-top:-2px;border-radius:50%;background:#5a3d12;box-shadow:inset 0 1px 0 rgba(255,255,255,.5)}
.plaque::before{left:6px}.plaque::after{right:6px}
.plaque b{display:block;font:900 15px/1.3 var(--serif);text-shadow:0 1px 0 rgba(255,255,255,.45)}
.plaque span{font:600 11px/1.3 var(--serif);letter-spacing:.06em;opacity:.8}
.label{position:relative;z-index:1;margin:12px auto 0;max-width:230px;font:400 13.5px/1.75 var(--my);color:#d9c9a4;font-style:italic}
.label em{display:block;margin-top:4px;font:400 11.5px/1.4 var(--serif);font-style:normal;color:#8d7a58;letter-spacing:.04em}
.hint{position:relative;z-index:1;margin-top:8px;font:500 italic 13px/1 "Cormorant Garamond",serif;color:#a88f60;letter-spacing:.06em}
.hint::before{content:"⟲ ";font-style:normal}
.hcur{position:absolute;top:0;bottom:0;width:15%;z-index:3;pointer-events:none;-webkit-mask:linear-gradient(#000 80%,transparent);mask:linear-gradient(#000 80%,transparent)}
.hcur.l{left:0;filter:drop-shadow(8px 0 14px rgba(0,0,0,.75))}.hcur.r{right:0;transform:scaleX(-1);filter:drop-shadow(-8px 0 14px rgba(0,0,0,.75))}
.hcur .curtain{position:static;width:100%;height:100%;filter:none;animation:none}
.hval{position:absolute;left:0;right:0;top:0;height:64px;z-index:4;pointer-events:none}
.hval .valance{position:static;width:100%;height:100%}
.wainscot{position:relative;z-index:1;margin:38px -26px 0;height:84px;
  background:
   linear-gradient(rgba(0,0,0,.0),rgba(0,0,0,.5)),
   repeating-linear-gradient(90deg,transparent 0 18px,rgba(0,0,0,.35) 18px 20px,rgba(255,220,160,.06) 20px 21px,transparent 21px 120px),
   linear-gradient(#2a140b,#1a0b06);
  box-shadow:inset 0 6px 0 -1px #b48b45,inset 0 8px 0 -1px #3a200c,inset 0 10px 18px rgba(0,0,0,.6)}

/* ================= 3. DECREE + TAPESTRY ================= */
.chamber{position:relative;padding:30px 26px 70px;display:grid;grid-template-columns:1.35fr 1fr;gap:26px;align-items:start}
.rod{position:relative;height:12px;margin:0 -12px;border-radius:6px;background:linear-gradient(#8a5a2c,#d8a868 40%,#5a3416);box-shadow:0 4px 8px rgba(0,0,0,.6)}
.rod::before,.rod::after{content:"";position:absolute;top:-5px;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c8,#d9b46a 45%,#5a3d12)}
.rod::before{left:-12px}.rod::after{right:-12px}
.scroll{position:relative;z-index:1}
.parch{position:relative;margin:0 4px;padding:26px 22px 40px;color:var(--ink);
  background:radial-gradient(90% 60% at 50% 20%,rgba(255,255,255,.35),transparent 70%),radial-gradient(120% 100% at 50% 50%,transparent 55%,rgba(110,70,25,.45)),linear-gradient(#f3e6c6,#e2cc9c);
  clip-path:polygon(0 0,100% 0,100% 96%,94% 98%,88% 96%,80% 99%,71% 97%,62% 100%,52% 97%,43% 99%,34% 96.5%,25% 99%,16% 97%,8% 99.5%,0 97%);
  filter:drop-shadow(0 14px 18px rgba(0,0,0,.6))}
.parch::before{content:"";position:absolute;inset:0;background:var(--noise);opacity:.35;mix-blend-mode:multiply}
.parch h3{position:relative;margin:0 0 4px;text-align:center;font:800 20px/1.3 var(--my);color:#5a0f1c;letter-spacing:.2em}
.parch .by{position:relative;text-align:center;font:400 20px/1 var(--script);color:#8a6526;margin-bottom:14px}
.parch p{position:relative;margin:0;font:400 14.5px/1.9 var(--my)}
.parch p+p{margin-top:10px}
.parch p:first-of-type::first-letter{float:left;font:900 40px/1 var(--serif);color:#7a1a26;margin:4px 6px 0 0}
.parch .fl{position:relative;display:block;text-align:center;color:#9c7434;font-size:14px;margin:8px 0}
.ribbon{position:absolute;left:50%;bottom:-30px;width:70px;height:96px;transform:translateX(-50%);z-index:2}
.tap{position:relative;z-index:1}
.banner{position:relative;margin:0 2px;padding:26px 14px 66px;text-align:center;
  background:
   repeating-linear-gradient(90deg,rgba(0,0,0,.28) 0,rgba(255,120,150,.06) 14px,rgba(0,0,0,.28) 28px),
   radial-gradient(90% 50% at 50% 20%,rgba(255,110,140,.22),transparent 70%),
   linear-gradient(#5c0f22,#3a0613);
  clip-path:polygon(0 0,100% 0,100% 88%,50% 100%,0 88%);filter:drop-shadow(0 14px 18px rgba(0,0,0,.6))}
.banner::before{content:"";position:absolute;inset:8px 8px 0;border:2px dashed rgba(233,204,133,.7);border-bottom:0;pointer-events:none}
.banner svg.cr{width:46px;height:30px}
.banner .ttl2{margin:4px 0 12px;font:400 22px/1 var(--script);color:#e9cc85}
.banner ol{list-style:none;margin:0;padding:0}
.banner li{position:relative;padding:5px 0;font:600 13.5px/1.4 var(--serif);color:#f1dcae;text-shadow:0 1px 0 #000}
.banner li small{display:block;font:500 italic 12px/1.2 "Cormorant Garamond",serif;color:#c9a159;letter-spacing:.04em}
.banner li+li::before{content:"";display:block;width:2px;height:12px;margin:0 auto 5px;background:repeating-linear-gradient(#e9cc85 0 3px,transparent 3px 5px)}
.banner li.me span{display:inline-block;padding:2px 12px;color:#2a1808;background:var(--foil);background-size:200% 100%;box-shadow:0 0 18px rgba(255,214,140,.6);animation:glow 3s ease-in-out infinite}
@keyframes glow{50%{box-shadow:0 0 30px rgba(255,214,140,.9)}}
.tap .tassel2{position:absolute;left:50%;bottom:-62px;width:30px;height:70px;margin-left:-15px}

/* ================= 4. DESK ================= */
.desk{position:relative;padding:20px 26px 70px}
.doc{position:relative;z-index:1;width:84%;margin:0 auto;padding:24px 22px 20px;color:var(--ink);transform:rotate(-1.6deg);
  background:radial-gradient(100% 70% at 30% 10%,rgba(255,255,255,.35),transparent),radial-gradient(130% 100% at 50% 50%,transparent 60%,rgba(110,70,25,.4)),linear-gradient(#f3e6c6,#e2cc9c);
  box-shadow:0 18px 28px rgba(0,0,0,.6),0 2px 0 #c9b184,0 4px 0 #b49a6a}
.doc::before{content:"";position:absolute;inset:0;background:var(--noise);opacity:.3;mix-blend-mode:multiply}
.doc h3{position:relative;margin:0;text-align:center;font:800 19px/1.3 var(--my);color:#4a0d18;letter-spacing:.18em}
.doc .by{position:relative;text-align:center;font:400 19px/1.3 var(--script);color:#8a6526;margin-bottom:10px}
.doc ol{position:relative;margin:0;padding:0;list-style:none;counter-reset:c}
.doc li{counter-increment:c;display:grid;grid-template-columns:52px 1fr;gap:6px;padding:7px 0;border-bottom:1px solid rgba(122,85,36,.25);font:400 14px/1.75 var(--my)}
.doc li::before{content:"제" counter(c) "조";font:800 13px/1.9 var(--my);color:#7a1a26}
.doc li:last-child{border-bottom:0}
.doc .strike{background:linear-gradient(transparent 55%,rgba(196,40,60,.22) 55%)}
.signs{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:16px}
.signs div{text-align:center;font:600 11px/1.4 var(--serif);color:#7a5524}
.signs .ln{height:40px;border-bottom:1px solid #7a5524;font:400 30px/42px var(--script);color:#22183a}
.signs .ln.empty{color:transparent}
.signs .ln.empty::after{content:"서명 대기";font:400 12px/40px var(--serif);color:#b39468}
/* sealed letter */
.letter{position:relative;z-index:2;width:62%;margin:8px 2% 0 auto;transform:rotate(4deg)}
.letter summary{list-style:none;cursor:pointer;position:relative;height:150px;border-radius:2px;
  background:linear-gradient(160deg,#efe1bf,#d9c290);box-shadow:0 16px 24px rgba(0,0,0,.6),inset 0 0 0 1px rgba(122,85,36,.4)}
.letter summary::-webkit-details-marker{display:none}
.letter summary::before{content:"";position:absolute;inset:0;
  background:linear-gradient(to bottom right,transparent 49.5%,rgba(122,85,36,.4) 50%,transparent 50.5%) 0 0/50% 62% no-repeat,linear-gradient(to bottom left,transparent 49.5%,rgba(122,85,36,.4) 50%,transparent 50.5%) 100% 0/50% 62% no-repeat}
.letter .to{position:absolute;left:16px;bottom:12px;font:400 20px/1.2 var(--hand);color:#4a2a14}
.letter .seal{position:absolute;left:50%;top:62%;width:62px;height:62px;transform:translate(-50%,-50%);transition:transform .5s}
.letter .tip{position:absolute;right:12px;bottom:14px;font:500 italic 12.5px/1 "Cormorant Garamond",serif;color:#8a6526}
.letter[open] .seal{transform:translate(-50%,-50%) rotate(-20deg) scale(.92)}
.letter[open] .crack{opacity:1}
.letter .open{margin-top:-6px;padding:22px 20px 18px;color:var(--ink);font:400 14.5px/1.95 var(--my);
  background:repeating-linear-gradient(transparent 0 27px,rgba(122,85,36,.14) 27px 28px),linear-gradient(#f6ecd4,#eadbb7);box-shadow:0 14px 24px rgba(0,0,0,.6);
  animation:unfold .6s ease;transform-origin:top}
.letter .open .sign{text-align:right;font:400 22px/1.2 var(--hand);color:#6b1a22;margin-top:6px}
@keyframes unfold{from{opacity:0;transform:scaleY(.6)}}
.ps{position:relative;z-index:2;width:56%;margin:-6px 0 0 6%;padding:12px 14px;transform:rotate(-5deg);
  background:linear-gradient(#f6ecd4,#e8d7b0);color:#5a1a22;font:400 21px/1.35 var(--hand);box-shadow:0 10px 18px rgba(0,0,0,.55);
  clip-path:polygon(0 4%,8% 0,22% 3%,40% 0,58% 2%,76% 0,92% 3%,100% 0,100% 100%,0 100%)}
.endcap{height:46px;background:linear-gradient(#3a0613,#12030a);box-shadow:inset 0 3px 0 #b48b45}

@media (max-width:520px){
  .ttl{padding:72px 24px 48px}.ttl h1{font-size:30px}.ttl .hook{font-size:14.5px}
  .hall{padding:20px 14px 50px}.rail,.wainscot{margin-left:-14px;margin-right:-14px}
  .walls{grid-template-columns:1fr;padding:0 17%;gap:20px}
  .plaque{padding:6px 14px 7px}.plaque b,.plaque span{white-space:nowrap}.hcur{width:11%}.hval{height:44px}.sign{margin:44px 0 22px}
  .walls{gap:16px}
  .frame{padding:15px}.frame::before{inset:8px;border-width:4px}.frame::after{inset:5px;padding:2px}.frame .orn{width:32px;height:32px}
  .label{font-size:12.5px}
  .chamber{grid-template-columns:1fr;padding:36px 22px 44px;gap:40px}
  .tap{width:78%;margin:0 auto}
  .doc{width:94%}
  .letter{width:80%;margin-top:14px}
  .ps{width:76%;margin-top:18px}
}

#app{max-width:none;box-shadow:none}
.m-box{margin:14px 0;padding:14px 16px;border:1px solid rgba(128,128,128,.3);border-radius:6px}.m-h{font-weight:700;margin-bottom:6px}.m-box ul{margin:0;padding-left:18px}.m-img{display:block;width:100%;border-radius:6px;margin:14px 0}
.art{margin:0}.label i{display:block;margin-bottom:6px}.label p{margin:0;font-style:normal}
.doc li::before{content:none!important}.doc li b{font:800 13px/1.9 var(--my);color:#7a1a26}.doc p{position:relative;margin:0;font:400 14px/1.85 var(--my)}
.doc+.doc{margin-top:26px}.doc h3{margin-bottom:12px!important}
`) + `app.insertAdjacentHTML("beforebegin",${JSON.stringify(ROFAN_DEFS)});` + run(renderRofan) + tail),
  });

  // ---------------------------------------------------------------- 추리: 수사 상황판
  function renderMystery() {
    CUT("head", ["head"], 0);
    let h = '<header class="head">' + (c.sub ? '<div class="no">' + e(c.sub) + "</div>" : "") + "<h1>" + e(c.title) + "</h1>";
    const hl = hookLines();
    if (hl.length) h += '<p class="hook">' + hl.map(e).join("<br>") + "</p>";
    if (H.quote) h += '<p class="q">“' + e(H.quote) + "”</p>";
    h += '<div class="bar"></div></header>';
    CUT("brief", ["sections"], h.length);
    c.sections.forEach((s) => { h += '<section><div class="lbl">' + e(s.title || "사건 개요") + '</div><div class="brief">' + L(s.text) + "</div></section>"; });
    CUT("board", ["characters","question"], h.length);
    const chs = c.characters.slice(0, 5);
    if (chs.length) {
      const P = chs.length <= 3 ? [[37.5, 5], [5, 45], [70, 45]] : [[5, 5], [70, 5], [5, 45], [70, 45], [37.5, 25]];
      const pins = chs.map((ch, i) => P[i]);
      const cx = (p) => (p[0] + 12.5) * 6, cy = (p) => (p[1] + 2) * 5.6;
      let lines = "";
      for (let i = 1; i < pins.length; i++) lines += '<path d="M' + cx(pins[0]) + " " + cy(pins[0]) + " Q" + (cx(pins[0]) + cx(pins[i])) / 2 + " " + ((cy(pins[0]) + cy(pins[i])) / 2 + 40) + " " + cx(pins[i]) + " " + cy(pins[i]) + '"/>';
      if (pins.length > 2) lines += '<path d="M' + cx(pins[1]) + " " + cy(pins[1]) + " Q300 " + (cy(pins[1]) + 60) + " " + cx(pins[2]) + " " + cy(pins[2]) + '"/>';
      h += '<section><div class="lbl">수사 상황판</div><div class="board"><svg class="strings" viewBox="0 0 600 560" preserveAspectRatio="none">' + lines + "</svg>";
      chs.forEach((ch, i) => {
        const p = pins[i], rot = [-1.5, 2, -2.5, 1.5, -1][i];
        h += '<div class="shot' + (i === 0 && /피해자|victim/i.test(ch.epithet) ? " victim" : "") + '" style="left:' + p[0] + "%;top:" + p[1] + "%;transform:rotate(" + rot + 'deg)"><div class="img">' + phc(ch, "pimg") + (i === 0 && /피해자|victim/i.test(ch.epithet) ? '<svg class="x" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M10 10L90 90M90 10L10 90" stroke="#c8261b" stroke-width="5" stroke-linecap="round"/></svg>' : "") + '</div><div class="nm">' + e(ch.name) + "<small>" + e(ch.epithet || "") + '</small></div></div><span class="pin" style="left:' + (p[0] + 12.5) + "%;top:" + (p[1] + 1.2) + '%"></span>';
        if (ch.rumor) h += '<span class="tape" style="left:' + Math.max(0, p[0] - 2) + "%;top:" + Math.max(0, p[1] - 6) + "%;transform:rotate(" + (i % 2 ? 3 : -4) + 'deg)">' + e(ch.rumor) + "</span>";
      });
      if (c.question) h += '<div class="sticky" style="' + (chs.length <= 3 ? "left:40%;top:72%" : "left:70%;top:80%") + '"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 4C80 2 98 22 96 50 94 82 66 98 40 96 12 94 2 70 4 46 6 20 30 6 58 6"/></svg>' + L(c.question) + "</div>";
      h += "</div></section>";
      chs.forEach((ch) => { if (ch.desc || metaOf(ch)) h += ""; });
    }
    CUT("cctv", ["timeline"], h.length);
    if (TL.rows.length) {
      const SC = ['<rect width="160" height="100" fill="#3a434b"/><path d="M0 100L60 40h40l60 60z" fill="#2b3239"/><path d="M60 40V10h40v30" fill="#4a545d"/><rect x="66" y="16" width="28" height="22" fill="#6b7680"/>', '<rect width="160" height="100" fill="#323a42"/><path d="M0 100L70 30h20l70 70z" fill="#262c33"/><path d="M80 44c-3 0-5 2-5 5s1 4 2 5c-4 1-7 3-7 8v4h20v-4c0-5-3-7-7-8 1-1 2-3 2-5s-2-5-5-5z" fill="#0b0d10"/>', '<rect width="160" height="100" fill="#2b3239"/><rect x="20" y="18" width="120" height="70" fill="#3f4a53"/><rect x="20" y="60" width="120" height="28" fill="#566370"/><circle cx="128" cy="28" r="7" fill="none" stroke="#9aa5b0" stroke-width="1.5"/>', '<rect width="160" height="100" fill="#1c2126"/><circle cx="60" cy="56" r="40" fill="#3a434b" opacity=".6"/>'];
      h += '<section><div class="lbl">' + e(TL.title || "CCTV 기록") + '</div><div class="cctv">' + TL.rows.map((r, i) => '<div class="cam"><div class="screen"><svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">' + SC[i % 4] + '</svg><span class="ts">CAM 0' + ((i % 4) + 1) + (r.time ? " · " + e(r.time) : "") + '</span><span class="rec">REC</span></div><div class="cap"><b>' + e(r.time || "") + "</b>" + e(r.text) + "</div></div>").join("") + "</div></section>";
    }
    CUT("bags", ["rules"], h.length);
    const ev = allRules();
    if (ev.length) h += '<section><div class="lbl">' + e(((c.rules || [])[0] || {}).title || "증거물") + '</div><div class="bags">' + ev.map((x, i) => '<div class="bag"><span class="tag">EVIDENCE #' + (i + 1) + "</span><br>" + e(x) + "</div>").join("") + "</div></section>";
    CUT("files", ["secrets"], h.length);
    const files = c.characters.filter((ch) => ch.secret).map((ch) => ({ t: ch.name + " 진술서", s: ch.epithet || "", pre: ch.desc || "", text: ch.secret })).concat((c.secrets || []).map((s) => ({ t: s.title || "비공개 기록", s: "", pre: "", text: s.text })));
    if (files.length) h += '<section><div class="lbl">진술서</div><div class="files">' + files.map((f) => '<details class="file"><summary><div class="t">' + e(f.t) + (f.s ? "<small>" + e(f.s) + "</small>" : "") + '</div><span class="stamp">CLASSIFIED</span></summary><div class="body">' + (f.pre ? e(f.pre) + " " : "") + '<span class="redact">' + L(f.text) + "</span></div></details>").join("") + '</div><div class="hint">▸ 진술서를 누르면 지운 줄이 벗겨져요</div></section>';
    CUT("mx", ["images","ranks","chat","timetable","relations","notices"], h.length);
    const m = misc(["sections", "rules", "timeline", "secrets", "question", "start"]);
    if (m) h += '<section class="mx">' + m + "</section>";
    CUT("end", ["start"], h.length);
    if (c.start || (!chs.length && c.question)) h += '<p class="end">' + L(c.start || "") + (!chs.length && c.question ? '<span class="hand">' + L(c.question) + "</span>" : "") + "</p>";
    CUT(null, [], h.length);
    h = reorderCuts(h);
    app.innerHTML = h;
  }
  STAGES.push({
    id: "mystery-stage", kind: "stage", name: "수사 상황판", genre: "추리 · 연출", author: "제타 스테이지",
    desc: "용의자 사진을 빨간 실로 이은 상황판, CCTV 프레임 타임라인, 증거물 봉투, 검은 줄로 지운 진술서",
    names: { title: "사건명", hook: "첫 문장", character: "용의자 사진", timeline: "CCTV 기록", rules: "증거물", secret: "비공개 기록", question: "포스트잇 메모", text: "사건 개요", start: "마지막 문장" },
    fields: { "title.sub": "사건 번호 (예: CASE NO. 2026-1147)", "character.rumor": "사진 위 테이프 메모", "character.secret": "진술서의 지운 줄 (눌러야 보여요)", "character.epithet": "역할 (피해자라고 쓰면 X 표시)" },
    sample: STORY.mystery,
    html: withFont("Noto+Serif+KR:wght@400;700;900&family=Noto+Sans+KR:wght@400;500;700&family=Nanum+Pen+Script&family=JetBrains+Mono:wght@400;600", head(`
:root{--red:#d92d20;--paper:#f2efe8;--mono:"JetBrains Mono",ui-monospace,monospace;--hand:"Nanum Pen Script",cursive;--serif:"Noto Serif KR",serif;--sans:"Noto Sans KR",sans-serif;
 --noise:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
*{box-sizing:border-box}
#app{position:relative;width:100%;max-width:640px;overflow:hidden;border-radius:4px;box-shadow:0 30px 80px rgba(0,0,0,.8);
 background:radial-gradient(70% 30% at 50% 22%,rgba(255,236,200,.07),transparent 70%),radial-gradient(90% 35% at 50% 62%,rgba(255,236,200,.05),transparent 70%),linear-gradient(#10141a,#141922 40%,#11151c 75%,#0c0f14)}
#app::before{content:"";position:absolute;inset:0;background:var(--noise);opacity:.25;mix-blend-mode:overlay;pointer-events:none}
:where(#app)>*{position:relative}
/* title */
.head{padding:88px 36px 56px;text-align:center}
.no{font:500 12px/1 var(--mono);letter-spacing:.18em;color:#8a94a3}
h1{margin:18px 0 0;font:900 36px/1.3 var(--serif);color:#f2f4f7;letter-spacing:.02em}
.head .hook{margin:30px auto 0;max-width:420px;font:400 15.5px/2 var(--serif);color:#c3cad4}
.head .q{margin:20px 0 0;font:700 16.5px/1.7 var(--serif);color:#fff}
.head .bar{width:44px;height:2px;margin:40px auto 0;background:var(--red)}
.lbl{display:flex;align-items:center;gap:10px;margin:0 26px 16px;font:600 12px/1 var(--mono);letter-spacing:.16em;color:#7d8796}
.lbl::after{content:"";flex:1;height:1px;background:#2a313c}
/* board */
.board{container-type:inline-size;position:relative;margin:0 18px;aspect-ratio:600/560;border-radius:3px;
 background:radial-gradient(60% 50% at 50% 45%,rgba(255,230,190,.10),transparent 75%),linear-gradient(#1b212b,#161b24);
 box-shadow:inset 0 0 0 1px #2a313c,inset 0 0 60px rgba(0,0,0,.6),0 20px 40px rgba(0,0,0,.5)}
.board svg.strings{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.strings path{fill:none;stroke:#c8261b;stroke-width:2;filter:drop-shadow(0 2px 1px rgba(0,0,0,.6));stroke-dasharray:900;stroke-dashoffset:900;animation:draw 1.8s .4s ease forwards}
@keyframes draw{to{stroke-dashoffset:0}}
.pin{position:absolute;width:3cqw;height:3cqw;margin:-1.5cqw 0 0 -1.5cqw;border-radius:50%;z-index:3;background:radial-gradient(circle at 35% 30%,#ff8a80,#c8261b 55%,#6e0f0a);box-shadow:0 2px 3px rgba(0,0,0,.6)}
.shot{position:absolute;z-index:2;width:25cqw;padding:1.4cqw 1.4cqw 0;background:var(--paper);box-shadow:0 8px 16px rgba(0,0,0,.55);color:#1d2128}
.shot .img{position:relative;aspect-ratio:4/5;overflow:hidden;background:repeating-linear-gradient(#cfd3d8 0 1px,transparent 1px 3.2cqw),linear-gradient(#b9bfc7,#9aa1ab)}
.shot .img::before{content:"180\\A 170\\A 160\\A 150";white-space:pre;position:absolute;left:.8cqw;top:.6cqw;font:500 1.6cqw/3.2cqw var(--mono);color:#59606b}
.shot .img svg{position:absolute;left:50%;bottom:0;width:86%;transform:translateX(-50%)}
.shot .nm{padding:1cqw 0 1.4cqw;text-align:center;font:700 2.6cqw/1.3 var(--sans)}
.shot .nm small{display:block;font:500 1.9cqw/1.4 var(--mono);color:#6b7280}
.tape{position:absolute;z-index:4;padding:.8cqw 1.8cqw;background:rgba(240,226,170,.88);color:#2a2418;font:400 3.4cqw/1.1 var(--hand);box-shadow:0 2px 4px rgba(0,0,0,.35);white-space:nowrap}
.victim .img{background:linear-gradient(#2a2f37,#1a1e24)}
.victim .img::before{content:none}
.victim .img::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0 1px,transparent 1px 3px)}
.x{position:absolute;inset:8% 8% 24%;z-index:3;pointer-events:none}
.sticky{position:absolute;z-index:4;width:26cqw;padding:2cqw 2cqw 2.4cqw;background:#ffe27a;color:#2a2418;font:400 3.8cqw/1.25 var(--hand);box-shadow:0 8px 14px rgba(0,0,0,.5);transform:rotate(3deg)}
.sticky svg{position:absolute;inset:-14% -12%;width:124%;height:128%;overflow:visible;pointer-events:none}
.sticky svg path{fill:none;stroke:var(--red);stroke-width:2.2;stroke-linecap:round}
/* cctv */
.cctv{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 18px}
.cam{position:relative}
.screen{position:relative;aspect-ratio:16/10;overflow:hidden;border-radius:2px;background:#20262b;box-shadow:inset 0 0 0 1px #2e363f,0 10px 20px rgba(0,0,0,.5);filter:grayscale(1) contrast(1.05)}
.screen svg{position:absolute;inset:0;width:100%;height:100%}
.screen::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 3px),radial-gradient(120% 90% at 50% 50%,transparent 55%,rgba(0,0,0,.6));animation:flick 5s steps(1) infinite}
@keyframes flick{0%,96%{opacity:1}97%{opacity:.6}98%{opacity:1}}
.ts{position:absolute;left:8px;top:6px;z-index:2;font:600 10.5px/1.3 var(--mono);color:#e9edf2;text-shadow:0 1px 2px #000}
.rec{position:absolute;right:8px;top:7px;z-index:2;display:flex;align-items:center;gap:4px;font:600 10px/1 var(--mono);color:#fff}
.rec::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--red);animation:blink 1.2s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.cap{margin-top:8px;font-size:13.5px;line-height:1.6;color:#c3cad4}
.cap b{display:block;font:600 11px/1.4 var(--mono);color:#7d8796;letter-spacing:.06em}
.cam.key .screen{box-shadow:inset 0 0 0 2px var(--red),0 10px 20px rgba(0,0,0,.5)}
.cam.key .cap b{color:#ff6b5e}
/* evidence */
.bags{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:0 18px}
.bag{position:relative;padding:12px 12px 14px;border-radius:3px;color:#dfe4ea;font-size:13.5px;line-height:1.65;
 background:linear-gradient(135deg,rgba(255,255,255,.10),rgba(255,255,255,.03) 40%,rgba(255,255,255,.08) 70%,rgba(255,255,255,.02));
 box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 10px 18px rgba(0,0,0,.4)}
.bag::before{content:"";position:absolute;left:0;right:0;top:0;height:7px;border-radius:3px 3px 0 0;background:linear-gradient(#c8261b,#9a1c14)}
.bag .tag{display:inline-block;margin:6px 0 8px;padding:2px 8px;font:600 10.5px/1.5 var(--mono);color:#1d2128;background:#f2efe8}
/* statements */
.files{display:grid;gap:12px;margin:0 18px}
.file{background:var(--paper);color:#1d2128;border-radius:2px;box-shadow:0 10px 20px rgba(0,0,0,.45)}
.file summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:14px 16px}
.file summary::-webkit-details-marker{display:none}
.file .t{font:700 14.5px/1.4 var(--sans)}
.file .t small{display:block;font:500 11px/1.5 var(--mono);color:#6b7280}
.file .stamp{font:700 11px/1 var(--mono);letter-spacing:.12em;color:var(--red);border:2px solid var(--red);padding:5px 8px;transform:rotate(-4deg)}
.file .body{padding:0 16px 16px;font:400 14.5px/1.9 var(--serif)}
.redact{position:relative;display:inline}
.redact::after{content:"";position:absolute;left:-2px;right:-2px;top:.15em;bottom:.05em;background:#111;transition:transform .6s ease;transform-origin:right}
.file[open] .redact::after{transform:scaleX(0)}
.file:not([open]) .body{display:block;max-height:62px;overflow:hidden;-webkit-mask:linear-gradient(#000 40%,transparent)}
.hint{margin:10px 18px 0;font:500 12px/1 var(--mono);color:#7d8796}
.end{margin:56px 26px 0;padding-bottom:80px;text-align:center;font:400 16px/1.9 var(--serif);color:#e9edf2}
.end .hand{display:inline-block;margin-top:6px;font:400 26px/1.2 var(--hand);color:#ff6b5e}
section{margin-top:52px}
@media (max-width:480px){
 .head{padding:68px 22px 44px} h1{font-size:29px}
 .board,.cctv,.bags,.files{margin-left:12px;margin-right:12px}
 .bags{grid-template-columns:1fr}
 .ts{font-size:9px}.cap{font-size:12.5px}
 .lbl{margin-left:14px;margin-right:14px}
}

#app{max-width:none;box-shadow:none}
.m-box{margin:14px 0;padding:14px 16px;border:1px solid rgba(128,128,128,.3);border-radius:6px}.m-h{font-weight:700;margin-bottom:6px}.m-box ul{margin:0;padding-left:18px}.m-img{display:block;width:100%;border-radius:6px;margin:14px 0}
.brief{margin:0 26px;font:400 15px/1.9 var(--serif);color:#c3cad4}.mx{margin:40px 26px 0}.file .t small{display:block}
`) + run(renderMystery) + tail),
  });

  // ---------------------------------------------------------------- 대학: 휴대폰 화면
  function renderCampus() {
    let h = '<header class="head"><div class="k">' + e(c.sub || "CAMPUS") + "</div><h1>" + e(c.title) + "</h1>";
    const hl = hookLines();
    if (hl.length) h += '<p class="hook">' + hl.map(e).join("<br>") + "</p>";
    if (H.quote) h += '<p class="q">“' + e(H.quote) + "”</p>";
    h += "</header>";
    const post = c.sections[0];
    const t = (CH.rows[CH.rows.length - 1] || {}).time || "23:12";
    const notis = [];
    if ((c.secrets || []).length) notis.push(["C", "캠퍼스톡", "방금", c.secrets[0].title || "익명", "쪽지가 도착했어요."]);
    if (post) notis.push(["C", "핫게시판", "3분 전", "“" + (post.title || "새 글") + "”", "공감 " + (CH.rows.length * 32 + 1) + "개, 댓글 " + CH.rows.length + "개가 달렸어요."]);
    if (CH.rows.length) { const r = CH.rows[CH.rows.length - 1]; notis.push(["T", CH.title || "메시지", r.time || "", r.name, r.text]); }
    h += '<div class="phone"><div class="scr"><div class="island"></div><div class="lock"><div class="status"><span>' + e(t) + '</span><span>5G <i></i></span></div><div class="d">오늘</div><div class="t">' + e(t) + "</div>" +
      notis.map((n) => '<div class="noti"><div class="a"><b' + (n[0] === "T" ? ' style="background:#7dd3c0"' : "") + ">" + n[0] + "</b>" + e(n[1]) + "<span>" + e(n[2]) + '</span></div><div class="m"><strong>' + e(n[3]) + "</strong>" + e(n[4]) + "</div></div>").join("") + '<div class="swipe"></div></div><div class="appv"><div class="bar"><b>핫게시판</b><span>' + e(c.sub || "") + "</span></div>";
    CUT("notice", ["rules"], h.length);
    (c.rules || []).forEach((r) => { h += '<div class="notice"><b>공지</b>' + e(r.title || "이용 안내") + "<ul>" + r.items.map((x) => "<li>" + e(x) + "</li>").join("") + "</ul></div>"; });
    CUT("posts", ["sections","chat"], h.length);
    c.sections.forEach((s, i) => {
      h += '<article class="post"><div class="who"><i></i>익명 · ' + (i ? "1시간 전" : "3분 전") + (i ? "" : "<em>HOT</em>") + "</div><h3>" + e(s.title || "제목 없음") + "</h3><p>" + L(s.text) + "</p>";
      if (i === 0) {
        h += imgs[0] ? pic(imgs[0].url, "pimg2") : '<div class="pic">' + (c.characters[1] ? SILH(c.characters[1]) : SILH({ info: [] })) + "<span>사진 1</span></div>";
        h += '<div class="react"><span class="l">♥ 공감 <span class="cnt">' + (CH.rows.length * 32 + 1) + '</span></span><span class="c">댓글 ' + CH.rows.length + "</span></div>";
        if (CH.rows.length) h += '<div class="cm">' + CH.rows.map((r) => '<div class="c1' + (/글쓴이/.test(r.name) ? " re" : "") + '"><b class="' + (/글쓴이/.test(r.name) ? "w" : "") + '">' + e(r.name) + "</b> " + e(r.text) + "<small>" + e(r.time) + "</small></div>").join("") + "</div>";
      }
      h += "</article>";
    });
    if (!post && CH.rows.length) h += '<article class="post"><h3>' + e(CH.title || "대화") + '</h3><div class="cm">' + CH.rows.map((r) => '<div class="c1"><b>' + e(r.name) + "</b> " + e(r.text) + "<small>" + e(r.time) + "</small></div>").join("") + "</div></article>";
    CUT("tt", ["timetable"], h.length);
    if (TT.rows.length) {
      const DAYS = ["월", "화", "수", "목", "금"].concat(TT.rows.some((r) => /[토일]/.test(r.day)) ? ["토", "일"] : []);
      const times = [...new Set(TT.rows.map((r) => r.time || "-"))].sort();
      const hot = TT.rows.findIndex((r) => r.note);
      const cols = ["a", "b", "d"];
      h += '<div class="wg"><h4>' + e(TT.title || "시간표") + '</h4><div class="tt" style="grid-template-columns:30px repeat(' + DAYS.length + ',1fr)"><span></span>' + DAYS.map((d) => '<span class="h">' + d + "</span>").join("");
      times.forEach((tm) => {
        h += '<span class="r">' + e(tm.split(":")[0]) + "</span>";
        DAYS.forEach((d) => { const i = TT.rows.findIndex((r) => r.day === d && (r.time || "-") === tm); h += i < 0 ? '<div class="e"></div>' : '<div class="c ' + (i === hot ? "hot" : cols[i % 3]) + '">' + e(TT.rows[i].name) + (TT.rows[i].note ? "<small>" + e(TT.rows[i].note) + "</small>" : "") + "</div>"; });
      });
      h += "</div></div>";
    }
    CUT("ids", ["characters"], h.length);
    if (c.characters.length) {
      h += '<div class="ids">' + c.characters.map((ch) => '<div class="flip"' + (ch.secret ? " data-flip" : "") + '><div class="card"><div class="front"><div class="ph">' + phc(ch, "pimg") + '</div><div><div class="u">STUDENT ID</div><div class="n">' + e(ch.name) + "</div>" + (ch.epithet ? '<div class="dp">' + e(ch.epithet) + "</div>" : "") + (ch.desc ? '<div class="ds">' + L(ch.desc) + "</div>" : "") + (ch.rumor ? '<div class="ds">“' + e(ch.rumor) + "”</div>" : "") + '</div><span class="qr"></span></div>' + (ch.secret ? '<div class="back"><b>학생증 뒷면</b><p>' + L(ch.secret) + "</p></div>" : "") + "</div></div>").join("") + (c.characters.some((ch) => ch.secret) ? '<div class="tap">학생증을 누르면 뒷면이 보여요</div>' : "") + "</div>";
    }
    CUT("mx", ["images","ranks","timeline","relations","notices","start"], h.length);
    const m = misc(["sections", "rules", "chat", "timetable", "secrets", "images", "question"]);
    if (m) h += '<div class="mx">' + m + "</div>";
    CUT("dm", ["secrets"], h.length);
    (c.secrets || []).forEach((s) => { h += '<details class="dm"><summary><i>?</i><div><b>' + e(s.title || "익명") + "</b><small>쪽지가 도착했어요</small></div><em>1</em></summary><div class=\"bub\">" + L(s.text) + "</div></details>"; });
    CUT(null, [], h.length);
    h = reorderCuts(h);
    h += '<div class="home"></div></div></div></div>';
    if (c.question) h += '<p class="end">' + L(c.question) + "</p>";
    app.innerHTML = h;
    app.querySelectorAll("[data-flip]").forEach((f) => f.addEventListener("click", () => f.classList.toggle("on")));
    const cnt = app.querySelector(".cnt");
    if (cnt && !reduce) { const to = +cnt.textContent; let n = 0; const tm = setInterval(() => { n = Math.min(to, n + Math.ceil(to / 30)); cnt.textContent = n; if (n >= to) clearInterval(tm); }, 30); }
  }
  STAGES.push({
    id: "campus-stage", kind: "stage", name: "내 폰 화면", genre: "대학 · 연출", author: "제타 스테이지",
    desc: "잠금화면 알림에서 시작해 익명 게시판 글과 댓글, 시간표 위젯, 모바일 학생증, 쪽지까지 휴대폰 안에서",
    names: { title: "제목", hook: "첫 문장", text: "게시글", chat: "댓글", rules: "게시판 공지", timetable: "시간표 위젯", character: "학생증", secret: "익명 쪽지", question: "마지막 한 줄" },
    fields: { "title.sub": "제목 위 작은 글씨 (예: 한빛대학교)", "chat.rows": "한 줄에 하나: 시간 이름: 댓글 (이름에 글쓴이를 넣으면 글쓴이 댓글로 보여요)", "timetable.rows": "한 줄에 하나: 요일 시간 수업 · 메모 (메모가 있는 첫 수업이 빛나요)", "character.secret": "학생증 뒷면 (눌러야 보여요)" },
    sample: STORY.campus,
    html: withFont("Noto+Sans+KR:wght@300;400;500;700;900&family=Noto+Serif+KR:wght@400;700", head(`
:root{--pink:#ff5c8a;--ink:#1c1b22;--sub:#8a8796;--sans:"Noto Sans KR",system-ui,sans-serif}
*{box-sizing:border-box}
#app{position:relative;width:100%;max-width:640px;overflow:hidden;border-radius:4px;padding-bottom:70px;
 background:radial-gradient(60% 25% at 50% 4%,rgba(255,150,190,.18),transparent 70%),radial-gradient(80% 30% at 20% 45%,rgba(140,110,255,.16),transparent 70%),radial-gradient(70% 30% at 85% 80%,rgba(255,110,160,.14),transparent 70%),linear-gradient(#141027,#1b1533 40%,#1e1530 70%,#120e1f)}
.petal{position:absolute;width:10px;height:8px;border-radius:80% 0 80% 0;background:#ffc2d6;opacity:.55;animation:fall linear infinite}
@keyframes fall{from{transform:translateY(-40px) rotate(0)}to{transform:translateY(900px) rotate(540deg)}}
.head{position:relative;padding:84px 34px 48px;text-align:center}
.head .k{font:500 12px/1 var(--sans);letter-spacing:.24em;color:#c7b8e8}
.head h1{margin:16px 0 0;font:900 34px/1.3 var(--sans);color:#fff;letter-spacing:-.01em}
.head .hook{margin:26px auto 0;max-width:420px;font:400 15.5px/2 var(--sans);color:#d6cfe6}
.head .q{margin:18px 0 0;font:700 16.5px/1.7 var(--sans);color:#ffb3c9}
/* phone */
.phone{position:relative;width:360px;max-width:calc(100% - 28px);margin:0 auto;border-radius:46px;padding:12px;background:linear-gradient(145deg,#3a3646,#17151d 40%,#2a2733);box-shadow:0 0 0 1px #4a4558,0 40px 80px rgba(0,0,0,.6),inset 0 0 0 2px #0c0b10}
.scr{position:relative;border-radius:36px;overflow:hidden;background:#0f0d16}
.island{position:absolute;left:50%;top:10px;width:96px;height:28px;margin-left:-48px;border-radius:20px;background:#000;z-index:5}
.status{position:relative;z-index:4;display:flex;justify-content:space-between;padding:14px 26px 0;font:600 13px/1 var(--sans);color:#fff}
.status i{display:inline-block;width:22px;height:11px;border:1.5px solid #fff;border-radius:3px;position:relative;margin-left:6px;vertical-align:-1px}
.status i::after{content:"";position:absolute;inset:1.5px 5px 1.5px 1.5px;background:#fff;border-radius:1px}
/* lock */
.lock{position:relative;padding:38px 14px 22px;text-align:center;
 background:radial-gradient(80% 50% at 70% 20%,rgba(255,140,180,.55),transparent 70%),radial-gradient(70% 60% at 20% 80%,rgba(120,90,255,.5),transparent 70%),linear-gradient(#2a1d4a,#4a2a5c 60%,#2d1d40)}
.lock .d{font:500 14px/1 var(--sans);color:rgba(255,255,255,.85)}
.lock .t{margin-top:4px;font:300 76px/1 var(--sans);color:#fff;letter-spacing:-.02em}
.noti{margin-top:12px;text-align:left;padding:11px 13px;border-radius:18px;background:rgba(255,255,255,.18);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.15);animation:pop .6s both}
.noti:nth-of-type(1){margin-top:34px;animation-delay:.4s}.noti:nth-of-type(2){animation-delay:.8s}.noti:nth-of-type(3){animation-delay:1.2s}
@keyframes pop{from{opacity:0;transform:translateY(-10px) scale(.97)}}
.noti .a{display:flex;align-items:center;gap:7px;font:500 12px/1 var(--sans);color:rgba(255,255,255,.75)}
.noti .a b{width:20px;height:20px;border-radius:6px;background:var(--pink);display:grid;place-items:center;font:900 10px/1 var(--sans);color:#fff}
.noti .a span{margin-left:auto}
.noti .m{margin-top:6px;font:500 14px/1.45 var(--sans)}
.noti .m strong{display:block;font-weight:700}
.swipe{margin:22px auto 0;width:120px;height:5px;border-radius:3px;background:rgba(255,255,255,.7)}
/* app */
.app{background:#f7f6fa;color:var(--ink)}
.bar{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 12px;background:#fff;border-bottom:1px solid #eceaf1}
.bar b{font:900 17px/1 var(--sans)}
.bar span{font:500 12px/1 var(--sans);color:var(--sub)}
.notice{margin:12px 12px 0;padding:12px 14px;border-radius:14px;background:#fff;font-size:13px;line-height:1.7;color:#4a4752}
.notice b{display:inline-block;margin-right:6px;padding:1px 7px;border-radius:6px;background:#efeaff;color:#6b4dd8;font:700 11px/1.6 var(--sans)}
.notice ul{margin:6px 0 0;padding-left:16px}
.post{margin:12px;padding:16px;border-radius:16px;background:#fff;box-shadow:0 2px 10px rgba(30,20,60,.05)}
.post .who{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--sub)}
.post .who i{width:26px;height:26px;border-radius:8px;background:#e9e6f0}
.post .who em{font-style:normal;margin-left:auto;padding:2px 8px;border-radius:10px;background:#ffe6ee;color:#e0336a;font-weight:700}
.post h3{margin:10px 0 6px;font:700 16px/1.4 var(--sans)}
.post p{margin:0;font-size:14px;line-height:1.75;color:#3a3742}
.pic{position:relative;margin-top:12px;aspect-ratio:4/3;border-radius:12px;overflow:hidden;background:linear-gradient(#b7b0c6,#8f88a3)}
.pic::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.18) 0 2px,transparent 2px 40px),linear-gradient(transparent 60%,rgba(0,0,0,.25))}
.pic svg{position:absolute;left:50%;bottom:0;width:46%;transform:translateX(-50%);filter:blur(1.2px)}
.pic span{position:absolute;left:10px;bottom:8px;font:500 11px/1 var(--sans);color:#fff;opacity:.9}
.react{display:flex;gap:14px;margin-top:12px;font:700 13px/1 var(--sans)}
.react .l{color:#e0336a}.react .c{color:#3fa3ff}
.cm{border-top:1px solid #f0eef4;margin-top:14px;padding-top:4px}
.c1{padding:10px 0;border-bottom:1px solid #f4f2f7;font-size:13.5px;line-height:1.6}
.c1 b{font-size:12.5px}.c1 b.w{color:#e0336a}
.c1 small{display:block;color:var(--sub);font-size:11px}
.c1.re{padding-left:18px;position:relative}.c1.re::before{content:"ㄴ";position:absolute;left:2px;color:var(--sub)}
/* widget */
.wg{margin:12px;padding:14px;border-radius:18px;background:#fff}
.wg h4{margin:0 0 10px;font:700 13px/1 var(--sans);display:flex;justify-content:space-between}
.wg h4 span{color:var(--sub);font-weight:500}
.tt{display:grid;grid-template-columns:26px repeat(5,1fr);gap:3px;font-size:10.5px}
.tt .h{text-align:center;color:var(--sub);font-weight:500}
.tt .r{color:var(--sub);text-align:right;padding-right:3px}
.tt .c{min-height:34px;border-radius:7px;padding:4px 4px;font-weight:700;font-size:9.5px;line-height:1.3;color:#fff;word-break:keep-all}
.tt .e{background:#f4f2f7}
.c.a{background:#a78bfa}.c.b{background:#7dd3c0}.c.d{background:#fbbf6a}
.c.hot{background:var(--pink);box-shadow:0 0 0 2px #fff,0 0 0 4px rgba(255,92,138,.45),0 0 16px rgba(255,92,138,.6);animation:hot 2.2s ease-in-out infinite}
@keyframes hot{50%{box-shadow:0 0 0 2px #fff,0 0 0 4px rgba(255,92,138,.25),0 0 4px rgba(255,92,138,.2)}}
.tt .c small{display:block;font-weight:500;opacity:.9}
/* student id */
.ids{display:grid;gap:12px;margin:12px}
.flip{perspective:1000px;cursor:pointer}
.card{position:relative;transition:transform .8s cubic-bezier(.4,.1,.2,1);transform-style:preserve-3d}
.flip.on .card{transform:rotateY(180deg)}
.front,.back{backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:18px}
.front{position:relative;display:grid;grid-template-columns:84px 1fr;gap:14px;padding:14px 52px 14px 14px;overflow:hidden;color:#fff;
 background:linear-gradient(135deg,#2c2350,#4b2f6e 55%,#7a3a6a)}
.front::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.28) 45%,rgba(160,220,255,.22) 52%,transparent 65%);background-size:250% 100%;animation:holo 4.5s ease-in-out infinite;pointer-events:none}
@keyframes holo{0%{background-position:120% 0}60%,100%{background-position:-120% 0}}
.front .ph{position:relative;aspect-ratio:3/4;border-radius:10px;overflow:hidden;background:#d9d3e6}
.front .ph svg{position:absolute;left:50%;bottom:0;width:92%;transform:translateX(-50%)}
.front .u{font:500 10.5px/1 var(--sans);letter-spacing:.12em;opacity:.75}
.front .n{margin-top:6px;font:900 19px/1.2 var(--sans)}
.front .dp{margin-top:3px;font-size:12px;opacity:.85}
.front .ds{margin-top:8px;font-size:12.5px;line-height:1.6;opacity:.92}
.front .qr{position:absolute;right:12px;bottom:12px;width:34px;height:34px;border-radius:5px;background:
 conic-gradient(#fff 25%,transparent 0 50%,#fff 0 75%,transparent 0) 0 0/8px 8px,#2c2350;opacity:.8}
.front .me{position:absolute;right:12px;top:12px;padding:2px 8px;border-radius:10px;background:rgba(255,255,255,.2);font:700 10.5px/1.6 var(--sans)}
.back{position:absolute;inset:0;transform:rotateY(180deg);padding:16px;color:#2c2350;background:linear-gradient(135deg,#f6f1ff,#ffe9f1)}
.back b{display:block;font:700 12px/1 var(--sans);color:#a0469a;margin-bottom:8px}
.back p{margin:0;font:400 13.5px/1.75 var(--sans)}
.tap{margin:4px 14px 0;text-align:center;font-size:11.5px;color:var(--sub)}
/* dm */
.dm{margin:12px}
.dm summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:14px;border-radius:16px;background:#fff}
.dm summary::-webkit-details-marker{display:none}
.dm summary i{width:36px;height:36px;border-radius:50%;background:#efeaff;display:grid;place-items:center;font-style:normal;font-weight:900;color:#6b4dd8}
.dm summary b{font-size:14px}.dm summary small{display:block;font-size:12px;color:var(--sub)}
.dm summary em{margin-left:auto;min-width:20px;height:20px;border-radius:10px;background:var(--pink);color:#fff;font:700 11px/20px var(--sans);text-align:center;font-style:normal}
.dm[open] summary em{display:none}
.bub{margin:10px 0 0 46px;padding:11px 14px;border-radius:4px 16px 16px 16px;background:#fff;font-size:14px;line-height:1.65;box-shadow:0 2px 8px rgba(30,20,60,.06);animation:pop .4s both}
.home{height:28px;display:grid;place-items:center;background:#f7f6fa}.home::after{content:"";width:120px;height:5px;border-radius:3px;background:#1c1b22}
.end{margin:44px 24px 0;text-align:center;font:400 15.5px/1.9 "Noto Serif KR",serif;color:#e9e2f5}
@media (max-width:480px){.head{padding:64px 22px 38px}.head h1{font-size:28px}.lock .t{font-size:64px}}

#app{max-width:none;box-shadow:none}
.m-box{margin:14px 0;padding:14px 16px;border:1px solid rgba(128,128,128,.3);border-radius:6px}.m-h{font-weight:700;margin-bottom:6px}.m-box ul{margin:0;padding-left:18px}.m-img{display:block;width:100%;border-radius:6px;margin:14px 0}
`) + run(renderCampus) + tail),
  });

  // ---------------------------------------------------------------- 직장: 야근 중 업무 메신저
  function renderOffice() {
    CUT("head", ["head"], 0);
    let h = '<header class="head"><div class="k">' + e(c.sub || "OFFICE") + "</div><h1>" + e(c.title) + "</h1>";
    const hl = hookLines();
    if (hl.length) h += '<p class="hook">' + hl.map(e).join("<br>") + "</p>";
    if (H.quote) h += '<p class="q">“' + e(H.quote) + "”</p>";
    h += "</header>";
    const who = (n) => c.characters.find((ch) => n && (n.indexOf(ch.name) >= 0 || ch.name.indexOf(n) >= 0));
    const av = (n) => { const ch = who(n); return '<div class="av">' + (ch ? phc(ch, "pimg") : '<div class="pimg sil">' + SILH({ info: [] }) + "</div>") + "</div>"; };
    CUT("win", ["chat","sections","rules"], h.length);
    if (CH.rows.length || c.sections.length) {
      const last = CH.rows[CH.rows.length - 1] || {};
      const typer = CH.rows.length ? CH.rows.slice().reverse().find((r) => r.name !== (c.characters[c.characters.length - 1] || {}).name) || last : null;
      h += '<div class="win"><div class="chrome"><i></i><i></i><i></i><span><b>●</b> ' + e(last.time || "") + " · 야근 중</span></div><div class=\"body\"><aside class=\"side\"><div class=\"co\">" + e(c.sub || "회사") + '</div><div class="g">채널</div><a class="on">' + e(CH.title || "# 팀") + '</a><div class="g">메시지</div>' + c.characters.map((ch, i) => '<a class="dm"><span class="dot' + (i < 2 ? "" : " off") + '"></span>' + e(ch.name) + "</a>").join("") + '</aside><section class="main"><div class="ch"><b>' + e(CH.title || "# 팀") + "</b><span>멤버 " + Math.max(c.characters.length, 2) + "명</span></div>";
      c.sections.forEach((s) => { h += '<div class="pin"><small>' + e(s.title || "고정된 메시지") + "</small>" + L(s.text) + "</div>"; });
      h += '<div class="msgs">';
      CH.rows.forEach((r, i) => {
        h += '<div class="m">' + av(r.name) + '<div><div class="n">' + e(r.name) + (who(r.name) && who(r.name).epithet ? "<em>" + e(who(r.name).epithet.split("·").pop().trim()) + "</em>" : "") + "<span>" + e(r.time) + "</span></div><p>" + e(r.text) + "</p>" + (i === 0 && allRules().length ? '<div class="file"><i>PDF</i><div><b>' + e(((c.rules || [])[0] || {}).title || "안내") + ".pdf</b>" + allRules().map((x) => "· " + e(x)).join("<br>") + "</div></div>" : "") + "</div></div>";
      });
      h += "</div>" + (typer ? '<div class="typing"><span><i></i><i></i><i></i></span>' + e(typer.name) + " 님이 입력 중…</div>" : "") + '<div class="input">' + e(CH.title || "") + "에 메시지 보내기</div></section></div></div>";
    }
    CUT("badges", ["characters"], h.length);
    if (c.characters.length) {
      h += '<div class="lbl">사원증</div><div class="badges">' + c.characters.map((ch) => '<div class="lan"><svg class="strap" viewBox="0 0 120 70"><path d="M8 0L54 66h12L112 0h-16L60 52 24 0z" fill="#1f6f68"/></svg><span class="clip"></span><div class="flip"' + (ch.secret ? " data-flip" : "") + '><div class="card"><div class="fr"><div class="logo">' + e((c.sub && c.sub.length < 14 ? c.sub : "ID CARD").toUpperCase()) + '</div><div class="ph">' + phc(ch, "pimg") + '</div><div class="n">' + e(ch.name) + "</div>" + (ch.epithet ? '<div class="r">' + e(ch.epithet) + "</div>" : "") + '<div class="bc"></div></div>' + (ch.secret ? '<div class="bk"><b>인사 기록 · 대외비</b><p>' + L(ch.secret) + "</p></div>" : "") + "</div></div>" + (ch.desc ? '<p class="desc">' + L(ch.desc) + "</p>" : "") + (ch.rumor ? '<p class="desc">“' + e(ch.rumor) + "”</p>" : "") + "</div>").join("") + "</div>" + (c.characters.some((ch) => ch.secret) ? '<div class="tap">사원증을 누르면 뒷면이 보여요</div>' : "");
    }
    CUT("team", ["ranks","timeline"], h.length);
    const rank = (c.ranks || [])[0];
    if (rank || TL.rows.length) {
      h += '<div class="lbl">' + e((rank && rank.title) || "팀") + '</div><div class="row' + (rank && TL.rows.length ? "" : " solo") + '">';
      if (rank) h += '<div class="panel"><h4>조직도</h4><div class="org">' + rank.items.map((x, i) => '<div class="' + (x.mine ? "me" : "") + '"><span class="dot' + (x.mine || i === 1 ? "" : " off") + '"></span>' + e(x.note || x.label) + "<small>" + e(x.note ? x.label : "") + (x.mine ? " · 나" : "") + "</small></div>").join("") + "</div></div>";
      if (TL.rows.length) h += '<div class="panel"><h4>' + e(TL.title || "일정") + '</h4><div class="sched">' + TL.rows.map((r, i) => '<div class="' + (i === TL.rows.length - 1 ? "dd" : "") + '"><b>' + e(r.time) + "</b>" + e(r.text) + "</div>").join("") + "</div></div>";
      h += "</div>";
    }
    (c.ranks || []).slice(1).forEach(() => {});
    CUT("mx", ["images","timetable","relations","notices","start"], h.length);
    const m = misc(["sections", "rules", "chat", "ranks", "timeline", "secrets", "question"]);
    if (m) h += '<div class="mx">' + m + "</div>";
    CUT("rumor", ["secrets"], h.length);
    if ((c.secrets || []).length) h += '<div class="lbl">' + e(c.secrets[0].title || "소문") + "</div>" + c.secrets.map((s) => '<details class="rumor"><summary><span class="hint">눌러서 엿듣기</span><div class="t">' + e(s.title || "들은 이야기") + '</div><div class="blur">' + L(s.text) + "</div></summary></details>").join("");
    CUT("end", ["question"], h.length);
    if (c.question) h += '<p class="end">' + L(c.question) + "</p>";
    CUT(null, [], h.length);
    h = reorderCuts(h);
    app.innerHTML = h;
    app.querySelectorAll("[data-flip]").forEach((f) => f.addEventListener("click", () => f.classList.toggle("on")));
  }
  STAGES.push({
    id: "office-stage", kind: "stage", name: "야근 메신저", genre: "직장 · 연출", author: "제타 스테이지",
    desc: "밤의 업무 메신저와 입력 중 표시, 목걸이 사원증, 접속 표시가 있는 조직도, 흐리게 가린 탕비실 소문",
    names: { title: "제목", hook: "첫 문장", chat: "메신저 대화", text: "고정된 메시지", rules: "첨부 파일", character: "사원증", ranks: "조직도", timeline: "일정", secret: "탕비실 소문", question: "마지막 한 줄" },
    fields: { "title.sub": "회사 이름 (예: 오름)", "chat.rows": "한 줄에 하나: 시간 이름: 메시지 (이름이 인물 카드와 같으면 사진이 붙어요)", "character.secret": "사원증 뒷면 (눌러야 보여요)", "ranks.mine": "내 자리 (예: 신입)" },
    sample: STORY.office,
    html: withFont("Noto+Sans+KR:wght@400;500;700;900&family=Noto+Serif+KR:wght@400;700&family=JetBrains+Mono:wght@500", head(`
:root{--teal:#2ec4b6;--red:#ef4444;--sans:"Noto Sans KR",system-ui,sans-serif;--mono:"JetBrains Mono",monospace}
*{box-sizing:border-box}
#app{position:relative;width:100%;max-width:640px;overflow:hidden;border-radius:4px;padding-bottom:70px;
 background:radial-gradient(50% 20% at 80% 6%,rgba(46,196,182,.10),transparent 70%),radial-gradient(70% 25% at 20% 55%,rgba(80,120,200,.10),transparent 70%),linear-gradient(#0d1117,#111720 45%,#0f141c 80%,#0b0f14)}
#app::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.5;background:
 radial-gradient(1.5px 1.5px at 8% 12%,#ffd98a,transparent),radial-gradient(1.5px 1.5px at 14% 15%,#fff,transparent),radial-gradient(1.5px 1.5px at 88% 9%,#ffd98a,transparent),radial-gradient(1.5px 1.5px at 93% 14%,#9fd,transparent),radial-gradient(1.5px 1.5px at 72% 18%,#fff,transparent)}
:where(#app)>*{position:relative}
.head{padding:84px 34px 48px;text-align:center}
.head .k{font:500 12px/1 var(--mono);letter-spacing:.16em;color:#7b8494}
.head h1{margin:16px 0 0;font:900 33px/1.3 var(--sans);color:#f3f4f6}
.head .hook{margin:26px auto 0;max-width:420px;font:400 15.5px/2 var(--sans);color:#c4c9d2}
.head .q{margin:18px 0 0;font:700 16.5px/1.7 var(--sans);color:#7ee8dc}
/* window */
.win{margin:0 18px;border-radius:12px;overflow:hidden;background:#16191f;box-shadow:0 0 0 1px #262b33,0 30px 60px rgba(0,0,0,.6)}
.chrome{display:flex;align-items:center;gap:7px;padding:10px 14px;background:#1c2027;border-bottom:1px solid #262b33}
.chrome i{width:11px;height:11px;border-radius:50%;background:#3a3f48}.chrome i:nth-child(1){background:#ff5f57}.chrome i:nth-child(2){background:#febc2e}.chrome i:nth-child(3){background:#28c840}
.chrome span{margin-left:auto;font:500 11.5px/1 var(--mono);color:#7b8494}
.chrome span b{color:#fbbf24;font-weight:500}
.body{display:grid;grid-template-columns:150px 1fr}
.side{padding:14px 10px;background:#121418;border-right:1px solid #22262d;font-size:13px}
.side .co{padding:0 6px 12px;font:900 15px/1.2 var(--sans);color:#fff}
.side .co small{display:block;margin-top:4px;font:500 11px/1.3 var(--sans);color:var(--teal)}
.side .g{margin:10px 6px 4px;font:600 11px/1 var(--sans);color:#6b7280}
.side a{display:block;padding:4px 6px;border-radius:6px;color:#9ca3af;text-decoration:none}
.side a.on{background:#1f3a37;color:#fff}
.side a.dm{display:flex;align-items:center;gap:6px}
.dot{width:8px;height:8px;border-radius:50%;background:#22c55e;flex:none;box-shadow:0 0 0 2px #121418}
.dot.off{background:transparent;border:1.5px solid #6b7280}
.side a .badge{margin-left:auto;padding:0 6px;border-radius:8px;background:var(--red);color:#fff;font-size:10.5px;font-weight:700}
.main{display:flex;flex-direction:column;min-width:0}
.ch{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #22262d}
.ch b{font-size:14.5px;color:#fff}.ch span{font-size:11.5px;color:#7b8494}
.pin{margin:12px 14px 4px;padding:10px 12px;border-radius:8px;background:#1d2a29;border-left:3px solid var(--teal);font-size:13px;line-height:1.7;color:#d1d5db}
.pin small{display:block;font:600 11px/1.4 var(--sans);color:var(--teal)}
.msgs{padding:6px 14px 4px}
.m{display:grid;grid-template-columns:34px 1fr;gap:10px;padding:9px 0}
.av{position:relative;width:34px;height:34px;border-radius:8px;overflow:hidden;background:#2a3039}
.av svg{position:absolute;left:50%;bottom:0;width:94%;transform:translateX(-50%)}
.m .n{font-size:13.5px;font-weight:700;color:#fff}
.m .n span{margin-left:6px;font-size:11px;font-weight:500;color:#6b7280}
.m .n em{margin-left:6px;font-style:normal;font-size:11px;font-weight:500;color:#9ca3af}
.m p{margin:2px 0 0;font-size:14px;line-height:1.65;color:#d1d5db}
.file{display:flex;align-items:center;gap:10px;margin-top:6px;padding:10px 12px;border-radius:8px;background:#1d2128;border:1px solid #2a2f37}
.file i{width:30px;height:36px;border-radius:4px;background:#ef4444;display:grid;place-items:center;font:700 9px/1 var(--mono);font-style:normal;color:#fff}
.file div{font-size:12.5px;color:#d1d5db;line-height:1.6}
.file div b{display:block;color:#fff;font-size:13px}
.day{display:flex;align-items:center;gap:10px;margin:6px 0;font-size:11px;color:#6b7280}.day::before,.day::after{content:"";flex:1;height:1px;background:#262b33}
.typing{display:flex;align-items:center;gap:8px;padding:4px 14px 10px;font-size:12px;color:#9ca3af}
.typing span{display:inline-flex;gap:3px}
.typing span i{width:5px;height:5px;border-radius:50%;background:#9ca3af;animation:ty 1.2s infinite}
.typing span i:nth-child(2){animation-delay:.15s}.typing span i:nth-child(3){animation-delay:.3s}
@keyframes ty{0%,60%,100%{opacity:.25;transform:none}30%{opacity:1;transform:translateY(-3px)}}
.input{margin:0 14px 14px;padding:10px 12px;border-radius:8px;border:1px solid #2a2f37;font-size:13px;color:#6b7280}
/* lower row */
.lbl{display:flex;align-items:center;gap:10px;margin:52px 26px 16px;font:500 12px/1 var(--mono);letter-spacing:.12em;color:#7b8494}
.lbl::after{content:"";flex:1;height:1px;background:#262b33}
.badges{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin:0 30px}
.lan{position:relative;text-align:center;padding-top:70px}
.lan .strap{position:absolute;left:50%;top:0;width:120px;height:70px;margin-left:-60px}
.clip{position:absolute;left:50%;top:62px;width:26px;height:18px;margin-left:-13px;border-radius:4px;background:linear-gradient(#e5e7eb,#9ca3af);z-index:2}
.flip{position:relative;perspective:1000px;cursor:pointer;max-width:210px;margin:0 auto}
.card{position:relative;transition:transform .8s cubic-bezier(.4,.1,.2,1);transform-style:preserve-3d;animation:sway 6s ease-in-out infinite;transform-origin:50% -60px}
@keyframes sway{50%{transform:rotate(1.2deg)}}
.flip.on .card{transform:rotateY(180deg);animation:none}
.fr,.bk{backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:12px}
.fr{position:relative;overflow:hidden;padding:26px 16px 16px;background:#f8fafc;color:#111827;box-shadow:0 18px 30px rgba(0,0,0,.55)}
.fr::before{content:"";position:absolute;left:50%;top:9px;width:34px;height:6px;margin-left:-17px;border-radius:3px;background:#cbd5e1}
.fr::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.45) 48%,transparent 56%);background-size:260% 100%;animation:glint 5s ease-in-out infinite;pointer-events:none;mix-blend-mode:soft-light}
@keyframes glint{0%{background-position:130% 0}50%,100%{background-position:-130% 0}}
.fr .logo{font:900 12px/1 var(--sans);letter-spacing:.2em;color:#0f766e}
.fr .ph{position:relative;width:62%;margin:12px auto 0;aspect-ratio:3/4;border-radius:8px;overflow:hidden;background:#e2e8f0}
.fr .ph svg{position:absolute;left:50%;bottom:0;width:92%;transform:translateX(-50%)}
.fr .n{margin-top:12px;font:900 19px/1.2 var(--sans)}
.fr .r{margin-top:4px;font-size:12px;color:#475569}
.fr .bc{height:26px;margin:12px 8px 0;background:repeating-linear-gradient(90deg,#111 0 2px,transparent 2px 4px,#111 4px 5px,transparent 5px 8px,#111 8px 11px,transparent 11px 12px)}
.fr .id{font:500 10px/1.8 var(--mono);color:#64748b}
.fr .me{position:absolute;right:10px;top:22px;padding:2px 7px;border-radius:8px;background:#ccfbf1;color:#0f766e;font:700 10px/1.5 var(--sans);z-index:2}
.bk{position:absolute;inset:0;transform:rotateY(180deg);padding:22px 16px;text-align:left;background:#e2e8f0;color:#1f2937;box-shadow:0 18px 30px rgba(0,0,0,.55)}
.bk b{display:block;margin-bottom:8px;font:700 11px/1.4 var(--mono);color:#0f766e}
.bk p{margin:0;font-size:13.5px;line-height:1.8}
.desc{margin:14px auto 0;max-width:230px;font-size:13.5px;line-height:1.75;color:#c4c9d2}
.tap{margin-top:14px;text-align:center;font-size:12px;color:#6b7280}
/* org + cal */
.row{display:grid;grid-template-columns:1.2fr 1fr;gap:14px;margin:0 18px}
.panel{padding:16px;border-radius:12px;background:#16191f;box-shadow:0 0 0 1px #262b33}
.panel h4{margin:0 0 12px;font:700 13px/1 var(--sans);color:#fff;display:flex;justify-content:space-between}
.panel h4 span{font-weight:500;color:#6b7280;font-size:11.5px}
.org{display:grid;gap:0}
.org div{position:relative;display:flex;align-items:center;gap:10px;padding:8px 0 8px 18px;font-size:13.5px;color:#d1d5db}
.org div::before{content:"";position:absolute;left:4px;top:0;bottom:0;width:1px;background:#2a2f37}
.org div:first-child::before{top:50%}.org div:last-child::before{bottom:50%}
.org div .dot{position:absolute;left:0}
.org div small{margin-left:auto;font-size:11.5px;color:#6b7280}
.org div.me{color:#fff;font-weight:700}.org div.me small{color:var(--teal)}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:11.5px}
.cal span{padding:5px 0;border-radius:6px;color:#9ca3af}.cal .h{color:#6b7280;font-size:10.5px}
.cal .t{background:#1f3a37;color:#fff;font-weight:700}
.cal .dd{position:relative;background:var(--red);color:#fff;font-weight:700}
.dday{margin-top:12px;display:flex;align-items:baseline;justify-content:space-between}
.dday b{font:900 28px/1 var(--mono);color:var(--red)}
.dday span{font-size:12px;color:#9ca3af}
/* rumor */
.rumor{margin:0 18px}
.rumor summary{list-style:none;cursor:pointer;position:relative;padding:16px 18px;border-radius:12px;background:#16191f;box-shadow:0 0 0 1px #262b33}
.rumor summary::-webkit-details-marker{display:none}
.rumor .t{font-size:12px;color:#6b7280}
.rumor .blur{margin-top:6px;font-size:14.5px;line-height:1.75;color:#e5e7eb;filter:blur(6px);transition:filter .5s;user-select:none}
.rumor[open] .blur{filter:none}
.rumor .hint{position:absolute;right:16px;top:14px;font-size:11.5px;color:var(--teal)}
.rumor[open] .hint{display:none}
.end{margin:52px 24px 0;text-align:center;font:400 15.5px/1.9 "Noto Serif KR",serif;color:#e5e7eb}
.end b{color:var(--red);font-family:var(--mono)}
@media (max-width:520px){
 .head{padding:64px 22px 38px}.head h1{font-size:27px}
 .win{margin:0 10px}.body{grid-template-columns:1fr}.side{display:none}
 .badges{gap:12px;margin:0 14px}.row{grid-template-columns:1fr;margin:0 12px}.rumor{margin:0 12px}
 .lbl{margin-left:14px;margin-right:14px}
}

#app{max-width:none;box-shadow:none}
.m-box{margin:14px 0;padding:14px 16px;border:1px solid rgba(128,128,128,.3);border-radius:6px}.m-h{font-weight:700;margin-bottom:6px}.m-box ul{margin:0;padding-left:18px}.m-img{display:block;width:100%;border-radius:6px;margin:14px 0}
.sched{display:grid;gap:2px}.sched div{display:grid;grid-template-columns:54px 1fr;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:13.5px;color:#cbd2dc}
.sched div:last-child{border-bottom:0}.sched b{font:500 12px/1.9 var(--mono,monospace);color:#7d8796}
.sched div.dd b{color:#ef4444}.sched div.dd{color:#fff;font-weight:700}
`) + run(renderOffice) + tail),
  });

  // ---------------------------------------------------------------- 동양 판타지: 먹빛 밤의 족자
  function renderEastern() {
    let h = '<div class="moon"></div>' + [14, 82, 30, 70, 20].map((x, i) => '<span class="ff" style="left:' + x + "%;top:" + (12 + i * 18) + "%;animation-duration:" + (4 + i * 0.6) + 's"></span>').join("");
    CUT("head", ["head"], h.length);
    h += '<header class="head">' + (c.sub ? '<div class="k">' + e(c.sub) + "</div>" : "") + "<h1>" + e(c.title) + "</h1>";
    const hl = hookLines();
    if (hl.length) h += '<p class="hook">' + hl.map(e).join("<br>") + "</p>";
    if (H.quote) h += '<p class="q">“' + e(H.quote) + "”</p>";
    h += '</header><svg class="mtn" viewBox="0 0 640 150" preserveAspectRatio="none"><defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2622" stop-opacity=".9"/><stop offset="1" stop-color="#12100e" stop-opacity="0"/></linearGradient></defs><path d="M0 110 C60 70 90 40 140 60 S220 20 270 50 340 90 400 40 480 10 530 60 600 80 640 50 V150 H0z" fill="url(#fg)"/><path d="M0 130 C80 100 120 80 180 100 S280 70 340 95 430 120 500 85 590 100 640 90 V150 H0z" fill="#1e1b18" opacity=".8"/></svg>';
    CUT("txt", ["sections"], h.length);
    c.sections.forEach((s) => { h += '<div class="lbl">' + e(s.title || "이야기") + '</div><p class="txt">' + L(s.text) + "</p>"; });
    CUT("scrolls", ["characters"], h.length);
    if (c.characters.length) {
      const SILK = ["#2b3a3a,#344645", "#3a2a2a,#4a3434", "#2e2a3a,#3a3448", "#3a3422,#4a422c"];
      h += '<div class="lbl">족 자</div><div class="scrolls' + (c.characters.length === 1 ? " one" : "") + '">' + c.characters.map((ch, i) => '<div class="hang"><svg class="cord" viewBox="0 0 100 38" preserveAspectRatio="none"><path d="M50 2L6 38M50 2L94 38" stroke="#8a6a2a" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/></svg><div class="rod"></div><div class="silk" style="background:linear-gradient(90deg,' + SILK[i % 4].split(",")[0] + "," + SILK[i % 4].split(",")[1] + " 50%," + SILK[i % 4].split(",")[0] + ')"><div class="paper"><div class="por">' + phc(ch, "pimg") + '</div><div class="nm">' + e(ch.name) + (ch.epithet ? "<small>" + e(ch.epithet) + "</small>" : "") + '</div><span class="stamp">' + e(ch.name.slice(0, 1)) + "</span>" + (ch.rumor ? '<p class="rm">“' + e(ch.rumor) + "”</p>" : "") + (ch.desc ? "<p>" + L(ch.desc) + "</p>" : "") + (metaOf(ch) ? '<div class="meta">' + metaOf(ch) + "</div>" : "") + "</div></div>" + (ch.secret ? '<details class="roll"><summary><span class="bottom"></span><span class="tip">족자 끝을 내려 펼치기</span></summary><div class="more">' + L(ch.secret) + '</div><span class="bottom"></span></details>' : '<span class="bottom"></span>') + "</div>").join("") + "</div>";
    }
    CUT("stele", ["rules"], h.length);
    (c.rules || []).forEach((r) => { h += '<div class="lbl">법 도</div><div class="stele"><h3>' + e(r.title || "법도") + "</h3><ol>" + r.items.map((x) => "<li>" + e(x) + "</li>").join("") + "</ol></div>"; });
    CUT("lanterns", ["ranks"], h.length);
    (c.ranks || []).forEach((r) => {
      const mi = r.items.findIndex((x) => x.mine);
      h += '<div class="lbl">' + e(r.title || "경지") + '</div><div class="lanterns">' + r.items.map((x, i) => '<div class="lv' + (mi >= 0 && i >= mi ? " lit" : "") + (x.mine ? " me" : "") + '" style="--d:' + (r.items.length - i) * 0.4 + 's"><span class="lamp"></span><div class="tx"><b>' + e(x.label) + "</b>" + e(x.note || "") + "</div></div>").join("") + "</div>";
    });
    CUT("mx", ["images","timeline","timetable","chat","relations","notices","start"], h.length);
    const m = misc(["sections", "rules", "ranks", "secrets", "question"]);
    if (m) h += '<div class="mx">' + m + "</div>";
    CUT("tal", ["secrets"], h.length);
    (c.secrets || []).forEach((s) => { h += '<div class="lbl">' + e(s.title || "봉 인") + '</div><div class="tal"><details><summary><div class="fu"><svg viewBox="0 0 100 230"><g fill="none" stroke="#a3221a" stroke-width="3" stroke-linecap="round"><path d="M50 8v40M30 20h40M34 34c10 6 22 6 32 0"/><circle cx="50" cy="80" r="18"/><path d="M50 62v36M32 80h36"/><path d="M28 120h44M50 112v80M34 140c8 10 24 10 32 0M30 170l40 10M70 170l-40 10M40 205h20"/></g></svg></div><div class="tip">부적을 떼면 봉인이 풀려요</div></summary><div class="msg">' + L(s.text) + "</div></details></div>"; });
    CUT("end", ["question"], h.length);
    if (c.question) h += '<p class="end">' + L(c.question) + "</p>";
    CUT(null, [], h.length);
    h = reorderCuts(h);
    app.innerHTML = h;
  }
  STAGES.push({
    id: "eastern-stage", kind: "stage", name: "먹빛 족자", genre: "동양 판타지 · 연출", author: "제타 스테이지",
    desc: "달과 먹빛 산 아래 걸린 족자 초상, 비석에 새긴 법도, 아래부터 켜지는 등불 경지, 떼어 내는 부적",
    names: { title: "제목", hook: "첫 문장", character: "족자", rules: "비석 법도", ranks: "등불 경지", secret: "부적", question: "마지막 한 줄", text: "이야기" },
    fields: { "title.sub": "제목 위 작은 글씨 (예: 청연국 기담)", "character.secret": "족자 끝에 말린 이야기 (펼쳐야 보여요)", "ranks.items": "높은 경지부터 한 줄에 하나 (경지: 설명)", "ranks.mine": "지금 경지 (여기부터 아래 등불이 켜져요)" },
    sample: STORY.eastern,
    html: withFont("Noto+Serif+KR:wght@400;600;900&family=Nanum+Myeongjo:wght@400;700;800&family=Nanum+Brush+Script", head(`
:root{--hanji:#efe6d2;--ink:#1a1714;--red:#c2402f;--gold:#d6b46a;--my:"Nanum Myeongjo",serif;--serif:"Noto Serif KR",serif;--brush:"Nanum Brush Script",cursive;
 --noise:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
*{box-sizing:border-box}
#app{position:relative;width:100%;max-width:640px;overflow:hidden;border-radius:4px;padding-bottom:80px;
 background:radial-gradient(40% 14% at 78% 5%,rgba(240,225,190,.16),transparent 70%),radial-gradient(80% 30% at 50% 55%,rgba(60,50,40,.35),transparent 70%),linear-gradient(#0e0d0c,#141210 35%,#12100e 70%,#0b0a09)}
#app::before{content:"";position:absolute;inset:0;background:var(--noise);opacity:.3;mix-blend-mode:overlay;pointer-events:none}
:where(#app)>*{position:relative}
.moon{position:absolute;right:16%;top:46px;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#f6eed8,#d9cba6 70%);box-shadow:0 0 50px rgba(240,225,190,.35);opacity:.85}
.ff{position:absolute;width:4px;height:4px;border-radius:50%;background:#ffe9a0;box-shadow:0 0 8px 3px rgba(255,220,120,.6);animation:fly ease-in-out infinite alternate;z-index:3;pointer-events:none}
@keyframes fly{0%{transform:translate(0,0);opacity:.2}50%{opacity:1}100%{transform:translate(30px,-50px);opacity:.3}}
.head{padding:120px 34px 10px;text-align:center}
.head .k{font:400 13px/1 var(--serif);letter-spacing:.4em;color:#9c907a}
.head h1{margin:18px 0 0;font:900 36px/1.3 var(--serif);letter-spacing:.12em;color:#f1e8d4}
.head .seal{display:inline-block;margin-top:14px;padding:4px 6px;border:2px solid var(--red);color:var(--red);font:600 12px/1.2 var(--serif);writing-mode:vertical-rl;letter-spacing:.1em;transform:rotate(3deg);opacity:.9}
.head .hook{margin:26px auto 0;max-width:420px;font:400 15.5px/2.05 var(--my);color:#cfc5b0}
.head .q{margin:18px 0 0;font:800 16.5px/1.75 var(--my);color:#f1e8d4}
.mtn{display:block;width:100%;height:150px;margin-top:20px}
.lbl{display:flex;align-items:center;justify-content:center;gap:14px;margin:48px 26px 22px;font:400 13px/1 var(--serif);letter-spacing:.4em;color:#9c907a}
.lbl::before,.lbl::after{content:"";width:40px;height:1px;background:#4a4236}
/* scrolls */
.scrolls{display:grid;grid-template-columns:1fr 1fr;gap:34px;margin:0 46px}
.hang{position:relative;text-align:center}
.hang .cord{display:block;width:60%;height:38px;margin:0 auto}
.rod{position:relative;height:12px;margin:0 -8px;border-radius:6px;background:linear-gradient(#6b4a2b,#3a2414);box-shadow:0 3px 6px rgba(0,0,0,.6)}
.rod::before,.rod::after{content:"";position:absolute;top:-3px;width:14px;height:18px;border-radius:3px;background:linear-gradient(#e2c98a,#8a6a2a)}
.rod::before{left:-6px}.rod::after{right:-6px}
.silk{padding:14px 12px 0;background:linear-gradient(90deg,#2b3a3a,#344645 50%,#2b3a3a);box-shadow:0 16px 30px rgba(0,0,0,.6)}
.paper{position:relative;padding:14px 12px 16px;background:var(--hanji);color:var(--ink)}
.paper::before{content:"";position:absolute;inset:0;background:var(--noise);opacity:.35;mix-blend-mode:multiply}
.paper .por{position:relative;aspect-ratio:3/4;overflow:hidden;background:radial-gradient(70% 60% at 50% 35%,#e9dfc8,#cbbd9c)}
.paper .por svg{position:absolute;left:50%;bottom:0;width:86%;transform:translateX(-50%);filter:blur(.4px)}
.paper .por::after{content:"";position:absolute;inset:0;background:radial-gradient(80% 50% at 50% 100%,rgba(26,23,20,.25),transparent 70%)}
.paper .nm{position:absolute;right:10px;top:14px;writing-mode:vertical-rl;font:800 18px/1.2 var(--my);letter-spacing:.2em;z-index:1}
.paper .nm small{font:400 11px/1.2 var(--my);color:#5a5145;margin-top:6px;letter-spacing:.1em}
.paper .stamp{position:absolute;left:20px;top:24px;z-index:1;width:26px;height:26px;border:2px solid var(--red);color:var(--red);font:700 10px/11px var(--serif);text-align:center;padding-top:1px}
.paper p{position:relative;margin:12px 0 0;text-align:left;font:400 13.5px/1.8 var(--my)}
.paper .meta{position:relative;margin-top:6px;font:400 11.5px/1.5 var(--serif);color:#6e6454;text-align:left}
.roll summary{list-style:none;cursor:pointer;display:block}
.roll summary::-webkit-details-marker{display:none}
.roll .tip{display:block;padding:6px 0 0;font:400 12px/1.4 var(--serif);color:#9c907a}
.roll .bottom{display:block;height:16px;margin:0 -8px;border-radius:8px;background:linear-gradient(#5a3d22,#2e1c0e);box-shadow:0 4px 8px rgba(0,0,0,.6)}
.roll .more{margin:0 12px;padding:14px 12px;background:var(--hanji);color:var(--ink);font:400 13.5px/1.85 var(--my);text-align:left;animation:unroll .7s ease;transform-origin:top;box-shadow:inset 0 10px 10px -8px rgba(0,0,0,.3)}
.roll[open] .tip{display:none}
@keyframes unroll{from{transform:scaleY(0);opacity:.3}}
/* stele */
.stele{position:relative;margin:0 auto;width:78%;padding:32px 30px 30px;text-align:center;border-radius:40px 40px 4px 4px;color:#e2d6b8;
 background:radial-gradient(80% 60% at 50% 0%,rgba(255,255,255,.08),transparent 70%),linear-gradient(#3b3833,#2a2824 60%,#211f1c);box-shadow:inset 0 2px 0 rgba(255,255,255,.08),inset 0 -20px 30px rgba(0,0,0,.4),0 20px 30px rgba(0,0,0,.5)}
.stele::before{content:"";position:absolute;inset:0;border-radius:inherit;background:var(--noise);opacity:.5;mix-blend-mode:overlay}
.stele::after{content:"";position:absolute;left:-14px;right:-14px;bottom:-14px;height:16px;border-radius:3px;background:linear-gradient(#2e2b27,#1a1815)}
.stele h3{position:relative;margin:0 0 16px;font:800 18px/1 var(--my);letter-spacing:.5em;color:var(--gold)}
.stele ol{position:relative;margin:0;padding:0;list-style:none}
.stele li{padding:9px 0;border-top:1px solid rgba(214,180,106,.18);font:400 14.5px/1.75 var(--my);text-shadow:0 -1px 0 rgba(0,0,0,.6)}
/* lanterns */
.lanterns{display:flex;flex-direction:column-reverse;align-items:center;gap:0;margin:0 26px}
.lv{position:relative;display:grid;grid-template-columns:58px 200px;align-items:center;gap:16px;padding:6px 0}
.lv+.lv::after{content:"";position:absolute;left:28px;bottom:-10px;width:2px;height:20px;background:#3a332a}
.lamp{position:relative;width:40px;height:52px;margin:0 auto;border-radius:16px;background:linear-gradient(90deg,#3a2a1c,#4a3624 50%,#3a2a1c);box-shadow:inset 0 0 0 2px #2a1d12}
.lamp::before,.lamp::after{content:"";position:absolute;left:8px;right:8px;height:6px;border-radius:2px;background:#1f150c}
.lamp::before{top:-4px}.lamp::after{bottom:-4px}
.lv .tx{font:400 14px/1.5 var(--my);color:#7d7262}
.lv .tx b{display:block;font:800 15px/1.4 var(--my);color:#a99d86}
.lv.lit .lamp{background:radial-gradient(60% 60% at 50% 50%,#fff2c4,#ffb04a 55%,#c2402f);box-shadow:inset 0 0 0 2px #7a3a12,0 0 30px 8px rgba(255,170,70,.4);animation:light .8s both}
.lv.lit .tx b{color:#f1e8d4}.lv.lit .tx{color:#cfc5b0}
.lv.me .tx b::after{content:" · 연화";color:var(--gold)}
.lv:nth-child(1).lit .lamp{animation-delay:.3s}.lv:nth-child(2).lit .lamp{animation-delay:.9s}
@keyframes light{from{background:linear-gradient(90deg,#3a2a1c,#4a3624 50%,#3a2a1c);box-shadow:inset 0 0 0 2px #2a1d12}}
/* talisman */
.tal{display:flex;justify-content:center}
.tal details{width:320px;max-width:90%;text-align:center}
.tal summary{list-style:none;cursor:pointer}
.tal summary::-webkit-details-marker{display:none}
.fu{position:relative;margin:0 auto;width:120px;height:250px;padding:14px 10px;background:linear-gradient(#e9c94a,#d9b23a);box-shadow:0 14px 24px rgba(0,0,0,.6);transform:rotate(-2deg);color:#a3221a}
.fu::before{content:"";position:absolute;inset:0;background:var(--noise);opacity:.45;mix-blend-mode:multiply}
.fu svg{position:relative;width:100%;height:100%}
.tal details[open] .fu{animation:burn 1.2s forwards}
@keyframes burn{0%{filter:none}60%{filter:brightness(.6) sepia(1)}100%{clip-path:polygon(0 0,100% 0,100% 18%,80% 24%,60% 16%,40% 26%,20% 18%,0 24%);opacity:.7;filter:brightness(.5) sepia(1)}}
.tal .tip{margin-top:12px;font:400 12.5px/1.4 var(--serif);color:#9c907a}
.tal details[open] .tip{display:none}
.tal .msg{margin-top:-170px;padding:0 6px;font:800 15px/1.95 var(--my);color:#f1e8d4;text-shadow:0 2px 10px #000;animation:ink 1.6s .6s both}
@keyframes ink{from{opacity:0;filter:blur(6px)}}
.end{margin:56px 30px 0;text-align:center;font:400 15.5px/1.9 var(--my);color:#cfc5b0}
.end b{display:block;margin-top:8px;font:400 34px/1.2 var(--brush);color:#f1e8d4;animation:ink 2s both}
@media (max-width:520px){
 .head{padding:96px 22px 10px}.head h1{font-size:30px}
 .scrolls{grid-template-columns:1fr;margin:0 54px;gap:30px}
 .stele{width:88%;padding:28px 20px}
 .lv{grid-template-columns:52px 1fr}
}

#app{max-width:none;box-shadow:none}
.m-box{margin:14px 0;padding:14px 16px;border:1px solid rgba(128,128,128,.3);border-radius:6px}.m-h{font-weight:700;margin-bottom:6px}.m-box ul{margin:0;padding-left:18px}.m-img{display:block;width:100%;border-radius:6px;margin:14px 0}
.txt{margin:0 30px;text-align:center;font:400 15px/1.95 var(--my);color:#d8cdb6}.mx{margin:30px 26px 0}
`) + run(renderEastern) + tail),
  });

  // 필름 표지, 관리국 단말기 다음에 기본 5종, 연출 5종, 그 뒤에 수인 도감
  const old = S.DESIGNS;
  const at = old.findIndex((d) => d.id === "esper") + 1;
  S.DESIGNS = old.slice(0, at).concat(BASICS, STAGES, old.slice(at));
})();
