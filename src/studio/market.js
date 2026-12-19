// [Creator Studio] 디자인 보관함과 마켓
// - 기본 디자인: designs.js에 들어 있는 샘플
// - 내 디자인: AI로 만들거나 받아 온 디자인 (chrome.storage.local)
// - 마켓: 기본 디자인 + 내가 공개한 디자인 + 공유 코드로 받아 온 디자인
// 디자인은 "공유 코드"(디자인 데이터를 글자 한 줄로 만든 것)로 주고받는다.
// 디자인은 sandbox 안에서만 실행되므로, 남이 만든 디자인도 제타 로그인 정보나 확장 기능에 접근할 수 없다.

Object.assign(ZSC.studio, {
  MINE_KEY: "designs:mine",

  // 같은 디자인이면 누가 받아도 같은 ID가 되도록 HTML로 ID를 만든다. (소개글 속 표시가 가리키는 값)
  designId(html) {
    let h = 5381;
    for (let i = 0; i < html.length; i++) h = ((h << 5) + h + html.charCodeAt(i)) >>> 0;
    return "u" + h.toString(36);
  },

  async myDesigns() { return ZSC.util.get(this.MINE_KEY, []); },

  // 마켓에서 저장(스크랩)한 디자인 ID. 저장한 디자인은 디자인 목록과 마켓 맨 앞에 보인다.
  SAVED_KEY: "designs:saved",
  async savedIds() { return ZSC.util.get(this.SAVED_KEY, []); },
  async toggleSaved(id) {
    const list = await this.savedIds();
    const next = list.includes(id) ? list.filter((x) => x !== id) : [id, ...list];
    await ZSC.util.set(this.SAVED_KEY, next);
    return next.includes(id);
  },

  async saveDesign(design) {
    const list = await this.myDesigns();
    const item = Object.assign({ genre: "", desc: "", author: "나", published: false, createdAt: Date.now() }, design);
    item.id = item.id || this.designId(item.html);
    const i = list.findIndex((d) => d.id === item.id);
    if (i >= 0) list[i] = Object.assign(list[i], item); else list.unshift(item);
    await ZSC.util.set(this.MINE_KEY, list);
    return item;
  },

  async removeDesign(id) {
    await ZSC.util.set(this.MINE_KEY, (await this.myDesigns()).filter((d) => d.id !== id));
  },

  async allDesigns() {
    return [...this.DESIGNS.map((d) => Object.assign({ builtin: true, published: true }, d)), ...(await this.myDesigns())];
  },

  async findDesign(id) {
    if (!id) return null;
    return (await this.allDesigns()).find((d) => d.id === id) || null;
  },

  // 마켓 검색: 이름, 장르, 설명, 만든 사람에서 찾는다.
  async searchMarket(query) {
    const q = String(query || "").trim().toLowerCase();
    const saved = await this.savedIds();
    const rank = (d) => { const i = saved.indexOf(d.id); return i < 0 ? 1e6 : i; };
    return (await this.allDesigns())
      .filter((d) => d.builtin || d.published)
      .filter((d) => !q || [d.name, d.genre, d.desc, d.author].join(" ").toLowerCase().includes(q))
      .map((d, i) => Object.assign({}, d, { saved: saved.includes(d.id), _i: i }))
      .sort((a, b) => rank(a) - rank(b) || a._i - b._i);
  },

  // 공유 코드: 디자인 데이터를 그대로 문자열로 만든 것. (실행 코드가 아니라 sandbox에서만 쓰는 HTML)
  shareCode(design) {
    const json = JSON.stringify({ v: 1, name: design.name, genre: design.genre, desc: design.desc, author: design.author, html: design.html });
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return "ZSD1:" + btoa(binary);
  },

  async importCode(code) {
    const m = String(code || "").trim().match(/^ZSD1:([A-Za-z0-9+/=]+)$/);
    if (!m) throw new Error("공유 코드 형식이 아니에요. ZSD1: 로 시작하는 코드를 붙여 넣어 주세요.");
    let json;
    try { json = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]), (ch) => ch.charCodeAt(0)))); }
    catch { throw new Error("공유 코드가 잘렸거나 망가졌어요. 처음부터 끝까지 다시 복사해 주세요."); }
    if (!json.html || json.html.length > 60000) throw new Error("디자인 내용이 비었거나 너무 커요.");
    return this.saveDesign({ name: json.name || "받은 디자인", genre: json.genre || "", desc: json.desc || "", author: json.author || "익명", html: json.html, published: true, imported: true });
  },
});
